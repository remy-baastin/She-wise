"""
Payments: Razorpay Standard Checkout when keys are configured, otherwise a
demo gateway that simulates a successful payment.

Razorpay flow
1. server creates a Razorpay order for the amount (in paise)
2. browser opens Razorpay Checkout with that order id
3. Razorpay returns payment_id + signature to the browser
4. server verifies HMAC_SHA256(order_id|payment_id, key_secret) == signature

Use Razorpay *test* keys (rzp_test_...) for demos: no real money moves.
"""
import hashlib
import hmac
import os
import uuid

import requests

RAZORPAY_API = "https://api.razorpay.com/v1"


def mode():
    if os.environ.get("RAZORPAY_KEY_ID") and os.environ.get("RAZORPAY_KEY_SECRET"):
        return "razorpay"
    return "demo"


def public_config():
    return {"mode": mode(), "key_id": os.environ.get("RAZORPAY_KEY_ID") if mode() == "razorpay" else None}


def create_order(amount_rupees, receipt):
    amount_paise = int(round(amount_rupees * 100))
    if mode() == "razorpay":
        r = requests.post(
            f"{RAZORPAY_API}/orders",
            auth=(os.environ["RAZORPAY_KEY_ID"], os.environ["RAZORPAY_KEY_SECRET"]),
            json={"amount": amount_paise, "currency": "INR", "receipt": receipt},
            timeout=15,
        )
        r.raise_for_status()
        data = r.json()
        return {"provider": "razorpay", "order_id": data["id"], "amount": amount_paise, "currency": "INR"}
    return {"provider": "demo", "order_id": f"demo_order_{uuid.uuid4().hex[:12]}",
            "amount": amount_paise, "currency": "INR"}


def verify(provider, order_id, payment_id, signature):
    if provider == "razorpay":
        secret = os.environ.get("RAZORPAY_KEY_SECRET", "").encode()
        expected = hmac.new(secret, f"{order_id}|{payment_id}".encode(), hashlib.sha256).hexdigest()
        return hmac.compare_digest(expected, signature or "")
    # demo gateway: the frontend's simulated checkout sends this fixed marker
    return provider == "demo" and signature == "demo-signature" and bool(payment_id)
