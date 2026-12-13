# Compare for Amazon India: design v2 (spec duel + AI)

Concept by an independent designer. A local presentation prototype, not affiliated with Amazon.
Sample data; processor and graphics scores are approximate.

## 1. The problem (proof)

**Evidence from the live laptop search page (13 Dec 2026):**

| | Acer Aspire 3 (2026) | HP 15 (2026) |
|---|---|---|
| Price | ₹37,720 | ₹43,270 |
| Rating | 4.3★ from **3** reviews | 2.8★ from 15 reviews |
| Processor | Ryzen 3 3200U (**2019**) | Ryzen 3 7335U (2023) |
| Storage / RAM | 256 GB / 8 GB DDR4 | 512 GB / 8 GB DDR5 |
| Extras | none | Win 11 Pro, Office 2024, fingerprint |

- **These differences are hidden.** Each one sits inside a seller-written title of 150+ characters.
  You can only find them by opening both pages and reading word by word.
- **The "2026" label misleads.** It hides a 2019 processor.
- **The 4.3★ misleads.** It outranks a 2.8★ that has five times the evidence behind it.
- **There's no way to compare from search.** Amazon's product pages have a fixed "Compare with similar items" table,
  but Amazon picks the items, and you can't start it from search.

**Competitors already do this.** Flipkart, Croma and Best Buy all offer "Add to compare" from their listings.

**What it costs Amazon today:** shoppers open many tabs, leave for YouTube or other stores to compare,
or buy the wrong laptop and return it.

## 2. Goals, non-goals, anti-goals

**Goals:**
- Let a shopper pick 2–3 products from search or a product page and see what actually differs, in plain language.
- Let them ask questions, see what owners experience, and see how each laptop would get through their day.

**Non-goals (for now):**
- Categories other than laptops. Fridges exist only to show the cross-category rules.
- Live data.
- Seller-by-seller offers.

**Anti-goals (this fails even if it works if...):**
- **The AI states anything not backed by the page.** It must cite rows, say "not listed", and label estimates.
- **Sponsored products score better.** Sponsorship is labelled and never affects scores.
- **It's slower than opening two tabs.** Compare must be 1 click from search.

## 3. Shopper flow

1. **Search:** each result card has a **Compare** checkbox. One sponsored card is labelled.
2. **Product page:** a **+ Add to compare** button, plus a strip of similar laptops to add.
3. **Compare tray:** sticks to the bottom of the screen and follows you around.
   - It holds up to 3 items (see "Why 3") and shows price drops since you added each one.
   - It keeps one list per product type.
4. **Compare page** (a full page, not a popup):
   - **At a glance:** the 3 biggest differences plus what the extra ₹ buys.
   - **Pinned header:** product photos and prices stay visible while scrolling.
   - **Each column:** Add to cart, Replace with a similar item, Remove.
   - **"Only differences":** on by default.
   - **Plain-language explanations:** hover any spec to see what it means.
   - **Trust row:** a rating adjusted for review count, a confidence label, a frequently-returned flag,
     a warning when the processor is older than the model year, and a sponsored label.
   - **Copy link** to share the comparison.

### Why 3 items at most
- **Shoppers compare finalists, not catalogues.** By the time someone compares, they are down to 2 or 3; a 4th column mostly adds reading.
- **It fits the screen.** On a laptop, three columns keep values readable without shrinking text. On a phone, two show and the third is one swipe away.
- **Prior art is split.** Apple's own model comparison shows 3 at a time; some retailers allow 4. This should be A/B tested (3 vs 4) before launch.
- **The AI needs it.** Answers and "head to head" stay short when there are at most 3 things to weigh.

## 4. AI: three parts, all grounded only in the page's specs and reviews

In production this would run on **Rufus**, Amazon's existing shopping assistant. In the prototype
the AI is a local rule-based engine, so the demo never fails and needs no paid AI key. It
computes its answers from the data; nothing is pre-written per question.

- **A. Ask about these products:** a chat drawer.
  - It understands budget ("under 45k"), use (coding, gaming, travel…) and single specs (battery, weight…).
  - Every answer **highlights the table rows it used**.
  - Ask about a feature the seller didn't list (e.g. Thunderbolt) and it says "not listed; I won't guess".
- **B. Review detective:** compares what owners say, topic by topic (battery, screen, heat…).
  - It shows mention counts and real quotes.
  - It flags suspicious patterns: few reviews, all on the same day, a low share of verified purchases.
  - It also flags where owners disagree with the specs.
- **C. Your day on it (removed from the page, 14 Dec 2026; the simulator code and tests are kept):** type a routine ("college 9–4, 2h coding, Netflix at night").
  - The AI parses it into activities.
  - It simulates each laptop through the day: battery drain hour by hour, where it would lag, and how much your bag weighs with the charger.
  - Everything is labelled as an estimate.

## 5. Edge cases

| Case | Behaviour |
|---|---|
| A fridge added while laptops are in the tray | Prompt: "Start a fridge comparison? Your laptop list is saved." Each product type keeps its own tray. |
| Asking the AI "laptop vs fridge" | Explains they can't be compared on specs; compares shared things only (price, rating, warranty, returns). |
| Laptop + tablet (close types) | Allowed. Shared rows are compared; others show "Doesn't apply". |
| Two versions of one laptop | Banner "Versions of the same laptop"; only the differing rows are shown. |
| A spec the seller left out | "Not listed by seller". The AI never fills it in silently. |
| Only 1 item | Suggests 3 similar items to add. |
| A 4th item | Asks which one to replace (3 at most). |
| The price changed since adding | The tray shows "▼ ₹1,200 since added". |
| A sponsored item | Labelled; never ranked higher because of it. |
| A compare link with unknown or removed items | Those items are skipped, with a note. |
| A phone screen | Two columns visible; swipe sideways; spec names stay pinned. |
| A feature a product lacks | A dash (—), not "No". The AI says "only X has it". |
| PS5 + controller (accessory next to its device) | Not compared spec by spec. A "These go together" page: works with it / not compatible, controllers already in the box, the total price, "Add both to cart", and links to compare controllers or consoles like for like. The AI says "a controller is an accessory, not an alternative". |

## 5b. Page layout (after the shopper walkthrough)

Top to bottom: title → **verdict** ("Our pick for most people", or "No clear winner" when the best score is weak) with 3 reasons, why the others weren't picked, Add to cart and Ask AI → tabs → a **compact pinned header** (image, short name, stars, price, badges such as Our pick / Best value / Fastest / Most trusted, red flags in amber) → **Key differences** (6 rows) → **All specs** (closed by default) → **What owners say** (the 3 topics that differ most).

Why: counting spec wins ("HP is better on 7 of 10") pointed shoppers at a 2.8★, often-returned laptop. The pick now uses an everyday score in which the trusted rating carries 35%. Rows nobody uses (discount, customer rating, cores, performance score) are hidden from the table; the AI can still use them. Delivery date and stock were added because they decide many purchases.

## 6. Build (prototype)

- Plain HTML/CSS/JS in `v2/`, styled to match Amazon India's look for the presentation, with a "Concept" tag.
  Pages: `index.html` (search), `product.html`, `compare.html`.
- It reuses `js/data.js` and `js/score.js` from v1.
- The AI engine lives in `v2/js/ai.js`, with pure functions tested in Node.

## 5c. Your real price, and seller & warranty (from the shopper research)

Why: the research ranked price distrust (bank offers, no-cost EMI that still charges GST, exchange) as the most frequent complaint, and wrong/unauthorised-seller items with refused warranty as the most severe (see `reports/Shopper problems and buildable features.md`).

- **Your price bar** (compare page under the verdict, product page buy box): pick a card, an exchange and an EMI plan. Every price on the page becomes *your* price, with the breakdown (coupon, exchange, card offer worked out after them, GST on EMI interest, cashback last) and a plain reason when an offer doesn't apply. The verdict and "Best value" use your price, so the winner can flip (Acer is cheapest on list price but dearest for an HDFC + exchange + no-cost EMI buyer). Choice is saved between visits. All offers are sample data and labelled so. Logic: `v2/js/offers.js`.
- **Seller & warranty**: rows for Sold by, Brand-authorised seller, Warranty (by brand or seller, "may be refused" when the seller isn't authorised), Returns (replacement only / refund / not returnable) and Condition. "Seller not brand-authorised", "Renewed" and "Not returnable" are red flags in the pinned header, shown first. The product page has the same box with plain warnings. Seller names are made up.
- The AI answers "cheapest with my card?", "what about EMI?", "is the seller authorised?", "warranty?" from these rows; with no payment choice it asks you to pick one first.
