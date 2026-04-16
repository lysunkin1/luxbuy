"""
Seed script — fills DB with brands, categories, and products.
Run: python seed.py
"""
import asyncio
import sys
import uuid
from decimal import Decimal

sys.path.insert(0, ".")

from sqlalchemy import select, delete
from app.db.session import AsyncSessionLocal
import app.db.base  # ensure all models are registered

from app.models.brand import Brand
from app.models.category import Category
from app.models.product import Product

# ---------------------------------------------------------------------------
# DATA
# ---------------------------------------------------------------------------

BRANDS = [
    {
        "name": "Balenciaga",
        "slug": "balenciaga",
        "description": "Parisian luxury fashion house known for bold silhouettes and streetwear-inspired designs.",
        "logo_url": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/Balenciaga_logo.svg/320px-Balenciaga_logo.svg.png",
    },
    {
        "name": "Gucci",
        "slug": "gucci",
        "description": "Italian luxury brand synonymous with maximalist fashion, double-G monogram, and eclectic style.",
        "logo_url": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/79/1960s_Gucci_Logo.svg/320px-1960s_Gucci_Logo.svg.png",
    },
    {
        "name": "Louis Vuitton",
        "slug": "louis-vuitton",
        "description": "French fashion house and luxury retail company. Founded in 1854, famous for LV monogram leather goods.",
        "logo_url": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/76/Louis_Vuitton_logo_and_wordmark.svg/320px-Louis_Vuitton_logo_and_wordmark.svg.png",
    },
    {
        "name": "Prada",
        "slug": "prada",
        "description": "Milanese luxury fashion house known for minimalist aesthetics and premium nylon accessories.",
        "logo_url": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/58/Prada-Logo.svg/320px-Prada-Logo.svg.png",
    },
    {
        "name": "Versace",
        "slug": "versace",
        "description": "Italian luxury brand founded by Gianni Versace, iconic for bold prints, Medusa logo, and glamour.",
        "logo_url": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4f/Versace_logo.svg/320px-Versace_logo.svg.png",
    },
    {
        "name": "Bottega Veneta",
        "slug": "bottega-veneta",
        "description": "Italian luxury house celebrated for its signature Intrecciato woven leather craftsmanship.",
        "logo_url": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/28/Bottega_Veneta_logo.svg/320px-Bottega_Veneta_logo.svg.png",
    },
    {
        "name": "Off-White",
        "slug": "off-white",
        "description": "Luxury streetwear brand by Virgil Abloh, bridging high fashion and urban culture.",
        "logo_url": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Off-White_logo.svg/320px-Off-White_logo.svg.png",
    },
    {
        "name": "Saint Laurent",
        "slug": "saint-laurent",
        "description": "French luxury fashion house, reinvented by Hedi Slimane with sleek rock-and-roll aesthetic.",
        "logo_url": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5b/Saint_Laurent_logo.svg/320px-Saint_Laurent_logo.svg.png",
    },
]

CATEGORIES = [
    {"name": "Sneakers", "slug": "sneakers", "description": "Luxury and designer sneakers"},
    {"name": "Bags", "slug": "bags", "description": "Handbags, totes, crossbody bags"},
    {"name": "Clothing", "slug": "clothing", "description": "Ready-to-wear clothing"},
    {"name": "Accessories", "slug": "accessories", "description": "Belts, scarves, sunglasses, wallets"},
    {"name": "Shoes", "slug": "shoes", "description": "Dress shoes, boots, sandals"},
]

# brand_slug, category_slug, name, slug, price, sku, description, images, attributes
PRODUCTS = [
    # --- BALENCIAGA ---
    (
        "balenciaga", "sneakers",
        "Balenciaga Triple S Sneakers", "balenciaga-triple-s",
        Decimal("895.00"), "BAL-TS-001",
        "The Triple S is Balenciaga's iconic chunky sneaker featuring a multi-layered sole and bold silhouette that defined the ugly sneaker trend.",
        [
            "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&h=800",
            "https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=600&h=800",
        ],
        {"color": "White/Black", "sizes": ["EU 40", "EU 41", "EU 42", "EU 43", "EU 44"], "material": "Mesh & leather"},
    ),
    (
        "balenciaga", "bags",
        "Balenciaga Neo Classic City Bag", "balenciaga-neo-classic-city",
        Decimal("1850.00"), "BAL-BAG-002",
        "A modern reinterpretation of the classic City bag with refined hardware and structured silhouette in premium calfskin leather.",
        [
            "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=600&h=800",
        ],
        {"color": "Black", "size": "Medium", "material": "Calfskin leather", "hardware": "Aged gold"},
    ),
    (
        "balenciaga", "clothing",
        "Balenciaga Oversized Logo Hoodie", "balenciaga-oversized-hoodie",
        Decimal("695.00"), "BAL-HD-003",
        "Signature oversized-fit hoodie in heavyweight cotton fleece with embroidered Balenciaga logo.",
        [
            "https://images.unsplash.com/photo-1556821840-3a63f15732ce?auto=format&fit=crop&w=600&h=800",
        ],
        {"color": "Black", "sizes": ["XS", "S", "M", "L", "XL"], "material": "100% cotton fleece", "fit": "Oversized"},
    ),
    (
        "balenciaga", "accessories",
        "Balenciaga Hourglass Card Holder", "balenciaga-hourglass-card-holder",
        Decimal("345.00"), "BAL-ACC-004",
        "Compact card holder in grained calfskin with Hourglass hardware detail and multiple card slots.",
        [
            "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=600&h=800",
        ],
        {"color": "Beige", "material": "Grained calfskin", "slots": 6},
    ),
    # --- GUCCI ---
    (
        "gucci", "sneakers",
        "Gucci Ace GG Supreme Sneakers", "gucci-ace-gg-supreme",
        Decimal("790.00"), "GUC-SN-001",
        "Low-top leather sneakers with GG Supreme canvas overlay and web stripe detail — a Gucci wardrobe staple.",
        [
            "https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=600&h=800",
        ],
        {"color": "White/Beige", "sizes": ["EU 39", "EU 40", "EU 41", "EU 42", "EU 43"], "material": "Leather & GG canvas"},
    ),
    (
        "gucci", "bags",
        "Gucci Ophidia GG Shoulder Bag", "gucci-ophidia-gg-shoulder",
        Decimal("1380.00"), "GUC-BAG-001",
        "Medium shoulder bag in GG Supreme canvas with Web stripe detail and suede lining.",
        [
            "https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?auto=format&fit=crop&w=600&h=800",
        ],
        {"color": "Beige/Ebony", "size": "Medium", "material": "GG Supreme canvas", "strap": "Adjustable"},
    ),
    (
        "gucci", "accessories",
        "Gucci GG Marmont Belt", "gucci-gg-marmont-belt",
        Decimal("450.00"), "GUC-BLT-001",
        "Signature Gucci belt in smooth leather with Double G buckle. The most iconic luxury belt in the world.",
        [
            "https://images.unsplash.com/photo-1624222247344-550fb60fe8ff?auto=format&fit=crop&w=600&h=800",
        ],
        {"color": "Black", "widths": ["2cm", "3cm", "4cm"], "material": "Smooth leather", "buckle": "Double G gold-tone"},
    ),
    # --- LOUIS VUITTON ---
    (
        "louis-vuitton", "bags",
        "Louis Vuitton Neverfull MM", "lv-neverfull-mm",
        Decimal("2060.00"), "LV-BAG-001",
        "The Neverfull is one of Louis Vuitton's most iconic totes. Large yet lightweight, it truly lives up to its name.",
        [
            "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=600&h=800",
        ],
        {"color": "Monogram", "size": "MM", "material": "Monogram canvas", "lining": "Red striped textile"},
    ),
    (
        "louis-vuitton", "accessories",
        "Louis Vuitton Initiales Belt", "lv-initiales-belt",
        Decimal("560.00"), "LV-BLT-001",
        "Reversible belt in Monogram canvas and smooth leather with LV engraved buckle.",
        [
            "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&h=800",
        ],
        {"color": "Monogram/Black", "widths": ["3cm", "4cm"], "material": "Monogram canvas", "reversible": True},
    ),
    (
        "louis-vuitton", "shoes",
        "Louis Vuitton Archlight Sneaker", "lv-archlight-sneaker",
        Decimal("1090.00"), "LV-SN-001",
        "Futuristic chunky sole sneaker with LV signature, combining fashion-forward design with comfort.",
        [
            "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=600&h=800",
        ],
        {"color": "Monogram/White", "sizes": ["EU 37", "EU 38", "EU 39", "EU 40", "EU 41"], "material": "Monogram canvas & leather"},
    ),
    # --- PRADA ---
    (
        "prada", "bags",
        "Prada Re-Nylon Tote Bag", "prada-re-nylon-tote",
        Decimal("1450.00"), "PRA-BAG-001",
        "Made from regenerated nylon (ECONYL®), this tote represents Prada's commitment to sustainable luxury.",
        [
            "https://images.unsplash.com/photo-1614179689702-355944cd0918?auto=format&fit=crop&w=600&h=800",
        ],
        {"color": "Black", "size": "Large", "material": "Re-Nylon (ECONYL)", "hardware": "Triangular logo plaque"},
    ),
    (
        "prada", "sneakers",
        "Prada America's Cup Sneakers", "prada-americas-cup",
        Decimal("870.00"), "PRA-SN-001",
        "Prada's iconic technical sneaker in patent leather and Re-Nylon, featuring the signature triangular logo.",
        [
            "https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=600&h=800",
        ],
        {"color": "White/Red", "sizes": ["EU 38", "EU 39", "EU 40", "EU 41", "EU 42", "EU 43"], "material": "Patent leather & nylon"},
    ),
    (
        "prada", "clothing",
        "Prada Double-Breasted Wool Coat", "prada-wool-coat",
        Decimal("3200.00"), "PRA-CLT-001",
        "Impeccably tailored double-breasted coat in pure virgin wool with Prada enamel triangle logo buttons.",
        [
            "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=600&h=800",
        ],
        {"color": "Camel", "sizes": ["XS", "S", "M", "L"], "material": "100% Virgin wool", "fit": "Regular"},
    ),
    # --- VERSACE ---
    (
        "versace", "clothing",
        "Versace Medusa Print Silk Shirt", "versace-medusa-silk-shirt",
        Decimal("795.00"), "VER-CLT-001",
        "Baroque-inspired silk shirt featuring the iconic Medusa head print and Versace's signature bold aesthetic.",
        [
            "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&h=800",
        ],
        {"color": "Gold/Black", "sizes": ["XS", "S", "M", "L", "XL"], "material": "100% Silk", "fit": "Regular"},
    ),
    (
        "versace", "accessories",
        "Versace Greca Medusa Sunglasses", "versace-greca-medusa-sunglasses",
        Decimal("295.00"), "VER-ACC-001",
        "Oversized square acetate sunglasses with Medusa head temples and gradient lenses.",
        [
            "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=600&h=800",
        ],
        {"color": "Black", "lens": "Gradient grey", "material": "Acetate", "UV": "UV400"},
    ),
    # --- BOTTEGA VENETA ---
    (
        "bottega-veneta", "bags",
        "Bottega Veneta Intrecciato Cassette Bag", "bv-cassette-intrecciato",
        Decimal("3200.00"), "BV-BAG-001",
        "The Cassette is defined by its clean lines and the house's signature Intrecciato woven leather in padded calfskin.",
        [
            "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=600&h=800",
        ],
        {"color": "Parakeet Green", "size": "Medium", "material": "Intrecciato padded calfskin", "strap": "Adjustable chain"},
    ),
    (
        "bottega-veneta", "shoes",
        "Bottega Veneta Puddle Boots", "bv-puddle-boots",
        Decimal("850.00"), "BV-SH-001",
        "Signature rubber ankle boots with round toe and chunky sole. Seasonal Bottega Veneta essential.",
        [
            "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=600&h=800",
        ],
        {"color": "Black", "sizes": ["EU 36", "EU 37", "EU 38", "EU 39", "EU 40", "EU 41"], "material": "Rubber"},
    ),
    # --- OFF-WHITE ---
    (
        "off-white", "sneakers",
        'Off-White Out Of Office Sneakers', "off-white-out-of-office",
        Decimal("565.00"), "OFW-SN-001",
        "The OOO (Out Of Office) is Off-White's most wearable sneaker — a clean, versatile low-top with arrow logo.",
        [
            "https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=600&h=800",
        ],
        {"color": "White/Yellow", "sizes": ["EU 39", "EU 40", "EU 41", "EU 42", "EU 43", "EU 44"], "material": "Leather"},
    ),
    (
        "off-white", "clothing",
        "Off-White Arrows Sweatshirt", "off-white-arrows-sweatshirt",
        Decimal("445.00"), "OFW-CLT-001",
        "Crewneck sweatshirt in cotton fleece with Off-White's signature Arrows print across the chest.",
        [
            "https://images.unsplash.com/photo-1578587018452-892bacefd3f2?auto=format&fit=crop&w=600&h=800",
        ],
        {"color": "Grey Melange", "sizes": ["XS", "S", "M", "L", "XL"], "material": "Cotton fleece", "fit": "Regular"},
    ),
    # --- SAINT LAURENT ---
    (
        "saint-laurent", "shoes",
        "Saint Laurent Wyatt Chelsea Boots", "ysl-wyatt-chelsea-boots",
        Decimal("1095.00"), "YSL-SH-001",
        "Sleek leather Chelsea boots with stacked heel and elasticated side panels. A YSL rock-and-roll classic.",
        [
            "https://images.unsplash.com/photo-1605812860427-4024433a70fd?auto=format&fit=crop&w=600&h=800",
        ],
        {"color": "Black", "sizes": ["EU 39", "EU 40", "EU 41", "EU 42", "EU 43"], "material": "Smooth leather", "heel": "4cm"},
    ),
    (
        "saint-laurent", "bags",
        "Saint Laurent Loulou Puffer Bag", "ysl-loulou-puffer",
        Decimal("1890.00"), "YSL-BAG-001",
        "Quilted lambskin shoulder bag with YSL logo hardware. The Loulou Puffer has become a modern YSL icon.",
        [
            "https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&w=600&h=800",
        ],
        {"color": "Black", "size": "Small", "material": "Quilted lambskin", "hardware": "Antique gold YSL"},
    ),
]


# ---------------------------------------------------------------------------
# SEED
# ---------------------------------------------------------------------------

async def seed():
    async with AsyncSessionLocal() as session:
        # -- Brands --
        brand_map: dict[str, uuid.UUID] = {}
        for b in BRANDS:
            existing = await session.scalar(select(Brand).where(Brand.slug == b["slug"]))
            if existing:
                brand_map[b["slug"]] = existing.id
                print(f"  brand exists: {b['name']}")
            else:
                obj = Brand(**b)
                session.add(obj)
                await session.flush()
                brand_map[b["slug"]] = obj.id
                print(f"  brand created: {b['name']}")

        # -- Categories --
        cat_map: dict[str, uuid.UUID] = {}
        for c in CATEGORIES:
            existing = await session.scalar(select(Category).where(Category.slug == c["slug"]))
            if existing:
                cat_map[c["slug"]] = existing.id
                print(f"  category exists: {c['name']}")
            else:
                obj = Category(**c)
                session.add(obj)
                await session.flush()
                cat_map[c["slug"]] = obj.id
                print(f"  category created: {c['name']}")

        # -- Products --
        for brand_slug, cat_slug, name, slug, price, sku, desc, images, attrs in PRODUCTS:
            existing = await session.scalar(select(Product).where(Product.slug == slug))
            if existing:
                existing.images = images
                print(f"  product updated images: {name}")
                continue
            obj = Product(
                name=name,
                slug=slug,
                description=desc,
                price=price,
                currency="USD",
                stock=25,
                sku=sku,
                brand_id=brand_map[brand_slug],
                category_id=cat_map[cat_slug],
                is_active=True,
                images=images,
                attributes=attrs,
            )
            session.add(obj)
            print(f"  product created: {name}")

        await session.commit()
        print("\nSeed complete.")


if __name__ == "__main__":
    print("Seeding database...")
    asyncio.run(seed())
