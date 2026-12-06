# Balatro Optimizer v0.2

## Included in this iteration
- Offline-first mobile web app shell and service-worker cache.
- Screenshot import/preview (reference only; no automatic recognition).
- Editable 5–8 card hand.
- Comparison of all five-card combinations.
- More faithful base scoring for standard poker hands, including scoring-card rank chips.
- Editable hand levels (starter level progression).
- Starter Joker effect registry: basic additive mult/chips and several simple conditional effects.
- Approximate single-rank/suit draw odds.

## Important limitations
This is not a complete Balatro rules implementation. The Joker registry is a small subset and does not model every Joker, Joker order/position, retriggers, editions, seals, enhancements, wild cards, debuffed cards, Stone/Steel/Glass/Gold/Lucky cards, hand-specific upgrades beyond the simplified level controls, consumables, vouchers, deck-specific card counts, stake changes, shop choices or all scoring edge cases. The probability widget assumes a standard 52-card deck and only excludes cards currently entered.

Automatic screenshot recognition is not implemented. A trustworthy offline recognizer needs a trained, bundled on-device model and a validation set of screenshots from the exact mobile UI. This release deliberately does not pretend that simply importing an image means the app has recognized its cards.

## Run/install
Open `index.html` for a quick preview. For installable offline PWA behavior, serve over HTTPS or localhost, open once while online, then in Safari choose Share -> Add to Home Screen. The service worker caches the app shell. No app data is sent to a server.

## Validation
Use a clean, unmodified standard deck state to compare results against the game. Treat all output as advisory until the full rules engine and recognition model are validated.
