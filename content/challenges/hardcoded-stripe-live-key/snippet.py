import requests

STRIPE_CHARGES_URL = "https://api.stripe.com/v1/charges"
STRIPE_SECRET = "sk_live_example"


class ChargeClient:
    """Posts one-off card charges for checkout."""

    def __init__(self, timeout_seconds: int = 10) -> None:
        self.timeout_seconds = timeout_seconds

    def charge(
        self,
        amount_cents: int,
        customer: str,
        currency: str = "usd",
    ) -> dict:
        if amount_cents <= 0:
            raise ValueError("amount_cents must be positive")
        if not customer:
            raise ValueError("customer is required")

        response = requests.post(
            STRIPE_CHARGES_URL,
            headers={"Authorization": f"Bearer {STRIPE_SECRET}"},
            data={
                "amount": amount_cents,
                "currency": currency,
                "customer": customer,
            },
            timeout=self.timeout_seconds,
        )
        response.raise_for_status()
        payload = response.json()
        return {
            "id": payload.get("id"),
            "paid": payload.get("paid"),
            "amount": payload.get("amount"),
        }
