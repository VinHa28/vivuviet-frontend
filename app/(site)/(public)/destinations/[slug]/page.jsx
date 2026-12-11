import { cache } from "react";
import { notFound } from "next/navigation";
import ProvinceClient from "@/components/pages/ProvinceClient";
import { getProvinceServer } from "@/services/destinationService";
import JsonLd from "@/components/seo/JsonLd";
import { buildDescription } from "@/lib/seo";

// Trang tỉnh/thành. URL giữ /destinations/<mã tỉnh> vì đã được index.
const getProvince = cache(getProvinceServer);

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const province = await getProvince(slug);

  if (!province) {
    return { title: "Không tìm thấy điểm đến", robots: { index: false } };
  }

  const title = province.name || "Điểm đến du lịch";
  const post = province.posts?.[0];

  const description =
    province.shortDescription ||
    buildDescription(post?.content) ||
    `Khám phá những trải nghiệm tuyệt vời tại ${title}`;
  const imageUrl = post?.banner?.image || province.banner || "/og-image.jpg";

  const hasContent =
    province.isActive !== false &&
    ((province.posts?.length ?? 0) > 0 || (province.destinations?.length ?? 0) > 0);

  return {
    title: `Du lịch ${title}: điểm đến và trải nghiệm`,
    description,
    alternates: { canonical: `/destinations/${slug}` },
    robots: hasContent ? undefined : { index: false },
    openGraph: {
      title: `${title} | VivuViet`,
      description,
      url: `/destinations/${slug}`,
      images: [{ url: imageUrl, width: 1200, height: 630, alt: title }],
      type: "article",
    },
  };
}

export default async function Page({ params }) {
  const { slug } = await params;
  const province = await getProvince(slug);

  if (!province) notFound();

  const url = `https://vivuviet.info.vn/destinations/${slug}`;
  const post = province.posts?.[0];

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Trang chủ", item: "https://vivuviet.info.vn" },
        { "@type": "ListItem", position: 2, name: province.name, item: url },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "TouristDestination",
      name: province.name,
      url,
      description: province.shortDescription || buildDescription(post?.content) || undefined,
      image: post?.banner?.image || province.banner || undefined,
      inLanguage: "vi",
      includesAttraction: province.destinations?.length
        ? province.destinations.map((d) => ({
            "@type": "TouristAttraction",
            name: d.name,
            url: `https://vivuviet.info.vn/diem-den/${d.slug}`,
          }))
        : undefined,
    },
  ];

  return (
    <>
      <JsonLd data={jsonLd} />
      <ProvinceClient province={province} />
    </>
  );
}
