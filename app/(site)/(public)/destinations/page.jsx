import Link from "next/link";
import DestinationCards from "@/components/destination/DestinationCards";
import {
  getProvincesServer,
  getPublishedDestinationsServer,
} from "@/services/destinationService";

// Lúc build có thể chưa gọi được API -> làm mới sau 10 phút thay vì giữ trang rỗng lâu
export const revalidate = 600;

export const metadata = {
  title: "Điểm đến du lịch Việt Nam",
  description: "Các điểm đến nổi bật và 34 tỉnh thành Việt Nam: kinh nghiệm, bài viết và dịch vụ du lịch.",
  alternates: { canonical: "/destinations" },
};

export default async function Destinations() {
  const [destinations, provinces] = await Promise.all([
    getPublishedDestinationsServer().catch(() => null),
    getProvincesServer().catch(() => null),
  ]);

  return (
    <div className="pt-10 lg:pt-28 pb-10 lg:pb-16">
      <h1 className="text-center text-3xl md:text-5xl font-bold text-primary font-primary px-4">
        Điểm đến du lịch Việt Nam
      </h1>

      <DestinationCards destinations={destinations || []} title="Điểm đến nổi bật" showProvince />

      {provinces?.length > 0 && (
        <section className="max-w-[1170px] mx-auto px-4 py-8 lg:py-12">
          <h2 className="text-2xl md:text-4xl font-bold text-secondary mb-6 lg:mb-8 uppercase text-center tracking-wide lg:tracking-widest font-primary">
            Theo tỉnh thành
          </h2>
          <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {provinces.map((p) => (
              <li key={p._id}>
                <Link
                  href={`/destinations/${p.code}`}
                  className="flex items-center justify-between gap-2 h-full rounded-lg border border-gray-200 px-3 lg:px-4 py-3 hover:border-primary hover:text-primary transition-colors"
                >
                  <span className="font-medium">{p.name}</span>
                  {p.destinationCount > 0 && (
                    <span className="text-xs text-gray-500 shrink-0">{p.destinationCount} điểm đến</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!destinations?.length && !provinces?.length && (
        <p className="py-24 text-center text-gray-500">Chưa tải được danh sách điểm đến, vui lòng thử lại sau.</p>
      )}
    </div>
  );
}
