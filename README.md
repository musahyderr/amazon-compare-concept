# Compare, done right: a comparison concept for Amazon India laptop search

> **Unofficial concept.** A portfolio prototype, not affiliated with or endorsed by Amazon. All products, prices, sellers, offers and reviews are **sample data**. The look imitates the store only so the idea can be judged in context; there is no Amazon logo, and the page carries a "CONCEPT" tag.

![Compare page with "your price" turned on](docs/screenshots/01-compare-your-price.png)

## The problem

On a typical laptop search page, two laptops at ₹37,720 and ₹43,270 look almost the same. In fact the dearer one has double the storage, faster memory, Windows Pro and Office. The cheaper one, sold as a "2026" model, runs a **2019 processor**, and its 4.3★ comes from just **3 reviews**. The only way to find that out is to open each listing and read long titles.

Research behind this concept ([full report](reports/Shopper%20problems%20and%20buildable%20features.md)) found that shoppers' biggest problems are:

- **Not trusting the price:** bank offers, exchange, and "no-cost" EMI that still charges GST.
- **The wrong or unauthorised-seller product, and warranty refused:** about 75,000 wrong-product complaints to India's National Consumer Helpline in 2025.
- **Returns refused.**

## What the concept does

| | |
|---|---|
| **One clear pick** | "Our pick for most people", with 3 reasons, and why the others lost. It weighs trusted ratings, so a 2.8★, often-returned laptop can't win on spec count. |
| **Key differences first** | 6 rows that actually differ, the better value highlighted; all specs one click away. Missing features show "—", not "No". |
| **Your real price** | Pick your card, exchange and EMI. Every price becomes *your* price, with the breakdown. The winner can flip: the cheapest list price is the dearest for this buyer. |
| **Seller & warranty check** | Brand-authorised seller? Warranty from brand or seller? Replacement only, refund, or not returnable? Renewed? Problems show as amber flags. |
| **AI assistant** | Answers from the page's own data only, and lights up the table rows it used. Says "not listed" instead of guessing. |
| **Review analysis** | Flags thin or suspicious ratings (3 reviews on one day, mostly unverified) and recurring complaints (e.g. "dim screen"). |
| **Edge cases** | Fridge vs laptop is refused; laptop vs tablet compares shared rows; versions of one model show only differences; max 3 items; price drops since you added; sponsored items labelled. |
| **These go together** | A PS5 and a controller aren't alternatives: you see compatibility, the total price, and "Compare controllers" instead of a spec table. |

| Search with "Add to Compare" | Seller & warranty on the product page | Accessories |
|---|---|---|
| ![Search](docs/screenshots/02-search.png) | ![Seller check](docs/screenshots/03-seller-check.png) | ![These go together](docs/screenshots/04-goes-together.png) |

**Why it's better than other compare tools:** see [docs/why-this-is-better.md](docs/why-this-is-better.md). It walks through six real shopper traps, what each tool catches, live links that prove each one, and what is still unproven.

## Run it

Needs Python 3 (no installs, no build step).

```
python serve.py
```

Then open <http://localhost:5180/> and choose **Final version**. Good starting links:

- Laptops: <http://localhost:5180/v2/compare.html?ids=acer-a3,hp-15,len-slim3>
- The same, with your price turned on: <http://localhost:5180/v2/compare.html?ids=acer-a3,hp-15,len-slim3&pay=hdfc,working,nc6>
- PS5 + controller: <http://localhost:5180/v2/compare.html?ids=ps5-disc,xbox-x,dualsense>

**Pictures:** every product has its own detailed drawing (v2/js/art.js), no photos needed. **Photos (optional):** drop product photos into `v2/img/` named after the product id (for example `ps5-disc.jpg`) and reload. They replace the drawings everywhere. The folder is kept out of git because the photos belong to the brands. The list of names is in `v2/img/README.md`. Every product also links to a real Amazon.in search for that model.

Tests (Node 18+):

```
node --test tests/score.test.js tests/ai.test.js tests/offers.test.js tests/art.test.js
```

## How it's built

Plain HTML, CSS and JavaScript. The logic modules run in both the browser and Node, so the tests cover the real code.

| File | What it does |
|---|---|
| `v2/js/catalog.js` | Sample products, sellers, offers, reviews |
| `v2/js/rows.js` | Every comparison row: how to read it, which value is better, plain-language tips |
| `v2/js/offers.js` | Real-price maths: coupon → exchange → card offer → GST on EMI interest → cashback |
| `js/score.js` | Trusted rating (Bayesian), fit scores, warnings |
| `v2/js/ai.js` | Rule-based assistant and review analysis. In production this would be the store's own AI assistant, grounded on the same data |
| `v2/js/compare.js` | The compare page |

The earlier prototypes (spec duel, fit score, value map, combined) are kept at the root for the design story. The thinking is in [docs/design-v2.md](docs/design-v2.md), and the mistakes and fixes are in [docs/LESSONS.md](docs/LESSONS.md).

## Limits

- **Sample data:** all of it. Real numbers would need live store data such as return rates, seller authorisation lists and live bank offers.
- **Research gaps:** the research could not read Reddit, and several figures are self-reported by surveys or companies.
- **Recent store changes:** the store's own assistant reportedly added side-by-side comparisons in late 2026, so this concept focuses on what it does not show: real price, seller and warranty risk, and honest listings.

## Built with Claude Code

This concept is built by one developer working with [Claude Code](https://claude.com/claude-code), Anthropic's coding agent, for planning, code, tests and docs. Commits made together with Claude credit it as a co-author.
