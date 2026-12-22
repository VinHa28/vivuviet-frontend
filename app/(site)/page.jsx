import Button from "@/components/ui/Button";
import Image from "next/image";
import Link from "next/link";
import ServiceSection from "@/components/home/ServiceSection";
import EventsSection from "@/components/home/EventsSection";
import ExploreSection from "@/components/home/ExploreSection";
import JsonLd from "@/components/seo/JsonLd";

export const metadata = {
  alternates: { canonical: "/" },
};

const siteJsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "VivuViet",
    url: "https://vivuviet.info.vn",
    description:
      "Nền tảng du lịch và trải nghiệm văn hóa Việt Nam: điểm đến, ưu đãi và sự kiện.",
    sameAs: ["https://www.facebook.com/profile.php?id=61586817304762"],
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "VivuViet",
    url: "https://vivuviet.info.vn",
    inLanguage: "vi",
  },
]

export default function Home() {
  return (
    <>
      {/* Hero section */}
      <section className="mt-8 lg:mt-17.5 px-4 xl:px-0">
        <div className="mx-auto flex flex-col lg:flex-row justify-between gap-10 lg:gap-17">
          <div className="w-full lg:w-133">
            <Button size="md" isButton={false} hoverable={false}>
              Welcome to Vietnam
            </Button>

            <h1 className="mt-6 lg:mt-7.5 text-[28px] sm:text-[36px] text-text-primary leading-9 font-semibold">
              Hãy để{" "}
              <span className="font-medium font-script-1 text-[42px] sm:text-[54px] text-secondary">
                VivuViet
              </span>{" "}
              đưa bạn đến mọi miền đất nước
            </h1>

            <p className="mt-5 lg:mt-7.5 text-base sm:text-[20px] font-normal text-text-secondary">
              Cùng VivuViet lên kế hoạch cho chuyến đi — chọn điểm đến, tìm ưu
              đãi, và bắt đầu hành trình của bạn.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 mt-5">
              <Link href="#explore">
                <Button>Khám phá ngay</Button>
              </Link>
              <Link href="/offers">
                <Button>Xem ưu đãi</Button>
              </Link>
            </div>
          </div>

          <div className="relative flex justify-between gap-2 lg:gap-0 w-full max-w-144 mx-auto lg:mx-0 lg:w-[50%] lg:max-w-none">
            <div className="relative w-41.5 h-60 sm:h-87.5 border-2 border-secondary">
              <Image
                src="/images/herro_1.jpg"
                alt="Vinh-Ha-Long"
                fill
                sizes="(max-width: 640px) 33vw, 166px"
                className="object-cover"
              />
            </div>
            <div className="relative w-41.5 h-60 sm:h-87.5 border-2 border-secondary mt-5 sm:mt-9.5">
              <Image
                src="/images/herro_2.jpg"
                alt="Vinh-Ha-Long"
                fill
                sizes="(max-width: 640px) 33vw, 166px"
                className="object-cover"
              />
            </div>
            <div className="relative w-41.5 h-60 sm:h-87.5 border-2 border-secondary mt-10 sm:mt-19">
              <Image
                src="/images/herro_3.jpg"
                alt="Vinh-Ha-Long"
                fill
                sizes="(max-width: 640px) 33vw, 166px"
                className="object-cover"
              />
            </div>
            <div className="hidden lg:block absolute -left-27.5 top-7.5 w-144.25 h-32.5">
              <Image
                src="/icons/plane_vector.svg"
                alt="plane icon"
                fill
                className="object-contain"
              />
            </div>
          </div>
        </div>
      </section>
      {/* Service Section */}
      <ServiceSection />
      {/* Explores section*/}
      <ExploreSection />
      {/* Destinations */}
      <section className="py-12 lg:py-20 px-4 xl:px-0">
        <div className=" mx-auto">
          {/* Title */}
          <Button
            size="md"
            isButton={false}
            hoverable={false}
            className="mb-8"
          >
            Địa điểm nổi bật
          </Button>

          <div className="grid grid-cols-2 auto-rows-[170px] gap-3 md:grid-cols-3 md:grid-rows-[260px_200px_200px] md:gap-6">
            {/* Hạ Long – tall */}
            <DestinationCard
              name="Hạ Long"
              sub="Quảng Ninh"
              slug="quang-ninh"
              img="/images/ha_long.jpg"
              className="col-span-2 md:col-span-1 md:row-span-2"
            />
            {/* Nha Trang – wide */}
            <DestinationCard
              name="Nha Trang"
              sub="Khánh Hoà"
              slug="khanh-hoa"
              img="/images/nha_trang.jpg"
              className="md:col-span-2"
            />
            {/* Hội An */}
            <DestinationCard
              name="Hội An"
              sub="Đà Nẵng"
              slug="da-nang"
              img="/images/hoi_an.jpg"
            />

            {/* Hà Nội */}
            <DestinationCard
              name="Hà Nội"
              sub=""
              slug="ha-noi"
              img="/images/ha_noi.jpg"
            />

            {/* Tràng An */}
            <DestinationCard
              name="Tràng An"
              sub="Ninh Bình"
              slug="ninh-binh"
              img="/images/trang_an.jpg"
            />

            {/* Phú Quốc */}
            <DestinationCard
              name="Phú Quốc"
              sub="An Giang"
              slug="an-giang"
              img="/images/phu_quoc.jpg"
            />

            {/* Huế */}
            <DestinationCard
              name="Huế"
              sub=""
              slug="hue"
              img="/images/hue.jpg"
            />
          </div>
        </div>
      </section>

      {/* Events */}
      <EventsSection />
    </>
  );
}

function DestinationCard({ name, sub, img, slug, className = "" }) {
  return (
    <Link
      href={`/destinations/${slug}`}
      className={`relative overflow-hidden rounded-2xl group ${className}`}
    >
      <Image
        src={img}
        alt=""
        fill
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        className="object-cover transition-transform duration-700 group-hover:scale-110"
      />

      {/* overlay */}
      <div className="absolute inset-0 bg-black/25 group-hover:bg-black/35 transition-all" />

      {/* text */}
      <div className="absolute bottom-4 left-4 md:bottom-5 md:left-5 text-white">
        <p className="font-script-2 text-[34px] md:text-[42px] leading-none">{name}</p>
        {sub && <span className="text-sm opacity-90">{sub}</span>}
      </div>
    </Link>
  );
}
