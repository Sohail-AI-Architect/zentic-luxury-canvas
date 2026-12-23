from __future__ import annotations

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Product

SEED_PRODUCTS: tuple[dict[str, object], ...] = (
    {
        "id": 1,
        "name": "Sienna Silk Scarf",
        "slug": "sienna-silk-scarf",
        "category": "New Arrivals",
        "description": "Hand-rolled mulberry silk in a warm sienna wash, finished with a tonal fringe.",
        "price": 240,
        "image_key": "p1",
    },
    {
        "id": 2,
        "name": "Bone Cashmere Knit",
        "slug": "bone-cashmere-knit",
        "category": "Luxury Pret",
        "description": "Featherweight grade-A cashmere spun into a softly structured everyday knit.",
        "price": 480,
        "image_key": "p2",
    },
    {
        "id": 3,
        "name": "Onyx Leather Tote",
        "slug": "onyx-leather-tote",
        "category": "New Arrivals",
        "description": "Full-grain onyx leather with hand-painted edges and a suede-lined interior.",
        "price": 1290,
        "image_key": "p3",
    },
    {
        "id": 4,
        "name": "Ivory Pleated Trouser",
        "slug": "ivory-pleated-trouser",
        "category": "Luxury Pret",
        "description": "High-waisted ivory tailoring with a sharp pressed pleat and fluid drape.",
        "price": 320,
        "image_key": "p4",
    },
    {
        "id": 5,
        "name": "Bisque Stoneware Vase",
        "slug": "bisque-stoneware-vase",
        "category": "Home Accessories",
        "description": "Wheel-thrown stoneware in a chalky bisque glaze for quiet interiors.",
        "price": 180,
        "image_key": "p5",
    },
    {
        "id": 6,
        "name": "Petite Linen Shirt",
        "slug": "petite-linen-shirt",
        "category": "Kidswear",
        "description": "Softened European linen cut for little ones with mother-of-pearl buttons.",
        "price": 140,
        "image_key": "p6",
    },
    {
        "id": 7,
        "name": "Noir Embroidered Gown",
        "slug": "noir-embroidered-gown",
        "category": "Luxury Formals",
        "description": "A floor-sweeping noir gown with tonal threadwork at the shoulder and cuff.",
        "price": 2400,
        "image_key": "p7",
    },
    {
        "id": 8,
        "name": "Cream Draped Tunic",
        "slug": "cream-draped-tunic",
        "category": "Unstitched",
        "description": "Uncut cream crepe with a generous drape, ready for made-to-measure tailoring.",
        "price": 380,
        "image_key": "p8",
    },
    {
        "id": 9,
        "name": "M.Luxe Silk Yardage",
        "slug": "m-luxe-silk-yardage",
        "category": "M.Luxe Fabrics",
        "description": "Three metres of sand-washed silk twill woven in small batches for the atelier.",
        "price": 390,
        "image_key": "cat-fabric",
    },
    {
        "id": 10,
        "name": "Handwoven Cashmere Bolt",
        "slug": "handwoven-cashmere-bolt",
        "category": "M.Luxe Fabrics",
        "description": "A limited bolt of handwoven cashmere in an undyed oatmeal tone.",
        "price": 760,
        "image_key": "cat-unstitched",
    },
)


def seed_products(db: Session) -> None:
    existing = db.scalar(select(func.count()).select_from(Product))
    if existing:
        return
    db.add_all(Product(**item) for item in SEED_PRODUCTS)
    db.commit()
