import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import LandingPage from '@/components/LandingPage';
import JsonLd from '@/components/JsonLd';
import { itemListSchema, breadcrumbSchema } from '@/lib/jsonld';
import { alternatesFor, SITE_URL } from '@/lib/seo';
import { estetica, type Locale } from '@/data/experiences';

export async function generateMetadata({
  params: { locale },
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'meta' });
  return {
    title: t('esteticaTitle'),
    description: t('esteticaDescription'),
    alternates: alternatesFor(locale, '/estetica-facial'),
  };
}

export default async function EsteticaLandingPage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  setRequestLocale(locale);
  const l = locale as Locale;
  const tn = await getTranslations('nav');
  const breadcrumb = breadcrumbSchema([
    { name: tn('home'), url: `${SITE_URL}/${l}` },
    { name: tn('estetica'), url: `${SITE_URL}/${l}/estetica-facial` },
  ]);

  return (
    <>
      <JsonLd data={[itemListSchema(estetica, l), breadcrumb]} />
      <LandingPage
        ns="estetica"
        category="estetica"
        source="lp-estetica"
        experiences={estetica}
        heroImage="/images/lp/estetica.jpg"
        defaultUnit="Ipanema"
        showExtras={false}
      />
    </>
  );
}
