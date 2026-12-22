export function calc(t) {
  let rows = t.m.map((x) => ({ ...x, paid: 0, cost: 0, b: 0 })),
    get = (id) => rows.find((x) => x.id === id),
    total = 0;
  for (let { a, p, s, c } of t.e) {
    get(p).b += a;
    if (c !== 5) {
      get(p).paid += a;
      total += a;
    }
    s.forEach((id, i) => {
      let v = Math.floor(a / s.length) + (i < a % s.length ? 1 : 0);
      get(id).b -= v;
      if (c !== 5) get(id).cost += v;
    });
  }
  let r = rows.map((x) => ({ ...x })),
    moves = [];
  while (r.length) {
    r.sort((x, y) => x.b - y.b);
    let from = r[0],
      to = r.at(-1),
      a = Math.min(-from.b, to.b);
    if (!a) break;
    moves.push({ from, to, a });
    from.b += a;
    to.b -= a;
  }
  return { rows, moves, total };
}
// Nearest-neighbour classifier on character trigrams
const training = [
  "hotel resort hostel stay room villa airbnb accommodation lodge booking",
  "taxi flight bus train petrol cab uber ola auto transport fuel toll rental scooter airport parking",
  "food dinner lunch coffee breakfast restaurant snacks pizza drinks cafe biryani meal water",
  "tour ticket museum beach kayaking activity entry adventure sightseeing cruise",
];
export function guess(q) {
  const grams = (w) =>
    new Set(
      (" " + w + " ")
        .match(/(?=...)./g)
        ?.map((_, i) => (" " + w + " ").slice(i, i + 3)),
    );
  let best = 0.42,
    index = 4;
  for (let word of q.toLowerCase().split(/\W+/).filter(Boolean)) {
    let x = grams(word);
    training.forEach((line, i) =>
      line.split(" ").forEach((w) => {
        let y = grams(w),
          score =
            (2 * [...x].filter((a) => y.has(a)).length) / (x.size + y.size);
        if (score > best) {
          best = score;
          index = i;
        }
      }),
    );
  }
  return index;
}
