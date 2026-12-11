import { cache } from "react";
import { notFound } from "next/navigation";
import DestinationClient from "@/components/pages/DestinationClient";
import { getDestinationServer } from "@/services/destinationService";
import JsonLd from "@/components/seo/JsonLd";
import { buildDescription } from "@/lib/seo";

const SITE_URL = "https://vivuviet.info.vn";
const getDestination = cache(getDestinationServer);

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const destination = await getDestination(slug);

  if (!destination) {
    return { title: "Không tìm thấy điểm đến", robots: { index: false } };
  }

  const { name, province } = destination;
  const post = destination.posts?.[0];
  const description =
    destination.shortDescription ||
    buildDescription(post?.content) ||
    `Khám phá ${name}${province ? `, ${province.name}` : ""}`;
  const imageUrl = destination.banner || post?.banner?.image || "/og-image.jpg";

  return {
    title: `Du lịch ${name}${province ? ` (${province.name})` : ""}: kinh nghiệm và dịch vụ`,
    description,
    alternates: { canonical: `/diem-den/${slug}` },
    openGraph: {
      title: `${name} | VivuViet`,
      description,
      url: `/diem-den/${slug}`,
      images: [{ url: imageUrl, width: 1200, height: 630, alt: name }],
      type: "article",
    },
  };
}

export default async function Page({ params }) {
  const { slug } = await params;
  const destination = await getDestination(slug);

  if (!destination) notFound();

  const url = `${SITE_URL}/diem-den/${slug}`;
  const { province } = destination;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Trang chủ", item: SITE_URL },
        ...(province
          ? [{ "@type": "ListItem", position: 2, name: province.name, item: `${SITE_URL}/destinations/${province.code}` }]
          : []),
        { "@type": "ListItem", position: province ? 3 : 2, name: destination.name, item: url },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "TouristDestination",
      name: destination.name,
      url,
      description: destination.shortDescription || undefined,
      image: destination.banner || undefined,
      containedInPlace: province
        ? { "@type": "AdministrativeArea", name: province.name, url: `${SITE_URL}/destinations/${province.code}` }
        : undefined,
      inLanguage: "vi",
    },
  ];

  return (
    <>
      <JsonLd data={jsonLd} />
      <DestinationClient destination={destination} />
    </>
  );
}
