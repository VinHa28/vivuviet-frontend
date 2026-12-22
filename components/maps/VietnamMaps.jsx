"use client";
import Province from "@/components/maps/Province";
import { provinces } from "@/mock/provinces";
import React, { useState } from "react";

export default function VietnamMaps({ activeSlug, setActiveProvince }) {
  const [tooltip, setTooltip] = useState({
    visible: false,
    x: 0,
    y: 0,
    name: "",
  });

  const hanldeMouseMove = (e, provinceId, provinceName) => {
    setTooltip({
      visible: true,
      x: e.pageX + 12,
      y: e.clientY + 12,
      name: provinceName,
    });
  };

  const handleMouseLeave = () => {
    setTooltip((prev) => ({ ...prev, visible: false }));
  };

  return (
    <div className="maps relative">
      {tooltip.visible && (
        <div
          className="fixed bg-black text-white text-xs px-2 py-1 rounded pointer-events-none z-50 pointer-coarse:hidden"
          style={{ left: tooltip.x, top: tooltip.y }}
        >
          {tooltip.name}
        </div>
      )}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="570"
        height="555"
        viewBox="0 0 570 555"
        fill="none"
        role="img"
        aria-label="Bản đồ các tỉnh thành Việt Nam"
        className="w-full max-w-[570px] h-auto mx-auto lg:mx-0"
      >
        {provinces.map((province) => (
          <Province
            key={province.slug}
            province={province}
            selected={province.slug === activeSlug}
            onProvinceLeave={handleMouseLeave}
            onProvinceHover={hanldeMouseMove}
            setActiveProvince={setActiveProvince}
          />
        ))}
        {/* Ngôi sao đánh dấu Thủ đô. Vẽ sau cùng để nằm trên Hà Nội, không chặn hover/click.
            Viền đỏ giữ cho sao vẫn thấy được khi Hà Nội đang được chọn (nền vàng). */}
        <path
          d="M155.3 77.4L156.65 81.54H161.01L157.49 84.11L158.83 88.25L155.3 85.7L151.77 88.25L153.11 84.11L149.59 81.54H153.95Z"
          fill="var(--color-secondary)"
          stroke="var(--color-primary)"
          strokeWidth="1"
          paintOrder="stroke"
          pointerEvents="none"
          aria-hidden="true"
        />
      </svg>
    </div>
  );
}
