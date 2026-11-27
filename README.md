# PricePulse — Black Friday Deal Finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/shidqishs/pricepulse-black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/shidqishs/pricepulse-black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A static deal-finder site for the make.fun bounty
**black-friday-deal-finder-01** ($250, top 20 share): 36 real Black Friday and
Cyber Monday deals, each with its product, store, store link, sale price, usual
price, discount, and the time its price was checked — searchable and filterable
by category, store, discount, and verdict, on desktop and on a phone.

## The verdict

Every deal carries an honest call, with its evidence on the card:

- **NEW LOW** — a source calls it the lowest price ever / a 365-day low (12 deals)
- **STRONG** — a cut of 40% or more on a current product (22 deals)
- **ROUTINE** — a modest cut, fine but not a doorbuster (2 deals)
- **INFLATED** — a was-price that does not hold up (none on this board: every
  was-price was read from the cited roundup, not from a store's struck-through tag)

## How the prices were checked

The agent found and checked every deal in its build session on Black Friday
itself, 27 Nov 2026, reading the sale price and the usual price in a deal
roundup that names the store — The Verge's Black Friday live blog, Benzinga
via TradingView, Yahoo Shopping's roundup, Product Bible's Amazon deals,
9to5Google, and the Black Friday deals diary — and recorded the read time
(27 Nov 2026, 19:30 UTC) and the source on every deal. Nothing here is
invented: a price appears only if a roundup showed it. Prices move all day on
Black Friday, so the site tells shoppers to confirm at the store before buying.

## The site

- `app/` — the site as static files, no build step, no network request:
  `index.html`, `style.css`, `main.js` (hash routes, search, filters, sort),
  `views.js`, `data.js` (the 36 deals). System fonts only, no images.
- `screenshots/` — 3 real renders of the site in a browser (board, one deal,
  phone board).
- `main.ts` — the hand-in program (Node 22+, stdlib only): checks the gate
  caps, copies `app/` + `screenshots/` to `/output`, writes `dossier.json`
  with the vendored `vendor/makefun-frontend.ts` (kit copy, unchanged).
- `serve.ts` — dev convenience: `node serve.ts` serves `app/` on
  http://localhost:8080.

## Run it

```sh
node serve.ts            # then open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # hand-in output
```

## License

MIT — see `LICENSE`.
