"""
Matching engine for the WISE marketplace.

Four directions, one approach: every candidate pair gets a small vector of
interpretable features (text similarity, distance, price fit, capacity fit…),
a score, and the reasons behind it.

* Product -> customer   : TF-IDF similarity between the customer's interests /
                          history and each product, plus locality, price fit,
                          popularity and rating. A logistic-regression ranker
                          trained on interaction logs (views vs saves/orders)
                          replaces the hand-set weights once it has been trained.
* Buyer need -> producer: what the buyer asked for vs what the producer makes,
                          capacity to deliver by the deadline, price vs budget,
                          distance, rating.
* Investor -> producer  : sector and thesis fit, stage, ticket size vs the
                          producer's funding need, geography, readiness score.
* Similar products      : TF-IDF cosine within the catalogue.
"""
import math
import threading
from collections import Counter

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import train_test_split

from .seed import CITIES

POSITIVE_EVENTS = {"save", "cart", "order"}
PRODUCT_FEATURES = ["text_sim", "locality", "price_fit", "popularity", "rating"]
DEFAULT_PRODUCT_WEIGHTS = {"text_sim": 0.55, "locality": 0.15, "price_fit": 0.1,
                           "popularity": 0.1, "rating": 0.1}


# ---------------------------------------------------------------- helpers

def distance_km(city_a, city_b):
    if city_a not in CITIES or city_b not in CITIES:
        return None
    _, la1, lo1 = CITIES[city_a]
    _, la2, lo2 = CITIES[city_b]
    p1, p2 = math.radians(la1), math.radians(la2)
    dp, dl = p2 - p1, math.radians(lo2 - lo1)
    h = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * 6371 * math.asin(math.sqrt(h))


def locality(city_a, city_b, state_a=None, state_b=None):
    """1.0 same city, decays with distance; 0.5 floor for same state."""
    if city_a and city_a == city_b:
        return 1.0
    d = distance_km(city_a, city_b)
    score = math.exp(-d / 400) if d is not None else 0.0
    if state_a and state_a == state_b:
        score = max(score, 0.5)
    return round(score, 3)


def inr(n):
    """Format rupees with Indian digit grouping: 1234567 -> ₹12,34,567."""
    s = str(int(round(n)))
    if len(s) > 3:
        head, tail = s[:-3], s[-3:]
        groups = []
        while len(head) > 2:
            groups.insert(0, head[-2:])
            head = head[:-2]
        if head:
            groups.insert(0, head)
        s = ",".join(groups) + "," + tail
    return "₹" + s


def readiness_score(p):
    """0-100 investment-readiness from traction signals."""
    stage = {"idea": 10, "early": 35, "growing": 60, "established": 80}.get(p.get("stage"), 20)
    revenue = min(p.get("monthly_revenue", 0) / 100000, 1) * 10
    rating = max(p.get("rating", 0) - 3, 0) / 2 * 5
    orders = min(p.get("orders_completed", 0) / 300, 1) * 5
    return round(min(stage + revenue + rating + orders, 100))


def _producer_doc(p, products):
    titles = " ".join(x["title"] + " " + " ".join(x["tags"]) for x in products)
    return f"{p['category']} {' '.join(p['skills'])} {p['bio']} {titles}"


def _product_doc(x):
    return f"{x['title']} {x['category']} {' '.join(x['tags'])} {x['description']}"


# ---------------------------------------------------------------- engine

class MatchingEngine:
    def __init__(self, db):
        self.db = db
        self.lock = threading.Lock()
        self.model = None          # trained LogisticRegression
        self.model_info = None     # metrics + learned weights
        self.refresh()

    # -- index

    def refresh(self):
        """Rebuild the TF-IDF space from the current catalogue."""
        with self.lock:
            self.products = list(self.db.mk_products.find({}, {"_id": 0}))
            self.producers = {p["id"]: p for p in self.db.mk_producers.find({}, {"_id": 0})}
            by_producer = {}
            for x in self.products:
                by_producer.setdefault(x["producer_id"], []).append(x)
            self.products_by_producer = by_producer
            self.product_index = {x["id"]: i for i, x in enumerate(self.products)}
            self.producer_ids = list(self.producers)

            product_docs = [_product_doc(x) for x in self.products]
            producer_docs = [_producer_doc(self.producers[i], by_producer.get(i, []))
                             for i in self.producer_ids]
            self.vec = TfidfVectorizer(ngram_range=(1, 2), min_df=1, sublinear_tf=True,
                                       stop_words="english")
            self.vec.fit(product_docs + producer_docs)
            self.P = self.vec.transform(product_docs)        # products x terms (L2-normalised)
            self.R = self.vec.transform(producer_docs)       # producers x terms

            counts = Counter()
            for e in self.db.mk_interactions.find({"event": {"$in": list(POSITIVE_EVENTS)}},
                                                  {"item_id": 1}):
                counts[e["item_id"]] += 1
            top = max(counts.values()) if counts else 1
            self.popularity = {k: math.log1p(v) / math.log1p(top) for k, v in counts.items()}

    def _text_sims(self, text, matrix):
        q = self.vec.transform([text])
        return (matrix @ q.T).toarray().ravel()

    # -- customer profile

    def customer_profile(self, buyer=None, interests=None, city=None, budget=None, user_id=None):
        """Build a text profile from declared interests plus positive history."""
        terms = list(interests or [])
        uid = user_id or (buyer or {}).get("id")
        if buyer:
            terms += buyer.get("interests", [])
            city = city or buyer.get("city")
            budget = budget or buyer.get("budget")
        history = []
        if uid:
            for e in self.db.mk_interactions.find({"user_id": uid,
                                                   "event": {"$in": list(POSITIVE_EVENTS)},
                                                   "synthetic": {"$ne": True}}):
                i = self.product_index.get(e["item_id"])
                if i is not None:
                    history.append(self.products[i])
        for x in history[-20:]:
            terms += x["tags"] + [x["category"]]
        state = CITIES.get(city, (None,))[0] if city else None
        return {"text": " ".join(terms), "city": city, "state": state,
                "budget": budget, "history_count": len(history)}

    def _product_features(self, profile, x, sim):
        price_fit = 1.0
        if profile.get("budget"):
            price_fit = 1.0 if x["price"] <= profile["budget"] else max(
                0.0, 1 - (x["price"] - profile["budget"]) / profile["budget"])
        producer = self.producers.get(x["producer_id"], {})
        return {
            "text_sim": float(sim),
            "locality": locality(profile.get("city"), x["city"], profile.get("state"), x["state"]),
            "price_fit": round(price_fit, 3),
            "popularity": self.popularity.get(x["id"], 0.0),
            "rating": (producer.get("rating", 3) - 3) / 2,
        }

    def _score_product(self, f):
        if self.model is not None:
            z = self.model.intercept_[0] + sum(c * f[k] for c, k in zip(self.model.coef_[0], PRODUCT_FEATURES))
            return 1 / (1 + math.exp(-z))
        return sum(DEFAULT_PRODUCT_WEIGHTS[k] * f[k] for k in PRODUCT_FEATURES)

    @staticmethod
    def _product_reasons(f, x, profile):
        r = []
        if f["text_sim"] > 0.12:
            r.append("matches your interests")
        if f["locality"] >= 0.99:
            r.append(f"made in {x['city']}")
        elif f["locality"] >= 0.5:
            r.append(f"nearby ({x['city']})")
        if profile.get("budget") and f["price_fit"] >= 1:
            r.append("within your budget")
        if f["popularity"] > 0.5:
            r.append("popular with buyers")
        if f["rating"] > 0.8:
            r.append("top-rated maker")
        return r or ["new on WISE"]

    def recommend_products(self, profile, limit=12, exclude=()):
        sims = self._text_sims(profile["text"], self.P) if profile["text"].strip() else np.zeros(len(self.products))
        out = []
        for i, x in enumerate(self.products):
            if x["id"] in exclude:
                continue
            f = self._product_features(profile, x, sims[i])
            out.append({"product": x, "score": round(self._score_product(f), 4), "features": f,
                        "reasons": self._product_reasons(f, x, profile),
                        "producer": self._producer_card(x["producer_id"])})
        out.sort(key=lambda r: r["score"], reverse=True)
        # keep variety: at most 3 items from the same producer in the top list
        seen, picked = Counter(), []
        for r in out:
            if seen[r["product"]["producer_id"]] < 3:
                picked.append(r)
                seen[r["product"]["producer_id"]] += 1
            if len(picked) == limit:
                break
        return picked

    def similar_products(self, product_id, limit=6):
        i = self.product_index.get(product_id)
        if i is None:
            return []
        sims = (self.P @ self.P[i].T).toarray().ravel()
        order = np.argsort(-sims)
        out = []
        for j in order:
            if j == i or sims[j] <= 0:
                continue
            out.append({"product": self.products[j], "score": round(float(sims[j]), 3),
                        "producer": self._producer_card(self.products[j]["producer_id"])})
            if len(out) == limit:
                break
        return out

    # -- buyer need <-> producer

    def _need_features(self, need, buyer, p, sim, product_sims=None):
        weeks = max(need.get("deadline_days", 14) / 7, 0.5)
        capacity_fit = min(1.0, p["capacity_per_week"] * weeks / max(need.get("quantity", 1), 1))
        # compare the budget with the price of the producer's product closest to the request
        own = self.products_by_producer.get(p["id"], [])
        ref_price = None
        if own:
            if product_sims is not None:
                best = max(own, key=lambda x: product_sims[self.product_index[x["id"]]])
            else:
                best = min(own, key=lambda x: x["price"])
            ref_price = best["price"]
        budget = need.get("budget_per_unit")
        if budget and ref_price:
            price_fit = 1.0 if ref_price <= budget else max(0.0, 1 - (ref_price - budget) / budget)
        else:
            price_fit = 0.5
        return {
            "text_sim": float(sim),
            "category": 1.0 if p["category"] == need.get("category") else 0.0,
            "capacity_fit": round(capacity_fit, 3),
            "price_fit": round(price_fit, 3),
            "locality": locality(buyer.get("city"), p["city"], buyer.get("state"), p["state"]),
            "rating": (p["rating"] - 3) / 2,
        }

    NEED_WEIGHTS = {"text_sim": 0.35, "category": 0.15, "capacity_fit": 0.2,
                    "price_fit": 0.1, "locality": 0.1, "rating": 0.1}

    @staticmethod
    def _need_reasons(f, p):
        r = []
        if f["text_sim"] > 0.1 or f["category"]:
            r.append(f"makes {p['category'].lower()} ({', '.join(p['skills'])})")
        if f["capacity_fit"] >= 1:
            r.append(f"can deliver in time ({p['capacity_per_week']}/week)")
        elif f["capacity_fit"] >= 0.5:
            r.append("can deliver part of the order in time")
        if f["price_fit"] >= 1:
            r.append("price of her closest product fits your budget")
        if f["locality"] >= 0.5:
            r.append(f"based in {p['city']}")
        if f["rating"] > 0.8:
            r.append(f"rated {p['rating']}★")
        return r

    def producers_for_need(self, need, buyer, limit=8):
        query = f"{need['text']} {need.get('category', '')}"
        sims = self._text_sims(query, self.R)
        product_sims = self._text_sims(query, self.P)
        out = []
        for k, pid in enumerate(self.producer_ids):
            p = self.producers[pid]
            f = self._need_features(need, buyer, p, sims[k], product_sims)
            score = sum(self.NEED_WEIGHTS[n] * f[n] for n in self.NEED_WEIGHTS)
            out.append({"producer": self._producer_card(pid), "score": round(score, 4),
                        "features": f, "reasons": self._need_reasons(f, p)})
        out.sort(key=lambda r: r["score"], reverse=True)
        return out[:limit]

    def needs_for_producer(self, producer_id, needs, buyers, limit=8):
        p = self.producers.get(producer_id)
        if not p:
            return []
        k = self.producer_ids.index(producer_id)
        out = []
        for need in needs:
            query = f"{need['text']} {need.get('category', '')}"
            sims = self._text_sims(query, self.R)
            buyer = buyers.get(need["buyer_id"], {})
            f = self._need_features(need, buyer, p, sims[k], self._text_sims(query, self.P))
            score = sum(self.NEED_WEIGHTS[n] * f[n] for n in self.NEED_WEIGHTS)
            out.append({"need": need, "buyer": {"id": buyer.get("id"), "name": buyer.get("name"),
                                                "type": buyer.get("type"), "city": buyer.get("city")},
                        "score": round(score, 4), "features": f, "reasons": self._need_reasons(f, p)})
        out.sort(key=lambda r: r["score"], reverse=True)
        return out[:limit]

    # -- investor <-> producer

    INVEST_WEIGHTS = {"sector": 0.3, "thesis_sim": 0.15, "stage": 0.2, "ticket_fit": 0.15,
                      "geography": 0.1, "readiness": 0.1}

    def _invest_features(self, inv, p, sim):
        need = p.get("funding_need", 0)
        lo, hi = inv["ticket_min"], inv["ticket_max"]
        if lo <= need <= hi:
            ticket = 1.0
        elif need < lo:
            ticket = max(0.0, need / lo)
        else:
            ticket = max(0.0, hi / need)
        return {
            "sector": 1.0 if p["category"] in inv["sectors"] else 0.0,
            "thesis_sim": float(sim),
            "stage": 1.0 if p["stage"] in inv["stages"] else 0.0,
            "ticket_fit": round(ticket, 3),
            "geography": 1.0 if (not inv["states"] or p["state"] in inv["states"]) else 0.0,
            "readiness": readiness_score(p) / 100,
        }

    @staticmethod
    def _invest_reasons(f, inv, p):
        r = []
        if f["sector"]:
            r.append(f"{p['category']} is in their focus sectors")
        if f["stage"]:
            r.append(f"backs {p['stage']}-stage businesses")
        if f["ticket_fit"] >= 1:
            r.append(f"{inr(p['funding_need'])} need fits their {inr(inv['ticket_min'])}–{inr(inv['ticket_max'])} range")
        if f["geography"] and inv["states"]:
            r.append(f"invests in {p['state']}")
        if f["readiness"] >= 0.6:
            r.append(f"readiness score {round(f['readiness'] * 100)}")
        return r

    def producers_for_investor(self, inv, limit=10):
        sims = self._text_sims(f"{inv['thesis']} {' '.join(inv['sectors'])}", self.R)
        out = []
        for k, pid in enumerate(self.producer_ids):
            p = self.producers[pid]
            f = self._invest_features(inv, p, sims[k])
            score = sum(self.INVEST_WEIGHTS[n] * f[n] for n in self.INVEST_WEIGHTS)
            card = self._producer_card(pid)
            card.update({"funding_need": p["funding_need"], "monthly_revenue": p["monthly_revenue"],
                         "readiness": readiness_score(p)})
            out.append({"producer": card, "score": round(score, 4), "features": f,
                        "reasons": self._invest_reasons(f, inv, p)})
        out.sort(key=lambda r: r["score"], reverse=True)
        return out[:limit]

    def investors_for_producer(self, producer_id, investors, limit=6):
        p = self.producers.get(producer_id)
        if not p:
            return []
        k = self.producer_ids.index(producer_id)
        out = []
        for inv in investors:
            sim = self._text_sims(f"{inv['thesis']} {' '.join(inv['sectors'])}", self.R)[k]
            f = self._invest_features(inv, p, sim)
            score = sum(self.INVEST_WEIGHTS[n] * f[n] for n in self.INVEST_WEIGHTS)
            out.append({"investor": inv, "score": round(score, 4), "features": f,
                        "reasons": self._invest_reasons(f, inv, p)})
        out.sort(key=lambda r: r["score"], reverse=True)
        return out[:limit]

    # -- learned ranker

    def train_ranker(self, min_rows=200):
        """Fit logistic regression on (buyer, product) interactions.

        Label 1 = save / cart / order, 0 = view only. Features are the same
        interpretable product features used for ranking, so the learned
        coefficients double as an explanation of what drives conversions.
        """
        buyers = {b["id"]: b for b in self.db.mk_buyers.find({}, {"_id": 0})}
        X, y = [], []
        sims_cache = {}
        for e in self.db.mk_interactions.find({}, {"_id": 0}):
            b = buyers.get(e["user_id"])
            i = self.product_index.get(e["item_id"])
            if b is None or i is None:
                continue
            if b["id"] not in sims_cache:
                prof = self.customer_profile(buyer=b)
                sims_cache[b["id"]] = (prof, self._text_sims(prof["text"], self.P))
            prof, sims = sims_cache[b["id"]]
            f = self._product_features(prof, self.products[i], sims[i])
            X.append([f[k] for k in PRODUCT_FEATURES])
            y.append(1 if e["event"] in POSITIVE_EVENTS else 0)
        if len(X) < min_rows or len(set(y)) < 2:
            return {"trained": False, "rows": len(X), "reason": f"need at least {min_rows} labelled rows"}
        X, y = np.array(X), np.array(y)
        Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.25, random_state=0, stratify=y)
        model = LogisticRegression(class_weight="balanced", max_iter=500).fit(Xtr, ytr)
        auc = roc_auc_score(yte, model.predict_proba(Xte)[:, 1])
        base_scores = Xte @ np.array([DEFAULT_PRODUCT_WEIGHTS[k] for k in PRODUCT_FEATURES])
        base_auc = roc_auc_score(yte, base_scores)
        with self.lock:
            self.model = model
            self.model_info = {
                "trained": True, "rows": int(len(X)), "positive_rate": round(float(y.mean()), 3),
                "test_auc": round(float(auc), 3), "hand_weights_auc": round(float(base_auc), 3),
                "weights": {k: round(float(c), 3) for k, c in zip(PRODUCT_FEATURES, model.coef_[0])},
            }
        return self.model_info

    # -- cards

    def _producer_card(self, pid):
        p = self.producers.get(pid, {})
        return {"id": pid, "name": p.get("name"), "owner": p.get("owner"), "city": p.get("city"),
                "state": p.get("state"), "rating": p.get("rating"), "category": p.get("category"),
                "stage": p.get("stage"), "skills": p.get("skills", [])}
