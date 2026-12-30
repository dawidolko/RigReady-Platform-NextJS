/*
 * The price log: how the lowest store price of each game moved between
 * snapshots.
 *
 * `checks` lists the time of every snapshot. A game holds runs of
 * [from, to, price], where from and to are positions in `checks`: a run grows
 * while the price stays the same, a new price starts a new run, and a run that
 * does not touch the next one means the game was not in the snapshots between
 * them. Nothing is filled in. Checks older than the limit are dropped.
 */

export const KEEP_DAYS = 180;

export const emptyLog = () => ({ checks: [], games: {} });

export function lowestPrice(game) {
  return Math.min(...game.offers.map((offer) => offer.price));
}

export function addSnapshot(log, deals, keepDays = KEEP_DAYS) {
  if (log.checks.length && log.checks.at(-1) >= deals.fetchedAt) return log;
  const checks = [...log.checks, deals.fetchedAt];
  const now = checks.length - 1;
  const games = structuredClone(log.games);

  for (const game of deals.games) {
    if (!game.offers.length) continue;
    const price = lowestPrice(game);
    const runs = (games[game.steamAppId] ??= []);
    const last = runs.at(-1);
    if (last && last[1] === now) last[2] = Math.min(last[2], price);
    else if (last && last[1] === now - 1 && last[2] === price) last[1] = now;
    else runs.push([now, now, price]);
  }

  const oldest = Date.parse(deals.fetchedAt) - keepDays * 86400000;
  const dropped = checks.findIndex((time) => Date.parse(time) >= oldest);
  if (dropped === 0) return { checks, games };
  return {
    checks: checks.slice(dropped),
    games: Object.fromEntries(
      Object.entries(games)
        .map(([id, runs]) => [
          id,
          runs
            .filter(([, to]) => to >= dropped)
            .map(([from, to, price]) => [Math.max(0, from - dropped), to - dropped, price]),
        ])
        .filter(([, runs]) => runs.length > 0),
    ),
  };
}

export function serialize(log) {
  const games = Object.entries(log.games).map(
    ([id, runs]) => `    ${JSON.stringify(id)}: ${JSON.stringify(runs)}`,
  );
  return [
    '{',
    '  "source": "CheapShark",',
    '  "sourceUrl": "https://www.cheapshark.com",',
    '  "currency": "USD",',
    '  "checks": [',
    log.checks.map((time) => `    ${JSON.stringify(time)}`).join(',\n'),
    '  ],',
    '  "games": {',
    games.join(',\n'),
    '  }',
    '}',
    '',
  ].join('\n');
}
