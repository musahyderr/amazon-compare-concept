# Why this compare is better (and what is still unproven)

**The claim, kept honest:** other compare tools answer *"how do these specs differ?"*. This one answers *"which one should I buy, what will I really pay, and what could go wrong?"* It catches six traps that shoppers in India actually fall into. No tool we found catches more than two.

The tools below are judged on their **public descriptions**. We did not test them hands-on: amazon.in could not be opened from our tools. So "Not described" means we found no sign of that feature, not that it definitely doesn't exist. Check each one yourself before presenting.

## The six-trap test

| Shopper trap (evidence) | Plain spec tables (Flipkart compare, Smartprix, 91mobiles) | Amazon India today (price history, Alexa for Shopping compare, "frequently returned" badge) | This concept |
|---|---|---|---|
| **1. Old chip sold as new**: a "2026" laptop with a 2019 processor | Shows the chip name; the shopper must know it's old | Not described | Shows **Processor released: 2019** as a key difference and an amber flag |
| **2. Thin or suspicious ratings**: 4.3★ from 3 reviews, all on one day. Fakespot, the main free review checker, shut in July 2025 | Shows the star average | AI review highlights summarise reviews; no trust score described | **Trusted rating** adjusts for how few ratings there are; the review analysis flags same-day and unverified reviews |
| **3. Wrong seller, warranty refused**: the top problem on Indian forums. Dell and Lenovo say Amazon isn't an authorised reseller | Not shown | Not described | **Brand-authorised seller** row; "warranty may be refused" note; amber flag; never the pick while a clean option exists |
| **4. The price isn't the price**: bank offers, exchange, and "no-cost" EMI that still charges 18% GST | List price; 91mobiles adds prices from other shops | Price history (past prices); no per-shopper total described | **Your price**: coupon → exchange → card offer → GST on EMI, per product. The winner can flip (Acer: cheapest list price, dearest real price) |
| **5. Too many rows to read**: Baymard found users give up on long compare tables | Full tables; Best Buy highlights differences | Side-by-side summary (AI) | **One pick with reasons**, then 6 key differences, then everything else on demand |
| **6. Wrong kind of comparison**: PS5 vs its own controller, laptop vs fridge | Puts them in one table | Not described | Spots accessories and shows **"These go together"**: compatibility and total price. Laptop vs fridge is refused |

**Bonus: AI you can check.** Shopping chatbots are often confidently wrong: Marketplace Pulse found Rufus returning non-cheapest items for "cheapest". This assistant answers only from the table, lights up the rows it used, and says "not listed" instead of guessing.

## Show it live (each link proves one row)

Run `python serve.py`, then:

| Trap | Link | What to point at |
|---|---|---|
| 1, 2, 5 | `/v2/compare.html?ids=acer-a3,hp-15,len-slim3` | The pick and its reasons, "Processor released 2019", "Only 3 ratings" |
| 4 | `/v2/compare.html?ids=acer-a3,hp-15,len-slim3&pay=hdfc,working,nc6` | Acer goes from cheapest (₹37,720) to dearest (₹39,820); the breakdown under "Your price" |
| 3 | `/v2/compare.html?ids=acer-a3,hp-victus` and `/v2/product.html?id=dell-3530` | "No safe pick · check first"; the seller warning in the buy box |
| 6 | `/v2/compare.html?ids=ps5-disc,xbox-x,dualsense` | "Works with it" / "Not compatible", total ₹60,480 |
| AI | Any compare page → Ask AI → "is the seller authorised?" | The rows it cites light up |

## What is *not* proven yet

- **That shoppers choose better with it.** That is the real proof, and it needs a small test with real people.
- **That the competitors lack these features today.** That's from public descriptions; check amazon.in and flipkart.com yourself.
- **The real data:** return rates, seller authorisation lists and live bank offers are sample data here. A store has the real data; this concept shows what to do with it.

### A test that would prove it (about an hour)

1. Find 5 people who have bought a laptop online.
2. Give each the same task twice, once on a plain spec table and once on this page: *"You have about ₹45,000 and an HDFC card. Pick one of these three."* Change the order between people.
3. Write down:
   - Did they avoid the trap laptop (old processor, unauthorised seller)?
   - Did they know the price they'd really pay?
   - How long did they take?
   - How sure were they, from 1 to 5?

If most people avoid the trap and know their real price only with this page, that one slide is stronger proof than any feature list.

## Sources

- Fakespot shutdown: [TechCrunch, 22 May 2025](https://techcrunch.com/2025/05/22/mozilla-is-shutting-down-read-it-later-app-pocket) (the article covers Pocket and Fakespot)
- Amazon India price history: [Business Today, Nov 2025](https://www.businesstoday.in/technology/news/story/amazon-india-rolls-out-in-app-price-history-feature-502256-2025-11-14)
- Alexa for Shopping in India: [About Amazon India](https://www.aboutamazon.in/news/retail/alexa-for-shopping-amazon-india), [FoneArena](https://fonearena.com/blog/496950/amazon-alexa-shopping-india.html)
- Rufus answering wrongly: [Marketplace Pulse](https://www.marketplacepulse.com/articles/amazons-shopping-ai-is-confidently-wrong)
- Compare-table usability: [Baymard](https://baymard.com/blog/user-friendly-comparison-tools)
- EMI cost add-on (the only tool found): [pFinTools](https://chromewebstore.google.com/detail/pfintoolscom-credit-card/jnapejkpdpoacdgankigcbaekfgpkfcb)
- Complaint numbers, seller and warranty evidence: see [the research report](../reports/Shopper%20problems%20and%20buildable%20features.md)
