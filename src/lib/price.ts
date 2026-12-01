/*
 * Prices as the visitor sees them.
 *
 * CheapShark reports every store in US dollars. For PLN, EUR and GBP the site
 * shows the Steam store's own regional price, which is what a player in that
 * region actually pays on Steam, and keeps the cheapest store offer in dollars
 * beside it. The "buy now or wait" hint compares the cheapest current offer
 * with the lowest price CheapShark has ever recorded for the game.
 */

import type { Currency, Game, Offer } from './types.ts';

export type ShownPrice = {
  amount: number;
  original: number;
  discount: number;
  currency: Currency;
  source: 'steam' | 'cheapshark';
};

export type BuyHint = { kind: 'atl' | 'near' | 'wait'; low: number; date: string };

export function bestOffer(game: Pick<Game, 'offers'>): Offer | undefined {
  return game.offers.reduce<Offer | undefined>(
    (best, offer) => (!best || offer.price < best.price ? offer : best),
    undefined,
  );
}

export function shownPrice(
  game: Pick<Game, 'offers' | 'regional'>,
  region: Currency,
): ShownPrice | null {
  if (region !== 'USD') {
    const steam = game.regional[region];
    if (steam) {
      return {
        amount: steam.final,
        original: steam.initial,
        discount: steam.discount,
        currency: region,
        source: 'steam',
      };
    }
  }
  const offer = bestOffer(game);
  if (!offer) return null;
  return {
    amount: offer.price,
    original: offer.retailPrice,
    discount: offer.savings,
    currency: 'USD',
    source: 'cheapshark',
  };
}

export function buyHint(game: Pick<Game, 'offers' | 'allTimeLow'>): BuyHint | null {
  const offer = bestOffer(game);
  if (!offer || !game.allTimeLow) return null;
  const { price: low, date } = game.allTimeLow;
  if (offer.price <= low + 0.005) return { kind: 'atl', low, date };
  if (offer.price <= low * 1.15 + 0.5) return { kind: 'near', low, date };
  return { kind: 'wait', low, date };
}

export function formatMoney(locale: string, currency: Currency, amount: number): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: amount % 1 === 0 && amount >= 100 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(locale: string, iso: string): string {
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' }).format(
    new Date(iso),
  );
}

export function formatDateTime(locale: string, iso: string): string {
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC',
    timeZoneName: 'short',
  }).format(new Date(iso));
}
