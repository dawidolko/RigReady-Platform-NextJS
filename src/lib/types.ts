/*
 * Shapes shared by the build-time data layer and the browser.
 *
 * A `Game` is one deal from the snapshot joined with its Steam requirements
 * and regional prices. Requirement parts already carry their tier score, so
 * the browser only compares numbers against the visitor's build.
 */

export type Currency = 'PLN' | 'EUR' | 'GBP' | 'USD';
export const CURRENCIES: Currency[] = ['PLN', 'EUR', 'GBP', 'USD'];

export type PriceBand = { min: number; max: number; checkedAt: string | null };

export type RequirementPart = {
  text: string;
  score: number | null;
  matched: string[];
  generic: boolean;
};

export type Spec = {
  cpu: RequirementPart | null;
  gpu: RequirementPart | null;
  ramGb: number | null;
  storageGb: number | null;
  ssd: boolean;
  os: string | null;
  memoryText: string | null;
  storageText: string | null;
};

export type Offer = {
  storeId: string;
  storeName: string;
  storeIcon: string;
  dealUrl: string;
  price: number;
  retailPrice: number;
  savings: number;
};

export type RegionalPrice = { final: number; initial: number; discount: number };

export type HistoryLow = { price: number; shop: string | null; date: string | null };

export type Game = {
  slug: string;
  gameId: string;
  steamAppId: string;
  title: string;
  image: string;
  genres: string[];
  genresPl: string[];
  released: string | null;
  releasedIso: string | null;
  description: string | null;
  descriptionPl: string | null;
  developers: string[];
  metacritic: number | null;
  steamRating: { text: string; percent: number; count: number } | null;
  dealRating: number;
  offers: Offer[];
  allTimeLow: { price: number; date: string } | null;
  regional: Partial<Record<Currency, RegionalPrice>>;
  itadLows: Partial<Record<Currency, HistoryLow>> | null;
  minimum: Spec | null;
  recommended: Spec | null;
};

export type HardwareOption = {
  id: string;
  label: string;
  group: string;
  score: number;
  fromCatalogue: boolean;
};

export type CataloguePart = {
  id: string;
  kind: 'cpu' | 'gpu' | 'ram' | 'storage';
  name: string;
  brand: string;
  score?: number;
  socket?: string;
  memory?: string[];
  type?: string;
  capacity?: number;
  price: PriceBand | null;
};

export type Build = {
  cpu: string | null;
  gpu: string | null;
  ramGb: number | null;
  storageGb: number | null;
};

export const EMPTY_BUILD: Build = { cpu: null, gpu: null, ramGb: null, storageGb: null };

export type SourceStatus = {
  name: string;
  url: string;
  updatedAt: string | null;
  connected: boolean;
};
