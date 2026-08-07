# Purelane → Dawn install guide

Everything you need is in this folder. Copy it into your Dawn theme, then wire **live Shopify products** in Customize. Prices, titles, images, and availability never live in Liquid as hardcoded commerce data.

## Folder map

```
purelane-shopify/
├── assets/
│   ├── purelane.css
│   └── purelane.js
├── sections/
│   ├── purelane-atmosphere.liquid
│   ├── purelane-hero.liquid
│   ├── purelane-reviews.liquid
│   ├── purelane-combos.liquid
│   ├── purelane-bundles.liquid
│   └── purelane-shop.liquid
├── snippets/
│   ├── purelane-scenes.liquid
│   ├── purelane-product-card.liquid
│   ├── purelane-rule.liquid
│   └── purelane-icon-leaf.liquid
└── templates/
    └── index.json
```

---

## Step 1 — Copy files into Dawn

### Option A — Theme editor (no CLI)

1. Shopify admin → **Online Store → Themes**
2. On Dawn → **⋯ → Edit code**
3. Upload / create each file into the matching folder
4. Replace **templates/index.json** with this package’s version
5. Save

> Tip: For large CSS, use **Upload file** under Assets rather than paste.

### Option B — Shopify CLI

```bash
# merge purelane-shopify/ into your Dawn theme root, then:
shopify theme push
```

---

## Step 2 — Seed products (Admin → Products)

Create real products with **Price** and **Compare-at price**. Currency: **INR**.

Suggested catalog:

| Product | Notes |
|---------|--------|
| Single cleaners (tap, kitchen, metal, WM, dish, floor, toilet, handwash) | Price + compare-at |
| Sold-out toilet cleaner | Inventory 0 |
| Long-title product | Stress-test card clamp |
| No-image product | Empty media |
| Combo SKUs (Kitchen essentials, Laundry care, …) | One product per combo price |
| Bundle tier SKUs (Any 2 / Any 3 / Any 5) | One product per tier price |

Create collection **Bestsellers** (handle `bestsellers`) and add shelf products.

### Metafields (only where Shopify has no native field)

Create these on **Products** (Settings → Custom data → Products):

| Namespace.key | Type | Used for |
|---------------|------|----------|
| `custom.badge` | Single line text | Card / tier pill when not using tags |
| `custom.bottle_preset` | Single line text | Decorative sprite class if no media (`p-tap`, `p-kbtl`, …) |
| `custom.short_benefit` | Single line text | Combo tray caption (else `descriptors.subtitle`, else title) |
| `custom.flag` | Single line text | Combo flag (e.g. Most popular) |
| `custom.bundle_qty` | Integer | Bundle product count if not set in the section |
| `custom.rating` | Decimal | Rating if Product Reviews app isn’t used |
| `custom.rating_count` | Integer | Review count companion |

**Native / app fields we already read:**

- Title, price, compare-at, featured image, availability, URL  
- Tags: `Best seller`, `Top rated`, `New` → badge  
- `reviews.rating` + `reviews.rating_count` (Shopify Product Reviews)  
- `descriptors.subtitle` (optional caption)

---

## Step 3 — Customize

1. **Home page** should already list: Atmosphere → Hero → Reviews → Combos → Bundles → Shop  
2. **Shop** → set Collection to **Bestsellers**, or link each product block  
3. **Hero slides** → link **Offer product** (single / any-2 / any-3 SKUs) for live `| money` prices; optionally link bottle products for images  
4. **Combos** → each block: **Combo product** + up to 3 included products  
5. **Bundles** → each tier: **Bundle product** + preview products for images  
6. **Save**

Until products are linked, commerce rows show “—” / empty — not fake ₹ strings.

---

## Data ownership map

| UI | Source |
|----|--------|
| Product title / price / % off / ATC | Shopify product |
| Badge | `custom.badge` → tags |
| Rating line | `reviews.*` → `custom.rating*` |
| Combo / bundle price & save | Combo/tier product (+ optional sum of item prices as compare) |
| Combo captions | `descriptors.subtitle` → `custom.short_benefit` → title |
| Section headlines / ledes / CTAs | Theme editor (marketing copy) |
| Decorative bottle CSS | Last resort when no media / metafield |

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Empty shop shelf | Link products or set Bestsellers collection |
| Prices show `$` | Store currency → INR |
| ATC does nothing | Product must have an available variant |
| No rating | Install Product Reviews or set `custom.rating` / `custom.rating_count` |
| Purple / wrong bg | Re-upload `purelane.css` + `purelane-atmosphere.liquid` |
