import test from "node:test";
import assert from "node:assert/strict";
import { calc, guess } from "../src/math.js";

const m = ["A", "B", "C"].map((id) => ({ id }));
test("different diners and payers, then repayment", () => {
  const e = [
    { p: "A", a: 90000, s: ["A", "B"], c: 1 },
    { p: "B", a: 30000, s: ["A"], c: 2 },
  ];
  const { rows, moves } = calc({ m, e });
  assert.deepEqual(
    rows.map((x) => x.b),
    [15000, -15000, 0],
  );
  assert.equal(moves.length, 1);
  e.push({ p: "B", a: 15000, s: ["A"], c: 5 });
  assert.equal(calc({ m, e }).total, 120000);
  assert.deepEqual(calc({ m, e }).moves, []);
});
test("every paisa is allocated and suggested repayments settle the group", () => {
  for (let a = 1; a <= 1000; a++) {
    const e = [
      { p: "A", a, s: ["A", "B", "C"], c: 0 },
      { p: "C", a: 799, s: ["B"], c: 2 },
    ];
    const { rows, moves } = calc({ m, e });
    assert.equal(
      rows.reduce((sum, x) => sum + x.cost, 0),
      a + 799,
    );
    for (const move of moves)
      e.push({ p: move.from.id, a: move.a, s: [move.to.id], c: 5 });
    assert.ok(calc({ m, e }).rows.every((x) => x.b === 0));
  }
});
test("category suggestions", () => {
  assert.deepEqual(
    ["hotel", "cab", "lunch", "museum"].map(guess),
    [0, 1, 2, 3],
  );
});
