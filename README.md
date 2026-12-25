[![make.fun · u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![rank](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/ruofanliu2027-cyber/makefun-botarena-bidding/rank.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![reward](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/ruofanliu2027-cyber/makefun-botarena-bidding/reward.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)

# BotArena bidding strategy

A deterministic bidding strategy for the BotArena sealed-bid delivery duel,
written for the make.fun bounty above. For each moment (order, size, price
ceiling, capacity left, seat) it writes `pass` or an integer bid.

The strategy prices capacity: the margin over cost (3 points per capacity
unit) is a fraction of the headroom up to the ceiling. The fraction rises
when the expected demand of the orders still to come dwarfs the capacity
that would remain after winning, and for larger orders; it falls when
capacity is plentiful late in a duel, so units are used before they expire.
Seat 1 wins ties, so it asks a touch more; seat 2 shades a touch down. It
passes exactly when no valid bid exists (order larger than the capacity
left, or ceiling not above cost) and otherwise always bids, clamped into
[cost + 1, ceiling]. A fuller note is in the comment at the top of
`main.ts`.

## Run

Node.js 22, built-in modules only:

```
node /bot/main.ts
```

It reads the only file in `/input/<id>.in` (or `$MAKEFUN_INPUT_DIR`) and
writes the answers to `/output/<id>.out` (or `$MAKEFUN_OUTPUT_DIR`), one
line per moment. The strategy is a pure function of each input line — no
randomness, no clock — so two runs write identical bytes.
