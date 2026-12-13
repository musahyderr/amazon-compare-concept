# Existing comparison and vetting tools for electronics: feature inventory and gaps

Research date: 2026-12-13. About 20 tool calls. Search snippets were mostly secondary and I could not read retailer compare pages directly (amazon.in was off limits). The retailer-feature section is the thinnest.

## Retailer compare features (Flipkart, Croma, Reliance Digital, Best Buy, Newegg, Walmart, Apple, Samsung)

### Takeaway
Retailer compare pages are mostly plain side-by-side spec tables. The best-documented UX guidance (Baymard) says the winning pattern is "show only differences", grouped specs and sticky headers. I found no retailer compare page that adds total cost (offers, EMI, exchange), own-device upgrade logic, or review trust signals. I could not verify Croma, Reliance Digital, Walmart or Samsung at all.

### Cited Findings
- Flipkart's Android app has a Compare option. Products are added to a list and shown side by side with features, prices and specs. This is a 2025 how-to guide, not Flipkart documentation. — [NewsBytes](https://www.newsbytesapp.com/news/science/how-to-use-compare-products-feature-on-flipkart-app/story)
- Best Buy's compare has a "Show Differences" button that highlights rows that differ. Baymard says highlighting is weaker than hiding common specs. Their Best Buy screenshot is from Dec 2017, so the current UI may differ. — [Baymard Best Buy](https://baymard.com/ecommerce-design-examples/39-comparison-tool/3278-best-buy)
- Newegg: the review notes hover-highlighting and an accessible "selected items" table. I found no confirmation of a differences-only toggle. — [Baymard Newegg](https://baymard.com/ecommerce-design-examples/39-comparison-tool/3294-newegg)
- Baymard's recommendations: "Only show differences" toggle, group specs by category, sticky column headings, row striping. Documented failures are cluttered tables, inconsistent alphabetical spec lists, and lost product context when scrolling. Users may abandon the tool and leave. — [Baymard](https://baymard.com/blog/user-friendly-comparison-tools)
- Apple's iPhone compare lets you pick up to 3 models from dropdowns in parallel columns. A newer version leans on a "reasons to upgrade" view versus older models (iPhone 11 onward) instead of a raw spec sheet. — [TechRadar](https://techradar.com/phones/iphone/i-tried-apples-new-iphone-comparison-tool-but-it-didnt-convince-me-to-upgrade); the search summary was also based on [Mac Observer](https://macobserver.com/?p=101805)
- Third-party Indian comparison sites share one pattern: side-by-side spec tables, shortlisting filters, cross-retailer price comparison. Smartprix has an "AI-based" tool for up to 4 laptops. 91mobiles lists specs plus prices across retailers. Cashify frames laptop comparisons by use case (gaming, office, classes). MyNextPhone allows up to 4 phones. — [Smartprix](https://smartprix.com/laptops/compare.php), [91mobiles](https://91Mobiles.com/compare-laptops-india.html), [Cashify](https://www.cashify.in/compare-laptops), [MyNextPhone](https://www.mynextphone.in/compare)
- 91mobiles pages call out which phone wins on specific metrics (e.g. Geekbench multi-core) and contrast panel types. Some third-party data looks stale. — [91mobiles example](https://www.91mobiles.com/compare/Xiaomi/Mi+10i/vs/OnePlus/8T.html)

### Inferences
- Opportunity: a differences-first, grouped, sticky-header table is a proven best practice and cheap to build. Few Indian retailer tools are documented doing all of it, but this is unverified for the live sites.
- Third-party Indian tools compare specs and prices but not the offers-adjusted price or trust of listing data.

### Gaps
- No usable source on Croma, Reliance Digital, Walmart or Samsung compare pages. Needs manual inspection in a browser.
- Notebookcheck features (benchmark databases, measured battery/display tests) were not retrieved.
- No Flipkart-official description of how its compare highlights differences.

## Third-party tools in India (price trackers, review checkers, extensions)

### Takeaway
Price-history tools (Keepa, BuyHatke, PriceHistory-style extensions) exist mainly to expose inflated MRPs before sales. Review checkers are largely gone: Fakespot shut July 2025 and ReviewMeta appears dead. That leaves a trust gap in review vetting.

### Cited Findings
- Keepa supports Amazon India among its locales. It tracks Amazon only. — [Keepa app listing](https://apps.apple.com/app/id1518541385), [Gizmodo](https://gizmodo.com/amazon-prime-day-fake-misleading-deals-sales-prices-1849165696)
- BuyHatke is an India-built tracker and shopping assistant covering Flipkart, Myntra, Ajio and others. Indian press recommends it to spot hiked pre-sale prices. — [Free Press Journal](https://www.freepressjournal.in/amp/tech/flipkart-big-billion-days-amazon-great-indian-festival-ai-tools-for-finding-real-online-deals-in-india)
- Other India price-history extensions exist (e.g. DragonDev's "Price Tracker - Amazon India" on Firefox, PriceHistory Online). Accuracy claims are marketing copy; I found no independent accuracy test. — [Mozilla add-on](https://addons.mozilla.org/addon/aip-amazon-price-tracker/), [AlternativeTo](https://alternativeto.net/software/aipricehistory)
- Fakespot: Mozilla announced shutdown on 22 May 2025. The Firefox Review Checker ended 10 June 2025 and Fakespot ended 1 July 2025 (a LinkedIn page says 8 July; treat July 1 as the official date). Mozilla said it did not fit a sustainable model. — [TechCrunch](https://techcrunch.com/2025/05/22/mozilla-is-shutting-down-read-it-later-app-pocket), [Mozilla support](https://support.mozilla.org/en-US/kb/forum-response-fakespot-decommission)
- ReviewMeta: a third-party directory says it is no longer operating, and Firefox add-on reviews describe the extension as broken. One reviewer wrote "we really need this working as fakespot is gone". No official ReviewMeta statement found. — [Novadata](https://novadata.io/resources/best-amazon-seller-tools/reviewmeta), [Firefox reviews](https://addons.mozilla.org/en-CA/firefox/addon/reviewmeta-com-review-helper/reviews)
- Fakespot drew user criticism over data collection. — [Mozilla Fakespot reviews](https://addons.mozilla.org/en-US/firefox/addon/fakespot-fake-reviews-amazon/reviews/2013354/)
- pFinTools is a browser extension for amazon.in and flipkart.com that works out credit-card EMI / No Cost EMI costs and best upfront price. — [Chrome Web Store](https://chromewebstore.google.com/detail/pfintoolscom-credit-card/jnapejkpdpoacdgankigcbaekfgpkfcb)
- Amazon says it blocked more than 200 million suspected fake reviews worldwide in 2022 (company claim). — [Amazon India](https://www.aboutamazon.in/news/retail/detecting-fake-reviews-with-advanced-ai)
- Typical manual fake-review advice (check dates, reviewer history, templated wording) is what shoppers are told to do instead. — [Lokmat Times](https://www.lokmattimes.com/photos/technology/how-to-check-identify-fake-reviews-amazon-flipkart-see-some-tips-to-check-fake-review/amp)

### Inferences
- Fakespot's removal leaves no widely known free review-quality grader for India. A native review-trust signal would fill a real hole, but note ReviewMeta/Fakespot were also criticised for opacity and privacy, so method transparency matters.
- Compatibility checking à la PCPartPicker (below) has no India-electronics equivalent I found beyond PC building.

### Gaps
- Did not retrieve Smartprix, 91mobiles, Notebookcheck editorial features beyond compare pages.
- No Chrome Web Store review text for BuyHatke/Keepa was retrieved, so no user complaints about them.

## AI shopping assistants (Rufus / Alexa for Shopping, Flippi, ChatGPT, Perplexity, Google)

### Takeaway
Amazon India already has an AI assistant with comparisons, 30/60/365-day price history, deal alerts and price-triggered scheduled purchases, so those are not gaps. The consistent complaint about AI assistants is confident but wrong specs/prices, and ad influence.

### Cited Findings
- Rufus launched in India in Aug 2024 (beta, then all users), answering from listings, reviews and Q&A, including product comparisons. — [Amazon India](https://www.aboutamazon.in/news/retail/rufus-ai-shopping-assistant-launch-in-india), [Business Standard](https://business-standard.com/technology/tech-news/amazon-s-rufus-now-available-in-india-know-all-about-ai-shopping-assistant-124082700420_1.html)
- Amazon India added in-app price history in Nov 2025: graph under the price, 30 or 90 day view, excludes shipping, app only at the time. — [Business Today](https://www.businesstoday.in/technology/news/story/amazon-india-rolls-out-in-app-price-history-feature-502256-2025-11-14)
- A later report says the window grew to a full year and that more than 50 million customers used the feature (US-focused article; India parity unclear). — [Cord Cutters News](https://cordcuttersnews.com/?p=245283)
- Nov 2026: Amazon rolled out "Alexa for Shopping" in India, which "combines the product expertise of Rufus" with Alexa+. Features: AI overviews on search and product pages, personalised guides for TVs/laptops, side-by-side comparisons of features/prices/review highlights, price history over 30/60/365 days, deal alerts, scheduled purchases when a price falls under a set amount. — [FoneArena](https://fonearena.com/blog/496950/amazon-alexa-shopping-india.html)
- A search summary says the assistant was renamed from Rufus to Alexa for Shopping in the US on 13 May 2026, and that users set more than 4 million Deal Alerts in Great Indian Festival 2026. I could not open the primary page; treat as secondary. — [Amazon India Rufus tag page](https://www.aboutamazon.in/md/news/tag/rufus)
- Rufus accuracy: Marketplace Pulse (Nov 2024) found it returned non-cheapest items for "cheapest", non-TVs for gaming-TV queries, and random winter-glove lists. — [Marketplace Pulse](https://www.marketplacepulse.com/articles/amazons-shopping-ai-is-confidently-wrong)
- Rufus ads: Amazon told advertisers their ads may appear in Rufus placements, and TechRadar reported the assistant highlights advertised products in answers. — [TechRadar](https://techradar.com/computing/artificial-intelligence/amazons-ai-personal-shopper-is-sharing-ads-with-its-advice)
- TechCrunch's launch-era test: "isn't bad but it isn't great either". — [TechCrunch](https://techcrunch.com/2024/03/05/amazons-new-rufus-chatbot-isnt-bad-but-it-isnt-great-either)
- General chatbots: a Product.ai study (220 shopping questions across ChatGPT, Claude, Gemini, Perplexity) reportedly found 86% of responses had conflicting/incorrect info and 97% for direct product comparisons. Median price error $300. Perplexity disputed it; study date unclear. — [Tech.co](https://tech.co/news/ai-shopping-assistants-not-ready-holidays)
- ChatGPT Shopping Research does multi-minute research with follow-up questions; Perplexity pairs with PayPal checkout; Google AI Mode shows listings with the answer. Tests found picks above budget. — [Tom's Guide](https://www.tomsguide.com/uk/ai/ai-chatbots-can-do-your-black-friday-shopping-in-minutes-and-chatgpt-perplexity-copilot-and-gemini-all-have-them), [TechRadar](https://www.techradar.com/ai-platforms-assistants/chatgpt-vs-gemini-vs-perplexity-which-ai-is-your-smartest-black-friday-shopper)
- Flipkart's assistant Flippi launched Oct 2023 (ChatGPT-based), English first, with a standalone revamp reported. — [Inc42](https://inc42.com/buzz/flipkart-launches-chatgpt-powered-shopping-assistant-flippi)

### Inferences
- A comparison page that shows source-linked, deterministic spec values (not generated prose) addresses the main documented AI complaint.
- A visible "sponsored vs organic" label and ranking explanation would address the ad-bias distrust.

### Gaps
- No India-specific user complaint data (Reddit/Play Store) on Rufus or Alexa for Shopping; searches returned none. Whether it accurately handles Indian model-variant naming is unknown.
- Primary Amazon page for the Rufus rename not read.

## Accessory/compatibility, total-cost, and "what you already own" features

### Takeaway
Compatibility checking is proven (PCPartPicker; an Amazon PC-parts checker existed in 2018) but is niche. Total-cost logic is important in India and handled only by an add-on (pFinTools) and manual reading of bank T&Cs. I found no mainstream tool that compares by your existing device.

### Cited Findings
- PCPartPicker runs compatibility checks continuously as parts are added (socket, memory type, case clearance, PSU wattage estimate); described as a screening aid, not a guarantee. Details are from third-party docs. — [Mintlify docs](https://www.mintlify.com/modernharp/PCPartsPicker/features/compatibility-checking)
- NZXT embedded a PCPartPicker-powered compatibility checker on its product pages. — [Techgage](https://techgage.com/news/nzxt-enlists-the-help-of-pcpartpicker-to-offer-compatibility-checker-on-its-product-pages/)
- Amazon launched a PC-parts compatibility checker ("Make sure your new parts fit your rig") in Nov 2018; region and current status unknown. — [PC Gamer](https://www.pcgamer.com/amazon-now-has-a-compatibility-checker-for-pc-parts)
- Best Buy handles compatibility via filters, model-number search and listing text; I could not confirm a dedicated "compatible" filter. — [Best Buy](https://bestbuy.com/site/shop/air-filter-accessories)
- Bank offers interact with exchange: in bank T&Cs the discount applies to the value paid after exchange and other discounts, and minimum-cart thresholds apply. So the effective price depends on card, EMI type and exchange. — [ICICI/Amazon offer](https://icicibank.com/offers/amazon-emi-offer.page), [Flipkart HDFC T&C](https://www.flipkart.com/pages/hdfc-emi-offer-tnc)
- Apple's upgrade-oriented compare (vs older iPhones) is the closest "what you already own" feature I found, limited to one brand. — [TechRadar](https://techradar.com/phones/iphone/i-tried-apples-new-iphone-comparison-tool-but-it-didnt-convince-me-to-upgrade)

### Inferences
- A cross-brand "compare against my current device" view and an effective-price line (list minus best eligible bank offer minus exchange, EMI interest shown) look absent from the tools I found, though I cannot prove absence. Bank-offer eligibility changes constantly, so it needs a data source.

### Gaps
- No evidence on Croma/Reliance Digital bundle or "works with" features.
- Whether Amazon India itself shows an offers-adjusted effective price in compare: not checked (amazon.in off limits).

## Features users explicitly request

### Takeaway
Explicit user requests are weakly documented in what I could retrieve. The strongest signals are: real price history/fake discounts, working review-quality checks, accurate AI answers, and uncluttered compare tables.

### Cited Findings
- Shoppers on Reddit caught a seller inflating a price before Black Friday using a tracker; commenters cited EU rules showing the lowest 30-day price. — [AOL/Reddit story](https://www.aol.com/articles/sales-scam-redditor-catches-amazon-192037156.html)
- After Fakespot closed, a reviewer on ReviewMeta's add-on wrote "we really need this working as fakespot is gone". — [Firefox reviews](https://addons.mozilla.org/en-CA/firefox/addon/reviewmeta-com-review-helper/reviews)
- Baymard testing: users find long compare tables overwhelming and abandon them. — [Baymard](https://baymard.com/blog/user-friendly-comparison-tools)
- Amazon itself responded to price-trust demand by adding price history (2024 US, Nov 2025 India), which suggests the demand was real. — [Business Today](https://www.businesstoday.in/technology/news/story/amazon-india-rolls-out-in-app-price-history-feature-502256-2025-11-14)

### Inferences
- Already addressed on Amazon India: price history and deal alerts, AI comparison summaries. Not clearly addressed in anything I found: differences-only grouped compare, review-trust scoring, effective price after offers/exchange, own-device upgrade comparison, source-cited specs, visible ad labelling.

### Gaps
- No Reddit threads from r/india, r/IndianGaming, r/indiasocial or similar were retrieved; the search tool did not return them. No Chrome Web Store review text for Keepa/BuyHatke. The "requested features" list is therefore inferred more than quoted. Recommend a follow-up manual pass on these.
