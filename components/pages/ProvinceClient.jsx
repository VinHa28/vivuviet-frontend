"use client";

import PostTabs from "@/components/destination/PostTabs";
import DestinationCards from "@/components/destination/DestinationCards";
import Button from "@/components/ui/Button";

export default function ProvinceClient({ province }) {
  if (province.isActive === false) {
    return (
      <div className="flex flex-col items-center justify-center h-[80vh] text-center px-4">
        <h2 className="text-5xl font-bold text-primary mb-4 animate-pulse font-script-1">
          Coming Soon
        </h2>
        <p className="text-gray-600 text-lg max-w-md">
          Điểm đến{" "}
          <i className="font-medium text-primary">{province.name || "**này**"}</i>{" "}
          đang được chúng tôi cập nhật nội dung. Vui lòng quay lại sau nhé!
        </p>
        <Button
          onClick={() => window.history.back()}
          className="mt-8 flex items-center justify-center"
        >
          Quay lại
        </Button>
      </div>
    );
  }

  const hasPosts = province.posts?.length > 0;
  const hasDestinations = province.destinations?.length > 0;

  return (
    <>
      <PostTabs
        posts={province.posts}
        fallbackBanner={
          province.banner ? { image: province.banner, title: province.name, alt: province.name } : undefined
        }
      />

      {!hasPosts && province.shortDescription && (
        <p className="max-w-3xl mx-auto px-4 pt-8 lg:pt-10 text-center text-base lg:text-lg text-gray-600">
          {province.shortDescription}
        </p>
      )}

      <DestinationCards
        destinations={province.destinations}
        title={`Điểm đến tại ${province.name}`}
      />

      {!hasPosts && !hasDestinations && (
        <div className="flex items-center justify-center py-32 text-gray-500 font-primary">
          {province.name} chưa có bài viết.
        </div>
      )}
    </>
  );
}
