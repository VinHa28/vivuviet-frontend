"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import PostTabs from "@/components/destination/PostTabs";
import Gallery from "@/components/destination/Gallery";
import OfferCard from "@/components/offers/OfferCard";

export default function DestinationClient({ destination }) {
  const { province } = destination;
  const hasPosts = destination.posts?.length > 0;
  const gallery = (destination.gallery || []).map((image) => ({ image, alt: destination.name }));

  return (
    <>
      <PostTabs
        posts={destination.posts}
        fallbackBanner={{ image: destination.banner, title: destination.name, alt: destination.name }}
      />

      <nav aria-label="Breadcrumb" className="max-w-[1170px] mx-auto px-4 pt-6 text-sm text-gray-500">
        <ol className="flex flex-wrap items-center gap-1">
          <li>
            <Link href="/" className="hover:text-primary">Trang chủ</Link>
          </li>
          {province && (
            <>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
              <li>
                <Link href={`/destinations/${province.code}`} className="hover:text-primary">
                  {province.name}
                </Link>
              </li>
            </>
          )}
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
          <li className="text-text-primary font-medium" aria-current="page">{destination.name}</li>
        </ol>
      </nav>

      {destination.shortDescription && (
        <p className="max-w-3xl mx-auto px-4 pt-6 text-center text-base lg:text-lg text-gray-600">
          {destination.shortDescription}
        </p>
      )}

      {/* Gallery riêng của điểm đến (gallery của bài viết đã nằm trong PostTabs) */}
      {!hasPosts && <Gallery images={gallery} />}

      {destination.services?.length > 0 && (
        <section className="max-w-[1170px] mx-auto px-4 py-8 lg:py-12">
          <h2 className="text-2xl md:text-4xl font-bold text-secondary mb-6 lg:mb-8 uppercase text-center text-balance tracking-wide lg:tracking-widest font-primary">
            Dịch vụ tại {destination.name}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 justify-items-center">
            {destination.services.map((service) => (
              <OfferCard key={service._id} offer={service} />
            ))}
          </div>
        </section>
      )}

      {!hasPosts && !destination.services?.length && !gallery.length && (
        <div className="flex items-center justify-center py-24 text-gray-500 font-primary">
          Nội dung về {destination.name} đang được cập nhật.
        </div>
      )}
    </>
  );
}
