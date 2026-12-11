const SITE_URL = "https://vivuviet.info.vn";
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

// Các trang tĩnh. path "" nghĩa là trang chủ.
const staticPaths = ["", "/offers", "/about", "/destinations"];

// Mã tỉnh lấy từ các DestinationCard ở trang chủ, dùng khi API lỗi.
const fallbackProvinceCodes = ["quang-ninh", "khanh-hoa", "da-nang", "ha-noi", "ninh-binh", "hue"];

async function getJson(path) {
  const res = await fetch(`${API_URL}${path}`, { next: { revalidate: 3600 } });
  if (!res.ok) throw new Error(`API ${path} lỗi ${res.status}`);
  const body = await res.json();
  return body.data;
}

// Trang tỉnh: chỉ giữ tỉnh đã có bài viết hoặc điểm đến
async function getProvinceCodes() {
  try {
    const provinces = await getJson("/provinces");
    const details = await Promise.all(
      provinces.map((p) => getJson(`/provinces/${p.code}`).catch(() => null)),
    );
    return provinces
      .filter((_, i) => details[i]?.posts?.length > 0 || details[i]?.destinations?.length > 0)
      .map((p) => p.code);
  } catch (error) {
    console.error("Sitemap: dùng danh sách tỉnh dự phòng.", error.message);
    return fallbackProvinceCodes;
  }
}

async function getDestinationSlugs() {
  try {
    const destinations = await getJson("/destinations");
    return destinations.map((d) => d.slug);
  } catch (error) {
    console.error("Sitemap: không lấy được danh sách điểm đến.", error.message);
    return [];
  }
}

export default async function sitemap() {
  const [provinceCodes, destinationSlugs] = await Promise.all([
    getProvinceCodes(),
    getDestinationSlugs(),
  ]);

  return [
    ...staticPaths.map((path) => ({ url: `${SITE_URL}${path}` })),
    ...provinceCodes.map((code) => ({ url: `${SITE_URL}/destinations/${code}` })),
    ...destinationSlugs.map((slug) => ({ url: `${SITE_URL}/diem-den/${slug}` })),
  ];
}
