"""
Deterministic demo data for the marketplace.

All people and businesses here are fictional. The data is generated once, on
first start, when the marketplace collections are empty.
"""
import random

CITIES = {
    # city: (state, lat, lon)
    "Chennai": ("Tamil Nadu", 13.08, 80.27),
    "Coimbatore": ("Tamil Nadu", 11.02, 76.96),
    "Madurai": ("Tamil Nadu", 9.93, 78.12),
    "Tiruchirappalli": ("Tamil Nadu", 10.79, 78.70),
    "Salem": ("Tamil Nadu", 11.66, 78.15),
    "Bengaluru": ("Karnataka", 12.97, 77.59),
    "Mysuru": ("Karnataka", 12.30, 76.64),
    "Hyderabad": ("Telangana", 17.39, 78.49),
    "Kochi": ("Kerala", 9.93, 76.27),
    "Mumbai": ("Maharashtra", 19.08, 72.88),
    "Pune": ("Maharashtra", 18.52, 73.86),
    "Jaipur": ("Rajasthan", 26.91, 75.79),
    "Lucknow": ("Uttar Pradesh", 26.85, 80.95),
    "Kolkata": ("West Bengal", 22.57, 88.36),
    "Delhi": ("Delhi", 28.61, 77.21),
}

# category -> (skills, product templates (title, tags, base price, unit))
CATALOG = {
    "Handloom & Apparel": (
        ["tailoring", "stitching", "embroidery", "handloom weaving"],
        [
            ("Hand-embroidered cotton kurti", ["kurti", "embroidery", "cotton", "women"], 850, "piece"),
            ("Custom blouse stitching", ["blouse", "tailoring", "custom fit"], 450, "piece"),
            ("Kanchipuram silk saree (handloom)", ["saree", "silk", "handloom", "wedding"], 9500, "piece"),
            ("Kids cotton frock", ["kids", "frock", "cotton"], 380, "piece"),
            ("Block-printed cotton dupatta", ["dupatta", "block print", "cotton"], 520, "piece"),
            ("Cloth tote bags (bulk)", ["bag", "tote", "eco", "corporate gift"], 120, "piece"),
        ],
    ),
    "Food & Snacks": (
        ["cooking", "baking", "pickle making", "catering"],
        [
            ("Homemade mango pickle", ["pickle", "mango", "homemade", "spicy"], 220, "500 g jar"),
            ("Millet laddu box", ["millet", "laddu", "healthy", "sweets"], 340, "box of 12"),
            ("Eggless chocolate cake", ["cake", "eggless", "birthday", "baking"], 650, "1 kg"),
            ("Murukku and mixture pack", ["murukku", "snacks", "savoury", "festival"], 260, "500 g"),
            ("Healthy tiffin subscription", ["tiffin", "lunch", "subscription", "office"], 2400, "month"),
            ("Filter coffee powder", ["coffee", "filter coffee", "south indian"], 310, "500 g"),
        ],
    ),
    "Handicrafts & Decor": (
        ["handicrafts", "pottery", "painting", "macrame"],
        [
            ("Terracotta diya set", ["diya", "terracotta", "festival", "decor"], 299, "set of 12"),
            ("Tanjore painting (small)", ["tanjore", "painting", "art", "gift"], 4200, "piece"),
            ("Macrame wall hanging", ["macrame", "wall decor", "boho"], 780, "piece"),
            ("Hand-painted wooden toys", ["toys", "wooden", "kids", "channapatna"], 450, "set"),
            ("Palm-leaf baskets", ["basket", "palm leaf", "eco", "storage"], 240, "piece"),
            ("Return-gift hampers", ["return gift", "hamper", "wedding", "bulk"], 180, "piece"),
        ],
    ),
    "Beauty & Wellness": (
        ["beauty services", "mehendi", "herbal products", "soap making"],
        [
            ("Herbal hair oil", ["hair oil", "herbal", "ayurvedic"], 280, "200 ml"),
            ("Handmade neem soap", ["soap", "neem", "handmade", "skin care"], 90, "bar"),
            ("Bridal mehendi (home visit)", ["mehendi", "bridal", "wedding", "service"], 3500, "session"),
            ("Natural lip balm", ["lip balm", "natural", "beeswax"], 150, "piece"),
        ],
    ),
    "Jewellery": (
        ["jewellery making", "beadwork", "terracotta jewellery"],
        [
            ("Terracotta earrings", ["earrings", "terracotta", "handmade"], 260, "pair"),
            ("Beaded necklace set", ["necklace", "beads", "party wear"], 690, "set"),
            ("Silk-thread bangles", ["bangles", "silk thread", "festival"], 320, "set of 6"),
        ],
    ),
    "Services": (
        ["teaching", "tuition", "accounting", "digital marketing", "computer skills"],
        [
            ("Spoken English classes (online)", ["english", "classes", "online", "teaching"], 1800, "month"),
            ("Bookkeeping for small shops", ["accounting", "bookkeeping", "gst", "small business"], 2500, "month"),
            ("Instagram page management", ["social media", "instagram", "marketing"], 4000, "month"),
            ("Maths tuition (class 6-10)", ["tuition", "maths", "school"], 1500, "month"),
        ],
    ),
}

FIRST = ["Lakshmi", "Priya", "Meena", "Kavitha", "Anitha", "Revathi", "Fathima", "Sangeetha",
         "Deepa", "Radha", "Shalini", "Nandini", "Geetha", "Asha", "Divya", "Malini", "Sumathi",
         "Pooja", "Ayesha", "Bhavani", "Rekha", "Selvi", "Usha", "Vidya", "Jaya", "Kamala",
         "Mariam", "Nisha", "Padma", "Rani", "Sowmya", "Tara", "Uma", "Vasanthi", "Yamuna",
         "Zainab", "Harini", "Ishwarya", "Janaki", "Keerthi"]
BRAND = {
    "Handloom & Apparel": ["Threads", "Weaves", "Stitch Studio", "Designs"],
    "Food & Snacks": ["Kitchen", "Homefoods", "Bakes", "Pantry"],
    "Handicrafts & Decor": ["Crafts", "Handmade", "Art House", "Studio"],
    "Beauty & Wellness": ["Naturals", "Herbals", "Glow", "Care"],
    "Jewellery": ["Jewels", "Adornments", "Beads", "Designs"],
    "Services": ["Academy", "Solutions", "Services", "Learning"],
}
STAGES = ["idea", "early", "growing", "established"]


def _producers(rng):
    out = []
    cities = list(CITIES)
    for i, first in enumerate(FIRST):
        cat = list(CATALOG)[i % len(CATALOG)]
        skills_pool = CATALOG[cat][0]
        skills = rng.sample(skills_pool, k=min(len(skills_pool), rng.choice([1, 2, 2, 3])))
        city = cities[(i * 7) % len(cities)] if i % 3 else rng.choice(cities[:5])  # many in TN
        stage = rng.choices(STAGES, weights=[1, 4, 3, 1])[0]
        revenue = {"idea": 0, "early": rng.randint(5, 25), "growing": rng.randint(25, 90),
                   "established": rng.randint(90, 300)}[stage] * 1000
        need = {"idea": rng.randint(30, 100), "early": rng.randint(50, 300),
                "growing": rng.randint(200, 1500), "established": rng.randint(500, 3000)}[stage] * 1000
        out.append({
            "id": f"p{i + 1:03d}",
            "name": f"{first}'s {rng.choice(BRAND[cat])}",
            "owner": first,
            "category": cat,
            "skills": skills,
            "city": city,
            "state": CITIES[city][0],
            "stage": stage,
            "monthly_revenue": revenue,
            "funding_need": need,
            "capacity_per_week": rng.choice([10, 20, 30, 50, 80, 150]),
            "rating": round(rng.uniform(3.6, 5.0), 1),
            "orders_completed": rng.randint(0, 400) if stage != "idea" else 0,
            "years_experience": rng.randint(0, 12),
            "bio": f"{first} runs a home-based {cat.lower()} business in {city}, "
                   f"skilled in {', '.join(skills)}.",
        })
    return out


def _products(rng, producers):
    out, n = [], 1
    for p in producers:
        templates = CATALOG[p["category"]][1]
        for t in rng.sample(templates, k=min(len(templates), rng.choice([2, 3, 3, 4]))):
            title, tags, base, unit = t
            price = int(round(base * rng.uniform(0.8, 1.3), -1)) or base
            out.append({
                "id": f"x{n:04d}",
                "producer_id": p["id"],
                "title": title,
                "description": f"{title} made by {p['owner']} in {p['city']}. "
                               f"Tags: {', '.join(tags)}.",
                "category": p["category"],
                "tags": tags,
                "price": price,
                "unit": unit,
                "stock": rng.randint(5, 200),
                "min_order": 1 if "bulk" not in tags else 25,
                "lead_days": rng.choice([1, 2, 3, 5, 7]),
                "city": p["city"],
                "state": p["state"],
            })
            n += 1
    return out


def _buyers(rng):
    rows = [
        ("Arun", "individual", "Chennai", ["snacks", "coffee", "pickle", "festival"], 2000),
        ("Neha", "individual", "Bengaluru", ["kurti", "earrings", "boho", "wall decor"], 3000),
        ("GreenLeaf Cafe", "retailer", "Coimbatore", ["millet", "healthy", "cake", "coffee"], 20000),
        ("Sri Textiles", "retailer", "Madurai", ["saree", "handloom", "silk", "dupatta"], 80000),
        ("TechNova HR", "corporate", "Chennai", ["corporate gift", "hamper", "tote", "bulk"], 150000),
        ("Ritu", "individual", "Delhi", ["wedding", "mehendi", "bridal", "jewellery"], 15000),
        ("Little Steps School", "corporate", "Pune", ["kids", "toys", "wooden", "tuition"], 40000),
        ("Farah", "individual", "Hyderabad", ["skin care", "herbal", "natural", "soap"], 1500),
    ]
    return [{"id": f"b{i + 1:03d}", "name": n, "type": t, "city": c, "state": CITIES[c][0],
             "interests": it, "budget": b} for i, (n, t, c, it, b) in enumerate(rows)]


def _investors():
    rows = [
        ("Annapurna Angels", "angel network", ["Food & Snacks", "Beauty & Wellness"],
         ["early", "growing"], 100000, 1000000, ["Tamil Nadu", "Karnataka", "Kerala"],
         "Backs women-led food and wellness brands ready to scale beyond their city."),
        ("Weave Forward Fund", "impact fund", ["Handloom & Apparel", "Handicrafts & Decor"],
         ["growing", "established"], 500000, 3000000, [],
         "Impact capital for artisan and handloom enterprises with export potential."),
        ("Sakhi SHG Federation", "SHG federation", ["Food & Snacks", "Handloom & Apparel", "Jewellery"],
         ["idea", "early"], 20000, 150000, ["Tamil Nadu"],
         "Low-interest group loans for first-time women entrepreneurs in Tamil Nadu."),
        ("MicroGrow NBFC", "NBFC", list(CATALOG), ["early", "growing"], 50000, 500000, [],
         "Working-capital loans for micro-enterprises with steady monthly revenue."),
        ("Digital Didi Ventures", "angel", ["Services"], ["early", "growing"], 100000, 800000, [],
         "Invests in women offering digital and education services."),
        ("Heritage Crafts Trust", "grant", ["Handicrafts & Decor", "Jewellery"],
         ["idea", "early"], 25000, 200000, ["Tamil Nadu", "Rajasthan", "West Bengal"],
         "Grants to keep traditional crafts alive: terracotta, Tanjore art, palm leaf."),
    ]
    return [{"id": f"i{i + 1:03d}", "name": n, "type": t, "sectors": s, "stages": st,
             "ticket_min": lo, "ticket_max": hi, "states": states, "thesis": th}
            for i, (n, t, s, st, lo, hi, states, th) in enumerate(rows)]


def _needs():
    rows = [
        ("b005", "200 cloth tote bags with company logo for an employee event", "Handloom & Apparel", 200, 150, 21),
        ("b005", "Diwali gift hampers with sweets and diyas for 120 employees", "Food & Snacks", 120, 400, 14),
        ("b003", "Weekly supply of millet laddus and eggless cakes for our cafe", "Food & Snacks", 60, 300, 7),
        ("b004", "Handloom cotton sarees for our store, 40 pieces", "Handloom & Apparel", 40, 2500, 30),
        ("b007", "Wooden educational toys for kindergarten classrooms", "Handicrafts & Decor", 80, 400, 20),
        ("b006", "Bridal mehendi artist for a wedding in Delhi", "Beauty & Wellness", 1, 5000, 10),
    ]
    return [{"id": f"n{i + 1:03d}", "buyer_id": b, "text": t, "category": c, "quantity": q,
             "budget_per_unit": bu, "deadline_days": d, "status": "open"}
            for i, (b, t, c, q, bu, d) in enumerate(rows)]


def _synthetic_interactions(rng, buyers, products):
    """Simulated browsing history so the learned ranker has something to train on.

    Each simulated buyer is more likely to save or order products that share
    their interests and are nearby. Rows are marked synthetic=True.
    """
    rows = []
    for _ in range(6):  # several sessions per buyer
        for b in buyers:
            for p in rng.sample(products, 25):
                overlap = len(set(b["interests"]) & set(p["tags"]))
                near = p["state"] == b["state"]
                cheap = p["price"] <= b["budget"]
                logit = -2.2 + 1.6 * overlap + 0.8 * near + 0.5 * cheap
                prob = 1 / (1 + pow(2.718, -logit))
                event = "order" if rng.random() < prob * 0.5 else ("save" if rng.random() < prob else "view")
                rows.append({"user_id": b["id"], "item_id": p["id"], "event": event, "synthetic": True})
    return rows


def seed(db):
    """Fill empty marketplace collections. Returns True if data was inserted."""
    if db.mk_products.count_documents({}) > 0:
        return False
    rng = random.Random(7)
    producers = _producers(rng)
    products = _products(rng, producers)
    buyers = _buyers(rng)
    db.mk_producers.insert_many([dict(x) for x in producers])
    db.mk_products.insert_many([dict(x) for x in products])
    db.mk_buyers.insert_many([dict(x) for x in buyers])
    db.mk_investors.insert_many([dict(x) for x in _investors()])
    db.mk_needs.insert_many([dict(x) for x in _needs()])
    db.mk_interactions.insert_many(_synthetic_interactions(rng, buyers, products))
    return True
