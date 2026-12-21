import { NOT_FOUND, SEO, SITE_NAME, SITE_URL } from "../routes/seo";

function structuredData(path, page, url) {
  const graph = path === "/"
    ? [
      { "@type": "WebSite", name: SITE_NAME, url, description: page.description, inLanguage: "pt-BR" },
      { "@type": "Organization", name: "SunSale System", url: SITE_URL, logo: `${SITE_URL}/logo.jpg` },
    ]
    : page.intro ? [{
      "@type": "WebApplication",
      name: page.title,
      url,
      description: page.description,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Web",
      inLanguage: "pt-BR",
      offers: { "@type": "Offer", price: "0", priceCurrency: "BRL" },
    }] : [];
  if (page.faq?.length) graph.push({
    "@type": "FAQPage",
    mainEntity: page.faq.map(([question, answer]) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })),
  });
  return graph.length ? JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c") : null;
}

export default function PageMeta({ path }) {
  const page = SEO[path] || NOT_FOUND;
  const url = page.noindex ? null : `${SITE_URL}${path === "/" ? "" : path}`;
  const title = path === "/" ? page.title : `${page.title} | ${SITE_NAME}`;
  const data = url && structuredData(path, page, url);
  return <>
    <title>{title}</title>
    <meta name="description" content={page.description} />
    {page.noindex && <meta name="robots" content="noindex" />}
    {url && <link rel="canonical" href={url} />}
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content={SITE_NAME} />
    <meta property="og:locale" content="pt_BR" />
    <meta property="og:title" content={title} />
    <meta property="og:description" content={page.description} />
    <meta property="og:image" content={`${SITE_URL}/og.png`} />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    {url && <meta property="og:url" content={url} />}
    <meta name="twitter:card" content="summary_large_image" />
    {data && <script type="application/ld+json">{data}</script>}
  </>;
}
