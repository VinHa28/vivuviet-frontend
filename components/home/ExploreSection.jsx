"use client";
import VietnamMaps from "@/components/maps/VietnamMaps";
import Button from "@/components/ui/Button";
import Link from "next/link";
import React, { useState } from "react";

export default function ExploreSection() {
  const [activeProvince, setActiveProvince] = useState(null);
  return (
    <section className="scroll-mt-16 pt-12 px-4 lg:scroll-mt-0 lg:pt-40 lg:-mt-22.5 xl:px-0" id="explore">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-0">
        <div>
          <VietnamMaps
            activeSlug={activeProvince?.slug}
            setActiveProvince={setActiveProvince}
          />
        </div>
        <div>
          {activeProvince ? (
            <>
              <Button size="md" isButton={false} hoverable={false}>
                Khám Phá Việt Nam
              </Button>
              <h2 className="mt-5 text-[26px] sm:text-[32px] text-text-primary max-w-120.5 leading-9 font-semibold">
                <span className="font-medium font-script-1 text-[40px] sm:text-[48px] text-secondary">
                  {activeProvince.name}
                </span>
              </h2>
              <p className="mt-2.5 text-base sm:text-[20px] font-light text-text-secondary max-w-133">
                {activeProvince.shortDesc}
              </p>

              <Link
                href={`/destinations/${activeProvince.slug}`}
                className="mt-4 block text-blue-400 hover:opacity-75 hover:underline"
              >
                Khám phá ngay
              </Link>
            </>
          ) : (
            <>
              <Button size="md" isButton={false} hoverable={false}>
                Khám Phá Việt Nam
              </Button>
              <h2 className="mt-5 text-[26px] sm:text-[32px] text-text-primary max-w-120.5 leading-9 font-semibold">
                Cùng{" "}
                <span className="font-medium font-script-1 text-[40px] sm:text-[48px] text-secondary">
                  VivuViet
                </span>{" "}
                bắt đầu hành trình của bạn
              </h2>
              <p className="mt-2.5 text-base sm:text-[20px] font-light text-text-secondary max-w-133">
                Việt Nam là một đất nước đa dạng tuyệt vời, với vô vàn địa điểm
                hấp dẫn để khám phá. Những trải nghiệm tuyệt vời này là khởi đầu
                tuyệt vời để bạn lên kế hoạch cho chuyến đi của mình.
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
