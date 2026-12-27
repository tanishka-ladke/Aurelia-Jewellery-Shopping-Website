# AURELIA — Fine Jewellery Atelier & Virtual Try-On

A luxury online jewellery shopping web application featuring **Rings, Necklaces, Earrings, Bracelets, and Mangalsutras**, complete with an interactive **Virtual Try-On & Skin-Tone Matching Studio**, **multi-step dummy payment checkout**, and bespoke atelier tools.

## Key Features
- **5 Curated Categories**: Rings, Necklaces, Earrings, Bracelets, and Mangalsutras (15 designs total) with live search, metal/occasion filters, sorting, and skin-tone filtering.
- **Interactive Virtual Try-On Studio (`js/tryon.js`)**:
  - **Skin-Tone & Undertone Matcher**: 6 skin tones (Porcelain → Deep) × 3 undertones (Cool, Neutral, Warm) with stylist recommendations for ideal metals & gemstones.
  - **3 Try-On Modes**: Skin-Tone Model Studio (neck, hand, ear, wrist canvas views), Upload Your Own Photo, and Live Webcam Try-On (`getUserMedia`).
  - **Fit & Finish Controls**: Drag to position, resize, rotate, adjust opacity, switch lighting moods (`Day`, `Warm`, `Evening`), swap metal finish tint live, and **Save Snapshot** as PNG.
- **Complete Dummy Payment Checkout (`js/app.js`)**:
  - Persistent Shopping Bag & Wishlist (`localStorage`), quantity controls, and coupon codes (`FESTIVE10`, `AURELIA15`, `FIRST500`).
  - 3-step checkout flow: Shipping (with one-click demo auto-fill) → Payment (**Card with live virtual card preview**, **UPI / QR**, **Net Banking**, **Cash on Delivery**) → Order Confirmation with printable receipt and Order History.
- **Unique Atelier Tools (`js/extras.js`)**:
  - **Live Gold & Bullion Rate Ticker** + transparent per-gram price breakup (metal weight, stone value, making charges, 3% GST, No-Cost EMI).
  - **Mix & Match Look Stacker**: Build a 5-piece set and unlock an 8% bundle privilege when styling 3+ items.
  - **Live Engraving Studio**: Preview calligraphy fonts and metal finishes on a band and add the engraved item directly to the bag.
  - **On-Screen Ring Sizer**: Credit-card calibrated slider converting Indian/US sizes and millimeter diameter.
  - **Style & Gift Finder Quiz** + **Side-by-Side Comparison Drawer** (up to 3 items).

## Running Locally
- **Double-click** `index.html` in any modern browser (uses classic scripts, so it works directly over `file://`).
- Or serve via HTTP (recommended for Live Camera Try-On):
  ```bash
  python -m http.server 8000
  ```
  Then open `http://localhost:8000`.
