/*
 * My rig: the build form, with a note on where the part list and the scores
 * come from.
 */

import { SourceNote } from '@/components/common/SourceNote';
import { RigForm } from '@/components/rig/RigForm';
import { catalogue, sources } from '@/lib/data';
import { translator } from '@/lib/i18n';
import { PAGES, pagePath, type Locale } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo';
import { ZBUDUJKOMPA_URL } from '@/lib/site';
import Link from 'next/link';

export function rigMetadata(locale: Locale) {
  const t = translator(locale);
  return pageMetadata({
    locale,
    title: t('meta.rigTitle'),
    description: t('meta.rigDescription'),
    paths: PAGES.rig,
  });
}

export function RigPage({ locale }: { locale: Locale }) {
  const t = translator(locale);
  const ramKits = catalogue.parts
    .filter((part) => part.kind === 'ram')
    .map((part) => ({ id: part.id, capacity: part.capacity ?? 0 }));
  return (
    <div className="shell space-y-8 pt-8 sm:pt-12">
      <header className="space-y-3">
        <h1>{t('rig.title')}</h1>
        <p className="muted prose-measure text-lg">{t('rig.lead')}</p>
      </header>
      <RigForm ramKits={ramKits} />
      <section className="glass space-y-3 p-5" aria-labelledby="rig-zk-title">
        <h2 id="rig-zk-title" className="text-xl">
          {t('rig.zkTitle')}
        </h2>
        <p className="prose-measure">
          {t('rig.zkText')} <a href={ZBUDUJKOMPA_URL}>ZbudujKompa</a>
        </p>
        <p className="muted prose-measure text-sm">{t('rig.linkFormat')}</p>
        <p>
          <Link href={pagePath('home', locale)}>{t('rig.back')}</Link>
        </p>
      </section>
      <SourceNote locale={locale} items={[sources.zbudujkompa]} />
    </div>
  );
}
