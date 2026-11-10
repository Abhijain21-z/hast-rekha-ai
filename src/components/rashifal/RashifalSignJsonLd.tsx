import type { Rashi } from "@/lib/content";
import { SITE_URL } from "@/lib/site";
import type { RashifalFaq } from "@/content/rashifal-seo";

/**
 * Article + FAQ + breadcrumb schema for a daily /rashifal/[sign] page.
 * The FAQ strings are the same ones rendered visibly on the page.
 */
export default function RashifalSignJsonLd({
  rashi,
  dateKey,
  faqs,
}: {
  rashi: Rashi;
  dateKey: string;
  faqs: RashifalFaq[];
}) {
  const url = `${SITE_URL}/rashifal/${rashi.key}`;
  const headline = `${rashi.short.hi} राशिफल आज (${rashi.short.en} Horoscope Today)`;

  const graph = [
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Hast Rekha AI", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Rashifal", item: `${SITE_URL}/rashifal` },
        { "@type": "ListItem", position: 3, name: `${rashi.short.hi} Rashifal`, item: url },
      ],
    },
    {
      "@type": "Article",
      "@id": `${url}#article`,
      headline,
      description: `${rashi.short.hi} rashi ka aaj, kal aur is hafte ka rashifal — career, love, health, finance, lucky number, lucky colour aur upay.`,
      inLanguage: "hi-IN",
      mainEntityOfPage: url,
      datePublished: `${dateKey}T06:00:00+05:30`,
      dateModified: `${dateKey}T06:00:00+05:30`,
      author: { "@type": "Organization", name: "Hast Rekha AI", url: SITE_URL },
      publisher: { "@type": "Organization", name: "Hast Rekha AI", url: SITE_URL },
      about: {
        "@type": "Thing",
        name: `${rashi.short.hi} Rashi (${rashi.short.en})`,
        description: `${rashi.dates} · ${rashi.element.hi} · ${rashi.lord.hi}`,
      },
    },
    {
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }) }}
    />
  );
}
