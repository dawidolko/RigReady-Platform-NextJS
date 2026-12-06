/*
 * Site-wide constants: the public address, the author and the support links
 * (GitHub Sponsors and Buy Coffee).
 *
 * PATRONITE_URL stays empty until the owner has a Patronite page; while it is
 * empty no Patronite link is rendered anywhere on the site.
 */

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://rigready.dawidolko.pl'
).replace(/\/$/, '');

export const SITE_NAME = 'RigReady';
export const AUTHOR = 'Dawid Olko';
export const AUTHOR_URL = 'https://dawidolko.pl';
export const REPOSITORY_URL = 'https://github.com/dawidolko/RigReady-Platform-NextJS';
export const SPONSORS_URL = 'https://github.com/sponsors/dawidolko';
export const COFFEE_URL = 'https://buycoffee.to/dawidolko';
export const PATRONITE_URL = '';
export const ZBUDUJKOMPA_URL = 'https://zbudujkompa.dawidolko.pl';

export const PRICE_STALE_DAYS = 45;

export const BUILT_AT = Number(process.env.NEXT_PUBLIC_BUILT_AT) || Date.now();
