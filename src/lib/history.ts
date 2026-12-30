/*
 * The price history of one game, read from the price log in data/.
 *
 * Pure: it turns runs of check positions into dated periods, and periods into
 * the line of the chart. A period lasts until the check that found the next
 * price; where the game was missing from the snapshots in between, the line
 * breaks instead of bridging the gap.
 */

export type PriceLog = {
  checks: string[];
  games: Record<string, [from: number, to: number, price: number][]>;
};

export type PricePeriod = { from: string; to: string; price: number; joined: boolean };

export type PriceHistory = {
  periods: PricePeriod[];
  low: number;
  high: number;
  now: number;
  checks: number;
  since: string;
  until: string;
  changes: number;
  gaps: boolean;
};

export type ChartLine = { segments: string[]; ticks: number[]; top: number };

export function priceHistory(log: PriceLog, steamAppId: string): PriceHistory | null {
  const runs = log.games[steamAppId];
  if (!runs?.length) return null;
  const periods = runs.map(([from, to, price], index) => {
    const joined = runs[index + 1]?.[0] === to + 1;
    return { from: log.checks[from]!, to: log.checks[joined ? to + 1 : to]!, price, joined };
  });
  const prices = periods.map((period) => period.price);
  return {
    periods,
    low: Math.min(...prices),
    high: Math.max(...prices),
    now: prices[prices.length - 1]!,
    checks: runs.reduce((sum, [from, to]) => sum + to - from + 1, 0),
    since: periods[0]!.from,
    until: periods[periods.length - 1]!.to,
    changes: prices.filter((price, index) => index > 0 && price !== prices[index - 1]).length,
    gaps: periods.slice(0, -1).some((period) => !period.joined),
  };
}

export function chartLine(history: PriceHistory): ChartLine {
  const step = [0.5, 1, 2, 5, 10, 20, 50, 100].find((size) => history.high / size <= 4) ?? 200;
  const top = Math.max(step, Math.ceil(history.high / step) * step);
  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, index) => index * step);
  const start = Date.parse(history.since);
  const span = Math.max(1, Date.parse(history.until) - start);
  const x = (time: string) => (((Date.parse(time) - start) / span) * 100).toFixed(2);
  const y = (price: number) => (100 - (price / top) * 100).toFixed(2);
  const segments: string[] = [];
  let open = false;
  for (const period of history.periods) {
    const line = `${x(period.from)} ${y(period.price)} H${x(period.to)}`;
    if (open) segments[segments.length - 1] += ` V${y(period.price)} H${x(period.to)}`;
    else segments.push(`M${line}`);
    open = period.joined;
  }
  return { segments, ticks, top };
}
