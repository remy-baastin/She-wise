"""
Marketplace API: /api/market/*

Catalogue, recommendations, cart -> order -> payment -> fulfilment -> payout,
buyer requests (needs) with producer matching and quotes, and investor <->
producer matching with introduction requests.

Identity is demo-grade: the client says which seeded account it is acting as
(buyer_id / producer_id / investor_id). There is no login.
"""
import re
import threading
import uuid
from datetime import datetime, timezone

from flask import Blueprint, jsonify, request

from database import db_service
from . import payments
from .matching import MatchingEngine, readiness_score
from .seed import CATALOG, CITIES, seed

market = Blueprint("market", __name__, url_prefix="/api/market")

PLATFORM_FEE = 0.05          # 5% commission, rest is paid out to the producer
FULFILMENT_STEPS = ["paid", "accepted", "shipped", "delivered"]

_engine = None
_engine_lock = threading.Lock()


def db():
    if not db_service.is_connected():
        raise RuntimeError("database unavailable")
    return db_service.db


def engine():
    global _engine
    with _engine_lock:
        if _engine is None:
            if seed(db()):
                print("[market] seeded demo marketplace data")
            _engine = MatchingEngine(db())
            info = _engine.train_ranker()
            print(f"[market] ranker: {info}")
        return _engine


@market.before_request
def _ensure_ready():
    """Seed demo data and build the matching index before the first request."""
    engine()


def now():
    return datetime.now(timezone.utc).isoformat()


def ok(data, code=200):
    return jsonify(data), code


def err(msg, code=400):
    return jsonify({"error": msg}), code


def clean(doc):
    if doc:
        doc.pop("_id", None)
    return doc


def body():
    return request.get_json(silent=True) or {}


# ------------------------------------------------------------------ meta

@market.get("/meta")
def meta():
    e = engine()
    return ok({
        "categories": list(CATALOG),
        "cities": sorted(CITIES),
        "payments": payments.public_config(),
        "platform_fee": PLATFORM_FEE,
        "ranker": e.model_info or {"trained": False},
        "counts": {k: db()[f"mk_{k}"].count_documents({}) for k in
                   ["products", "producers", "buyers", "investors", "needs", "orders"]},
    })


@market.get("/accounts")
def accounts():
    """Demo accounts to act as (role switcher)."""
    engine()
    return ok({
        "buyers": [clean(b) for b in db().mk_buyers.find({}, {"_id": 0})],
        "producers": [{"id": p["id"], "name": p["name"], "city": p["city"], "category": p["category"]}
                      for p in db().mk_producers.find({}, {"_id": 0})],
        "investors": [{"id": i["id"], "name": i["name"], "type": i["type"]}
                      for i in db().mk_investors.find({}, {"_id": 0})],
    })


# ------------------------------------------------------------------ catalogue

@market.get("/products")
def list_products():
    e = engine()
    q = (request.args.get("q") or "").strip()
    category = request.args.get("category")
    city = request.args.get("city")
    items = e.products
    if q:
        sims = e._text_sims(q, e.P)
        ranked = sorted(range(len(items)), key=lambda i: -sims[i])
        items = [items[i] for i in ranked if sims[i] > 0.02]
    if category:
        items = [x for x in items if x["category"] == category]
    if city:
        items = [x for x in items if x["city"] == city]
    sort = request.args.get("sort")
    if sort == "price_asc":
        items = sorted(items, key=lambda x: x["price"])
    elif sort == "price_desc":
        items = sorted(items, key=lambda x: -x["price"])
    limit = min(int(request.args.get("limit", 60)), 200)
    return ok({"total": len(items),
               "products": [{"product": x, "producer": e._producer_card(x["producer_id"])}
                            for x in items[:limit]]})


@market.get("/products/<pid>")
def get_product(pid):
    e = engine()
    x = clean(db().mk_products.find_one({"id": pid}))
    if not x:
        return err("product not found", 404)
    return ok({"product": x, "producer": e._producer_card(x["producer_id"]),
               "similar": e.similar_products(pid)})


@market.post("/products")
def add_product():
    d = body()
    producer = db().mk_producers.find_one({"id": d.get("producer_id")})
    if not producer:
        return err("unknown producer_id")
    title = (d.get("title") or "").strip()
    try:
        price = float(d.get("price"))
    except (TypeError, ValueError):
        return err("price must be a number")
    if not title or price <= 0:
        return err("title and a positive price are required")
    tags = d.get("tags") or []
    if isinstance(tags, str):
        tags = [t.strip().lower() for t in tags.split(",") if t.strip()]
    x = {
        "id": f"x{uuid.uuid4().hex[:8]}",
        "producer_id": producer["id"],
        "title": title,
        "description": (d.get("description") or title).strip(),
        "category": d.get("category") if d.get("category") in CATALOG else producer["category"],
        "tags": tags,
        "price": price,
        "unit": d.get("unit") or "piece",
        "stock": int(d.get("stock") or 10),
        "min_order": int(d.get("min_order") or 1),
        "lead_days": int(d.get("lead_days") or 3),
        "city": producer["city"],
        "state": producer["state"],
        "created_at": now(),
    }
    db().mk_products.insert_one(dict(x))
    engine().refresh()
    return ok({"product": x}, 201)


# ------------------------------------------------------------------ recommendations

@market.get("/recommendations")
def recommendations():
    e = engine()
    buyer = clean(db().mk_buyers.find_one({"id": request.args.get("buyer_id")}))
    interests = [t for t in re.split(r"[,\s]+", request.args.get("interests", "")) if t]
    budget = request.args.get("budget", type=float)
    profile = e.customer_profile(buyer=buyer, interests=interests, city=request.args.get("city"),
                                 budget=budget, user_id=request.args.get("user_id"))
    recs = e.recommend_products(profile, limit=int(request.args.get("limit", 12)))
    return ok({"profile": {k: profile[k] for k in ("city", "state", "budget", "history_count")},
               "ranker": "learned" if e.model is not None else "hand-weighted",
               "recommendations": recs})


@market.post("/events")
def log_event():
    d = body()
    if d.get("event") not in {"view", "save", "cart", "order", "interest"} or not d.get("item_id"):
        return err("event must be view/save/cart/order/interest with an item_id")
    db().mk_interactions.insert_one({"user_id": d.get("user_id") or "anon", "item_id": d["item_id"],
                                     "event": d["event"], "ts": now()})
    return ok({"logged": True}, 201)


# ------------------------------------------------------------------ orders + payment

@market.post("/orders")
def create_order():
    d = body()
    buyer = db().mk_buyers.find_one({"id": d.get("buyer_id")})
    if not buyer:
        return err("unknown buyer_id")
    lines, total = [], 0.0
    for item in d.get("items") or []:
        x = db().mk_products.find_one({"id": item.get("product_id")})
        qty = int(item.get("qty") or 0)
        if not x or qty <= 0:
            return err(f"invalid item {item}")
        if qty < x.get("min_order", 1):
            return err(f"{x['title']}: minimum order is {x['min_order']}")
        if qty > x["stock"]:
            return err(f"{x['title']}: only {x['stock']} in stock")
        amount = round(x["price"] * qty, 2)
        lines.append({"product_id": x["id"], "title": x["title"], "producer_id": x["producer_id"],
                      "qty": qty, "price": x["price"], "amount": amount})
        total += amount
    if not lines:
        return err("cart is empty")
    order_id = f"o{uuid.uuid4().hex[:10]}"
    try:
        pay = payments.create_order(total, order_id)
    except Exception as ex:  # gateway down / bad keys
        return err(f"payment gateway error: {ex}", 502)
    producers = sorted({l["producer_id"] for l in lines})
    order = {
        "id": order_id, "buyer_id": buyer["id"], "buyer_name": buyer["name"],
        "address": d.get("address") or f"{buyer['city']}, {buyer['state']}",
        "items": lines, "total": round(total, 2), "status": "pending_payment",
        "fulfilment": {pid: "pending_payment" for pid in producers},
        "payment": pay, "created_at": now(),
    }
    db().mk_orders.insert_one(dict(order))
    return ok({"order": order, "payment": {**pay, **payments.public_config()}}, 201)


@market.post("/orders/<oid>/verify")
def verify_payment(oid):
    d = body()
    order = db().mk_orders.find_one({"id": oid})
    if not order:
        return err("order not found", 404)
    if order["status"] != "pending_payment":
        return ok({"order": clean(order), "already": True})
    pay = order["payment"]
    if not payments.verify(pay["provider"], pay["order_id"], d.get("payment_id"), d.get("signature")):
        return err("payment signature check failed", 400)
    for line in order["items"]:
        db().mk_products.update_one({"id": line["product_id"]}, {"$inc": {"stock": -line["qty"]}})
        db().mk_interactions.insert_one({"user_id": order["buyer_id"], "item_id": line["product_id"],
                                         "event": "order", "ts": now()})
    by_producer = {}
    for line in order["items"]:
        by_producer[line["producer_id"]] = by_producer.get(line["producer_id"], 0) + line["amount"]
    for pid, gross in by_producer.items():
        fee = round(gross * PLATFORM_FEE, 2)
        db().mk_payouts.insert_one({"id": f"po{uuid.uuid4().hex[:8]}", "order_id": oid, "producer_id": pid,
                                    "gross": round(gross, 2), "fee": fee, "net": round(gross - fee, 2),
                                    "status": "held until delivery", "created_at": now()})
    db().mk_orders.update_one({"id": oid}, {"$set": {
        "status": "paid", "paid_at": now(),
        "payment.payment_id": d.get("payment_id"),
        "fulfilment": {pid: "paid" for pid in by_producer},
    }})
    engine().refresh()   # stock + popularity changed
    return ok({"order": clean(db().mk_orders.find_one({"id": oid}))})


@market.get("/orders")
def list_orders():
    q = {}
    if request.args.get("buyer_id"):
        q["buyer_id"] = request.args["buyer_id"]
    if request.args.get("producer_id"):
        q["items.producer_id"] = request.args["producer_id"]
    rows = [clean(o) for o in db().mk_orders.find(q).sort("created_at", -1)]
    pid = request.args.get("producer_id")
    if pid:  # producers only see their own lines
        for o in rows:
            o["items"] = [l for l in o["items"] if l["producer_id"] == pid]
            o["producer_total"] = round(sum(l["amount"] for l in o["items"]), 2)
            o["my_status"] = o["fulfilment"].get(pid)
    return ok({"orders": rows})


@market.post("/orders/<oid>/status")
def update_fulfilment(oid):
    d = body()
    pid, status = d.get("producer_id"), d.get("status")
    order = db().mk_orders.find_one({"id": oid})
    if not order or pid not in order.get("fulfilment", {}):
        return err("order not found for this producer", 404)
    current = order["fulfilment"][pid]
    if current not in FULFILMENT_STEPS or status not in FULFILMENT_STEPS:
        return err("order must be paid first")
    if FULFILMENT_STEPS.index(status) != FULFILMENT_STEPS.index(current) + 1:
        return err(f"next step after '{current}' is '{FULFILMENT_STEPS[FULFILMENT_STEPS.index(current) + 1]}'"
                   if current != "delivered" else "already delivered")
    fulfilment = dict(order["fulfilment"], **{pid: status})
    overall = min(fulfilment.values(), key=FULFILMENT_STEPS.index)
    db().mk_orders.update_one({"id": oid}, {"$set": {"fulfilment": fulfilment, "status": overall}})
    if status == "delivered":
        db().mk_payouts.update_many({"order_id": oid, "producer_id": pid},
                                    {"$set": {"status": "released", "released_at": now()}})
    return ok({"order": clean(db().mk_orders.find_one({"id": oid}))})


# ------------------------------------------------------------------ producers

@market.get("/producers/<pid>")
def producer_profile(pid):
    e = engine()
    p = clean(db().mk_producers.find_one({"id": pid}))
    if not p:
        return err("producer not found", 404)
    p["readiness"] = readiness_score(p)
    return ok({"producer": p, "products": e.products_by_producer.get(pid, [])})


@market.get("/producers/<pid>/dashboard")
def producer_dashboard(pid):
    e = engine()
    p = clean(db().mk_producers.find_one({"id": pid}))
    if not p:
        return err("producer not found", 404)
    p["readiness"] = readiness_score(p)
    needs = [clean(n) for n in db().mk_needs.find({"status": "open"})]
    buyers = {b["id"]: b for b in db().mk_buyers.find({}, {"_id": 0})}
    investors = [clean(i) for i in db().mk_investors.find({})]
    payouts = [clean(x) for x in db().mk_payouts.find({"producer_id": pid})]
    return ok({
        "producer": p,
        "products": e.products_by_producer.get(pid, []),
        "matched_needs": e.needs_for_producer(pid, needs, buyers, limit=5),
        "matched_investors": e.investors_for_producer(pid, investors, limit=4),
        "payouts": payouts,
        "earnings": {
            "released": round(sum(x["net"] for x in payouts if x["status"] == "released"), 2),
            "held": round(sum(x["net"] for x in payouts if x["status"] != "released"), 2),
        },
        "intros": [clean(x) for x in db().mk_intros.find({"producer_id": pid})],
        "quotes": [clean(x) for x in db().mk_quotes.find({"producer_id": pid})],
    })


# ------------------------------------------------------------------ buyer needs

@market.get("/needs")
def list_needs():
    q = {"buyer_id": request.args["buyer_id"]} if request.args.get("buyer_id") else {"status": "open"}
    return ok({"needs": [clean(n) for n in db().mk_needs.find(q)]})


@market.post("/needs")
def create_need():
    d = body()
    buyer = db().mk_buyers.find_one({"id": d.get("buyer_id")})
    text = (d.get("text") or "").strip()
    if not buyer or len(text) < 5:
        return err("buyer_id and a description are required")
    need = {"id": f"n{uuid.uuid4().hex[:8]}", "buyer_id": buyer["id"], "text": text,
            "category": d.get("category") if d.get("category") in CATALOG else "",
            "quantity": int(d.get("quantity") or 1),
            "budget_per_unit": float(d.get("budget_per_unit") or 0) or None,
            "deadline_days": int(d.get("deadline_days") or 14), "status": "open", "created_at": now()}
    db().mk_needs.insert_one(dict(need))
    return ok({"need": need}, 201)


@market.get("/needs/<nid>/matches")
def need_matches(nid):
    need = clean(db().mk_needs.find_one({"id": nid}))
    if not need:
        return err("need not found", 404)
    buyer = clean(db().mk_buyers.find_one({"id": need["buyer_id"]})) or {}
    return ok({"need": need, "matches": engine().producers_for_need(need, buyer),
               "quotes": [clean(q) for q in db().mk_quotes.find({"need_id": nid})]})


@market.post("/needs/<nid>/quotes")
def send_quote(nid):
    d = body()
    need = db().mk_needs.find_one({"id": nid})
    producer = db().mk_producers.find_one({"id": d.get("producer_id")})
    if not need or not producer:
        return err("need or producer not found", 404)
    quote = {"id": f"q{uuid.uuid4().hex[:8]}", "need_id": nid, "need_text": need["text"],
             "producer_id": producer["id"], "producer_name": producer["name"],
             "price_per_unit": float(d.get("price_per_unit") or 0), "days": int(d.get("days") or 7),
             "note": (d.get("note") or "")[:500], "status": "sent", "created_at": now()}
    db().mk_quotes.insert_one(dict(quote))
    return ok({"quote": quote}, 201)


@market.post("/quotes/<qid>/accept")
def accept_quote(qid):
    q = db().mk_quotes.find_one({"id": qid})
    if not q:
        return err("quote not found", 404)
    db().mk_quotes.update_one({"id": qid}, {"$set": {"status": "accepted"}})
    db().mk_quotes.update_many({"need_id": q["need_id"], "id": {"$ne": qid}}, {"$set": {"status": "declined"}})
    db().mk_needs.update_one({"id": q["need_id"]}, {"$set": {"status": "awarded", "awarded_to": q["producer_id"]}})
    return ok({"quote": clean(db().mk_quotes.find_one({"id": qid}))})


# ------------------------------------------------------------------ investors

@market.get("/investors/<iid>/matches")
def investor_matches(iid):
    inv = clean(db().mk_investors.find_one({"id": iid}))
    if not inv:
        return err("investor not found", 404)
    return ok({"investor": inv, "matches": engine().producers_for_investor(inv),
               "intros": [clean(x) for x in db().mk_intros.find({"investor_id": iid})]})


@market.post("/intros")
def request_intro():
    """Introduction request only: WISE does not collect or move investment money."""
    d = body()
    inv = db().mk_investors.find_one({"id": d.get("investor_id")})
    p = db().mk_producers.find_one({"id": d.get("producer_id")})
    if not inv or not p:
        return err("investor_id and producer_id are required", 404)
    if db().mk_intros.find_one({"investor_id": inv["id"], "producer_id": p["id"]}):
        return err("introduction already requested", 409)
    intro = {"id": f"in{uuid.uuid4().hex[:8]}", "investor_id": inv["id"], "investor_name": inv["name"],
             "producer_id": p["id"], "producer_name": p["name"],
             "initiated_by": d.get("initiated_by", "investor"), "message": (d.get("message") or "")[:500],
             "status": "requested", "created_at": now()}
    db().mk_intros.insert_one(dict(intro))
    return ok({"intro": intro}, 201)


@market.post("/intros/<iid>/respond")
def respond_intro(iid):
    status = body().get("status")
    if status not in {"accepted", "declined"}:
        return err("status must be accepted or declined")
    if not db().mk_intros.find_one({"id": iid}):
        return err("intro not found", 404)
    db().mk_intros.update_one({"id": iid}, {"$set": {"status": status}})
    return ok({"intro": clean(db().mk_intros.find_one({"id": iid}))})


# ------------------------------------------------------------------ model

@market.get("/model")
def model_info():
    e = engine()
    return ok(e.model_info or {"trained": False})


@market.post("/model/train")
def model_train():
    e = engine()
    e.refresh()
    return ok(e.train_ranker())
