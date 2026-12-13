# Laptop compare concept: design

## Why
On a big store's laptop search page you can't compare two results without opening each one
and reading long seller titles. Example from the live page (Dec 2026): an Acer at ₹37,720
looks cheaper than an HP at ₹43,270, but the HP has twice the storage, DDR5, Windows Pro,
Office and fingerprint unlock. The Acer's "2026" model runs a 2019 processor, and its 4.3★
rests on only 3 reviews. This prototype is a portfolio case study showing a fix.

## Goals
- Three distinct ways to compare, each answering a different shopper question:
  1. **Spec duel**: "What exactly is different?" A clean side-by-side table with only-differences,
     a winner for each row, a price-gap summary and review confidence.
  2. **Fit score**: "Which is right for me?" Pick a use and a budget to get a score, a reason and warnings.
  3. **Value map**: "Which are worth it at all?" A price vs power chart of every result,
     with the fair-price line, and dot size showing review count.
- A fourth page that combines all three into one journey: map → fit → duel.

## Non-goals / anti-goals
- No live store data, scraping or browser extension (against store terms; fragile).
- No store logo or name presented as theirs. Neutral brand, labelled "concept", sample data.

## Approach (chosen)
Plain HTML/CSS/JS, no build step, served on localhost. One shared data file and one shared
script; each page turns on one view (`duel`, `fit`, `map`, `all`).

## Data
Sample listings: 12 laptops, with the two real ones from the screenshot. Processor and graphics scores are
approximate relative scores (0–100) for illustration only.
Rating confidence uses a Bayesian average: (20 × 3.9 + rating × n) / (20 + n).
