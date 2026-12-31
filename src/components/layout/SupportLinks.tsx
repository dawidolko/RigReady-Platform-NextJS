/*
 * The footer's support block: a heading, one short line, then GitHub Sponsors
 * and Buy Coffee as two equal buttons in the look of the site's controls.
 * Both open in a new tab, which the hidden text announces to screen readers.
 * Side by side where the column is wide enough, stacked otherwise, and a
 * label never wraps. The data-support attributes mark the two links for the
 * checks.
 */

import { SupportIcon } from '@/components/common/SupportIcon';
import { translator } from '@/lib/i18n';
import type { Locale } from '@/lib/routes';
import { COFFEE_URL, SPONSORS_URL } from '@/lib/site';

export function SupportLinks({ locale }: { locale: Locale }) {
  const t = translator(locale);
  const newTab = ` ${t('a11y.newTab')}`;
  return (
    <section className="footer-support" aria-labelledby="footer-support-title">
      <h2 id="footer-support-title" className="mb-3 text-base">
        {t('support.blockTitle')}
      </h2>
      <p className="muted mb-3 text-sm">{t('support.pitch')}</p>
      <ul className="support-links" role="list">
        <li>
          <a
            className="support-choice"
            href={SPONSORS_URL}
            target="_blank"
            rel="noopener noreferrer"
            data-support="sponsors"
          >
            <SupportIcon name="github" />
            <span>GitHub Sponsors</span>
            <span className="support-heart">
              <SupportIcon name="heart" size={14} />
            </span>
            <span className="visually-hidden">{newTab}</span>
          </a>
        </li>
        <li>
          <a
            className="support-choice"
            href={COFFEE_URL}
            target="_blank"
            rel="noopener noreferrer"
            data-support="coffee"
          >
            <SupportIcon name="cup" />
            <span>Buy Coffee</span>
            <span className="visually-hidden">{newTab}</span>
          </a>
        </li>
      </ul>
      <p className="muted mt-2 text-sm">{t('support.short')}</p>
    </section>
  );
}
