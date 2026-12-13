import { createServer } from "vite";
import { writeFileSync } from "node:fs";
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: "custom",
  configFile: false,
  optimizeDeps: { noDiscovery: true },
});
try {
  const { Match, rules } = await server.ssrLoadModule("/src/combat/match.ts");
  const { roster, difficulty } = await server.ssrLoadModule("/src/content.ts");
  const results = {
    rounds: 0,
    draws: 0,
    timeout: 0,
    byFighter: roster.map(([name]) => ({ name, wins: 0, losses: 0, draws: 0 })),
    byLevel: [],
  };

  for (let level = 0; level < difficulty.length; level++) {
    const resultsByPair = new Map();
    const res = {
      difficulty: difficulty[level],
      left: 0,
      right: 0,
      draws: 0,
      timeout: 0,
      seconds: 0,
      rounds: 0,
    };
    for (let i = 0; i < roster.length; i++)
      for (let j = 0; j < roster.length; j++) {
        if (i === j) continue;
        const m = new Match([i, j], { ...rules, mode: "AI vs AI", level });
        for (let f = 0; f < 9000 && m.winner < 0; f++) m.step([0, 0]);
        if (
          m.winner < 0 ||
          m.p.some(
            (b) =>
              ![b.hp, b.x, b.y, b.guard, b.energy, b.stamina].every(
                Number.isFinite,
              ),
          )
        )
          throw Error("Invalid simulation " + [i, j, level]);
        const outcome = m.winner === 2 ? -1 : m.winner === 0 ? i : j;
        if (i < j) resultsByPair.set(i * roster.length + j, outcome);
        else if (resultsByPair.get(j * roster.length + i) !== outcome)
          throw Error(
            "Winner changed after reversing sides for " + [i, j, level],
          );
        if (m.remaining <= 0) {
          res.timeout++;
          results.timeout++;
        }
        if (m.winner === 2) {
          results.draws++;
          res.draws++;
          results.byFighter[i].draws++;
          results.byFighter[j].draws++;
        } else {
          results.byFighter[m.winner ? j : i].wins++;
          results.byFighter[m.winner ? i : j].losses++;
          if (m.winner) res.right++;
          else res.left++;
        }
        res.rounds++;
        res.seconds += m.t / 60;
        results.rounds++;
      }
    res.seconds = +(res.seconds / res.rounds).toFixed(2);
    results.byLevel.push(res);
  }

  console.log(results.byLevel, results.rounds);
  console.log(
    [...results.byFighter]
      .sort((a, b) => a.wins - b.wins)
      .filter((_, i) => i < 3 || i >= 45),
  );
  writeFileSync("benchmarks/balance.json", JSON.stringify(results, null, 2));
} finally {
  await server.close();
}
