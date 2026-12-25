// BotArena bidding strategy — short note
// ---------------------------------------
// The lowest valid bid wins and profit is bid minus cost (3 points per
// capacity unit), so every bid is a price for scarce capacity: ask more
// when capacity is tight, less when it would otherwise expire unused.
//
// For each moment independently:
//   * Pass exactly when no valid bid exists: the order is larger than the
//     capacity left, or the ceiling is not above cost (3 * size).
//   * Otherwise always bid (any margin above cost is profit, and unused
//     capacity is worth nothing at the end of a duel). The margin is a
//     fraction of the headroom between cost and ceiling. That fraction
//     starts near two fifths, rises when the expected demand of the orders
//     still to come (average size 3 each) dwarfs the capacity that would
//     remain after winning this one (capacity is scarce, so only sell it
//     dear), rises for larger orders (they consume more of that scarce
//     capacity), and falls when capacity is plentiful against the demand
//     left (late in a duel, shade down to actually win and use the units
//     before they expire). A wide headroom is shaded a little further,
//     since there is room to undercut.
//   * Seat 1 wins ties, so from seat 1 the fraction is nudged up; from
//     seat 2 it is nudged down, because only a strictly lower bid wins.
//   * The result is clamped into [cost + 1, ceiling], so the bid is valid
//     by construction for every input in bounds.
//
// The strategy is a pure function of each input line: no randomness, no
// clock, no state between lines, so two runs write identical bytes.

import { chmodSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

interface Moment {
  order: number;
  size: number;
  ceiling: number;
  capacity: number;
  seat: number;
}

function clamp(value: number, low: number, high: number): number {
  if (value < low) return low;
  if (value > high) return high;
  return value;
}

// The move for one moment: "pass", or a valid integer bid as a string.
function move(m: Moment): string {
  const cost = 3 * m.size;

  // No valid bid exists in either of these cases; pass is the only move.
  if (m.size > m.capacity || m.ceiling <= cost) {
    return "pass";
  }

  const headroom = m.ceiling - cost; // >= 1 here
  const ordersAfter = 30 - m.order; // orders still to come after this one

  // Margin fraction of the headroom, in per-mille, built with integer
  // arithmetic only so the result is exact and reproducible.
  let perMille = 390;

  // Scarcity: compare the expected demand of the orders still to come
  // (average size 3 each) with the capacity that would remain after
  // winning this order. Demand far above the remaining capacity means each
  // unit is precious, so demand a larger share of the headroom; capacity
  // far above the remaining demand means units will expire unused, so
  // shade down toward cost to win the order at all.
  const expectedDemand = 3 * ordersAfter;
  const capacityAfter = m.capacity - m.size;
  perMille += clamp((expectedDemand - capacityAfter) * 3, -190, 240);

  // Larger orders eat more of the scarce capacity; price that in.
  perMille += (m.size - 3) * 30;

  // A generous ceiling leaves room to undercut a rival and still profit.
  perMille -= Math.min(headroom, 20) * 2;

  // Seat 1 takes ties, so it can ask a touch more; seat 2 must bid
  // strictly lower to win, so it shades a touch down.
  perMille += m.seat === 1 ? 45 : -45;

  perMille = clamp(perMille, 110, 830);

  // Margin is at least 1 (the bid must be strictly above cost) and the
  // fraction applies to the headroom beyond that first point.
  const margin = 1 + Math.floor(((headroom - 1) * perMille) / 1000);
  const bid = clamp(cost + margin, cost + 1, m.ceiling);
  return String(bid);
}

function main(): void {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

  const inputName = readdirSync(inputDir)
    .sort()
    .find((name) => name.endsWith(".in"));
  if (inputName === undefined) {
    throw new Error("no .in file in input directory");
  }
  const id = inputName.slice(0, -".in".length);

  const text = readFileSync(join(inputDir, inputName), "utf8").replace(/^\uFEFF/, "");
  const tokens = text.split(/\s+/).filter((token) => token.length > 0);
  const numbers = tokens.map((token) => Number.parseInt(token, 10));

  const n = numbers.length > 0 ? numbers[0] : 0;
  const answers: string[] = [];
  for (let i = 0; i < n; i++) {
    const base = 1 + i * 5;
    const moment: Moment = {
      order: numbers[base],
      size: numbers[base + 1],
      ceiling: numbers[base + 2],
      capacity: numbers[base + 3],
      seat: numbers[base + 4],
    };
    answers.push(move(moment));
  }

  mkdirSync(outputDir, { recursive: true });
  const outputPath = join(outputDir, `${id}.out`);
  writeFileSync(outputPath, answers.join("\n") + "\n", { mode: 0o644 });
  chmodSync(outputPath, 0o644);
}

main();
