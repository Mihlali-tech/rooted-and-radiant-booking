SERVICES = [
    {
        "id": "knotless",
        "name": "The Signature Knotless Braid Experience",
        "category": "braids",
        "weekday": False,
        "consult_only": False,
        "blurb": "Sleek, lightweight knotless braids, refined to the fullness and length you prefer — a polished finish without a knot in sight.",
        "base_price": 950,
        "deposit_rate": 0.3,
        "size_options": [{"label": "Fine", "add": 300}, {"label": "Classic", "add": 150}, {"label": "Full", "add": 0}],
        "length_options": [{"label": "Shoulder", "add": 0}, {"label": "Bra-strap", "add": 150}, {"label": "Mid-back", "add": 300}, {"label": "Waist & beyond", "add": 450}],
    },
    {
        "id": "box-braids",
        "name": "The Box Braid Retreat",
        "category": "braids",
        "weekday": False,
        "consult_only": False,
        "blurb": "Timeless, versatile box braids, tailored to your preferred fullness and length for an effortlessly polished result.",
        "base_price": 900,
        "deposit_rate": 0.3,
        "size_options": [{"label": "Fine", "add": 300}, {"label": "Classic", "add": 150}, {"label": "Full", "add": 0}],
        "length_options": [{"label": "Shoulder", "add": 0}, {"label": "Bra-strap", "add": 150}, {"label": "Mid-back", "add": 300}, {"label": "Waist & beyond", "add": 450}],
    },
    {
        "id": "faux-locs",
        "name": "The Faux Locs Immersion",
        "category": "braids",
        "weekday": False,
        "consult_only": False,
        "blurb": "Soft, natural-looking faux locs finished from root to tip — a low-maintenance style built for full weeks.",
        "base_price": 1000,
        "deposit_rate": 0.3,
        "size_options": [{"label": "Fine", "add": 250}, {"label": "Classic", "add": 100}, {"label": "Full", "add": 0}],
        "length_options": [{"label": "Short", "add": 0}, {"label": "Medium", "add": 150}, {"label": "Long", "add": 300}, {"label": "Extra long", "add": 450}],
    },
    {
        "id": "cornrows",
        "name": "The Sculpted Cornrow Experience",
        "category": "braids",
        "weekday": True,
        "consult_only": False,
        "blurb": "Clean, precise cornrows styled to suit you — ready in a fraction of the time, ideal between larger appointments.",
        "base_price": 400,
        "deposit_rate": 0.3,
        "size_options": None,
        "length_options": [{"label": "Short", "add": 0}, {"label": "Medium", "add": 80}, {"label": "Long", "add": 160}, {"label": "Extra long", "add": 240}],
    },
    {
        "id": "weave",
        "name": "The Luxe Weave Install",
        "category": "weaves",
        "weekday": True,
        "consult_only": False,
        "blurb": "A flawless, natural-looking weave install using premium techniques for a seamless, long-wearing finish.",
        "base_price": 850,
        "deposit_rate": 0.3,
        "size_options": None,
        "length_options": [{"label": "Short", "add": 0}, {"label": "Medium", "add": 120}, {"label": "Long", "add": 240}, {"label": "Extra long", "add": 360}],
    },
    {
        "id": "silk-press",
        "name": "The Signature Silk Press",
        "category": "maintenance",
        "weekday": True,
        "consult_only": False,
        "blurb": "A salon-quality silk press with a deep-conditioning treatment beforehand — smooth, healthy hair with lasting movement.",
        "base_price": 450,
        "deposit_rate": 0.3,
        "size_options": None,
        "length_options": None,
    },
    {
        "id": "maintenance",
        "name": "The Healthy Hair Maintenance Experience",
        "category": "maintenance",
        "weekday": True,
        "consult_only": False,
        "blurb": "A restorative wash, deep-condition and trim, designed to keep your natural hair strong and thriving between styles.",
        "base_price": 500,
        "deposit_rate": 0.3,
        "size_options": None,
        "length_options": None,
    },
    {
        "id": "executive-refresh",
        "name": "The Executive Refresh",
        "category": "maintenance",
        "weekday": True,
        "consult_only": False,
        "blurb": "A quick, polished wash and style — built for the woman with limited time and somewhere important to be.",
        "base_price": 350,
        "deposit_rate": 0.3,
        "size_options": None,
        "length_options": None,
    },
    {
        "id": "bridal",
        "name": "The Bridal Home Experience",
        "category": "bridal",
        "weekday": True,
        "consult_only": True,
        "blurb": "A private trial and wedding-day styling experience, held entirely at your home, so the morning stays calm and unhurried. Final pricing is confirmed after a short consultation; the amount below reserves your consultation.",
        "base_price": 500,
        "deposit_rate": 1.0,
        "size_options": None,
        "length_options": None,
    },
]

WEEKEND_SLOTS = ["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"]
WEEKDAY_SLOTS = ["07:00", "08:00", "17:00", "18:00", "19:00"]


def get_service_by_id(service_id: str):
    return next((s for s in SERVICES if s["id"] == service_id), None)


def compute_pricing(service: dict, size_label: str | None = None, length_label: str | None = None) -> tuple[int, int]:
    total = service["base_price"]
    if service.get("size_options") and size_label:
        match = next((o for o in service["size_options"] if o["label"].lower() == size_label.lower()), None)
        if match:
            total += match["add"]
    if service.get("length_options") and length_label:
        match = next((o for o in service["length_options"] if o["label"].lower() == length_label.lower()), None)
        if match:
            total += match["add"]
    if service.get("consult_only"):
        deposit = total
    else:
        deposit = round((total * service["deposit_rate"]) / 10) * 10
    return int(total), int(deposit)
