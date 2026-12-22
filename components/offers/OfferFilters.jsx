"use client";

import React, { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import Image from "next/image";

/**
 * Bộ lọc đang chọn nằm ở OffersSection, component này chỉ hiển thị và báo thay đổi.
 * Từ lg là cột bên trái; dưới lg là bảng trượt từ đáy, đóng/mở bằng open/onClose.
 */
export default function OfferFilters({
  filters,
  onFilterChange,
  provinces,
  open,
  onClose,
  resultCount,
}) {
  // Add icon paths so the service buttons match the tab titles in ServiceSection
  const serviceTypes = [
    { value: "all", label: "Tất cả", icon: "/icons/tower.svg" },
    { value: "tour", label: "Tour du lịch", icon: "/icons/tabler_beach.svg" },
    {
      value: "hotel",
      label: "Khách sạn",
      icon: "/icons/mingcute_hotel-line.svg",
    },
    { value: "restaurant", label: "Nhà hàng", icon: "/icons/restaurant.svg" },
    {
      value: "transport",
      label: "Vận chuyển",
      icon: "/icons/tdesign_vehicle.svg",
    },
    { value: "experience", label: "Trải nghiệm", icon: "/icons/star.svg" },
    { value: "homestay", label: "Homstay", icon: "/icons/homstay.svg" },
    { value: "other", label: "Khác", icon: "/icons/other.svg" },
  ];

  const priceRanges = [
    { value: "all", label: "Tất cả mức giá", min: 0, max: 999999999 },
    { value: "under-500k", label: "Dưới 500K", min: 0, max: 500000 },
    { value: "500k-1m", label: "500K - 1M", min: 500000, max: 1000000 },
    { value: "1m-3m", label: "1M - 3M", min: 1000000, max: 3000000 },
    { value: "over-3m", label: "Trên 3M", min: 3000000, max: 999999999 },
  ];

  const {
    province: selectedProvince,
    type: selectedType,
    priceRange: selectedPriceRange,
  } = filters;
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredProvinces, setFilteredProvinces] = useState(provinces);

  // Khi bảng lọc mở trên mobile: khoá cuộn trang, đóng bằng Escape hoặc khi
  // màn hình rộng lên thành desktop
  useEffect(() => {
    if (!open) return;

    const desktop = window.matchMedia("(min-width: 1024px)");
    const onKeyDown = (e) => e.key === "Escape" && onClose();
    const onResize = (e) => e.matches && onClose();

    // Thanh cuộn của trang thuộc về <html> (xem overflow-x trong globals.css)
    document.documentElement.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onResize);
    return () => {
      document.documentElement.style.overflow = "";
      document.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onResize);
    };
  }, [open, onClose]);

  const handleSearchChange = (value) => {
    setSearchTerm(value);
    if (value.trim()) {
      setFilteredProvinces(
        provinces.filter((province) =>
          province.toLowerCase().includes(value.toLowerCase()),
        ),
      );
    } else {
      setFilteredProvinces(provinces);
    }
  };

  const handleProvinceSelect = (province) => {
    onFilterChange({ province });
  };

  const handleTypeChange = (type) => {
    onFilterChange({ type });
  };

  const handlePriceRangeChange = (range) => {
    const selectedRange = priceRanges.find((r) => r.value === range);
    onFilterChange({
      priceRange: range,
      minPrice: selectedRange?.min || 0,
      maxPrice: selectedRange?.max || 999999999,
    });
  };

  const handleReset = () => {
    handleSearchChange("");
    onFilterChange({
      province: "All",
      type: "all",
      priceRange: "all",
      minPrice: 0,
      maxPrice: 999999999,
    });
  };

  return (
    <div
      id="offer-filters"
      className={`${open ? "" : "hidden"} fixed inset-0 z-100 lg:static lg:z-auto lg:block lg:shrink-0`}
    >
      {/* Nền mờ (mobile) */}
      <div
        className="absolute inset-0 bg-black/60 lg:hidden"
        onClick={onClose}
      />

      <div className="absolute inset-x-0 bottom-0 max-h-[85dvh] flex flex-col rounded-t-lg bg-white lg:static lg:block lg:max-h-none lg:w-[320px] lg:h-fit">
        {/* Header */}
        <div className="bg-primary p-2.5 pl-4 lg:pl-2.5 rounded-t-lg text-white flex justify-between items-center">
          <h2 className="font-medium text-lg flex items-center gap-2">
            Bộ lọc tìm kiếm
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bộ lọc"
            className="lg:hidden p-2"
          >
            <X size={22} />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 lg:p-5 space-y-8 lg:overflow-visible lg:border lg:border-primary lg:rounded-b-lg">
          {/* 1. Loại dịch vụ */}
          <div>
            <h3 className="text-[20px] font-medium text-text-primary mb-4 flex items-center gap-2">
              <span className="w-1 h-6.5 bg-secondary "></span>
              Loại dịch vụ
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {serviceTypes.map((type) => (
                <button
                  key={type.value}
                  onClick={() => handleTypeChange(type.value)}
                  className={`flex items-center gap-2 p-2.5 rounded-xl text-[13px] font-medium transition-all duration-200 text-left ${
                    selectedType === type.value
                      ? "text-primary border-b-2 border-primary pb-2"
                      : "text-gray-600 hover:text-black border-b-2 border-transparent"
                  }`}
                >
                  {type.icon && (
                    <div className="relative w-5 h-5 shrink-0">
                      <Image
                        src={type.icon}
                        alt={type.label}
                        fill
                        className="object-contain"
                        style={{
                          filter:
                            selectedType === type.value
                              ? "invert(16%) sepia(92%) saturate(4636%) hue-rotate(358deg) brightness(87%) contrast(96%)"
                              : "grayscale(100%) opacity(0.7)",
                        }}
                      />
                    </div>
                  )}
                  <span className="truncate">{type.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 2. Địa điểm */}
          <div>
            <h3 className="text-[20px] font-medium text-text-primary mb-4 flex items-center gap-2">
              <span className="w-1 h-6.5 bg-secondary "></span>
              Địa điểm
            </h3>
            <div className="relative mb-3">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
              />
              <input
                type="text"
                placeholder="Nhập tỉnh thành..."
                value={searchTerm}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-md text-base lg:text-sm focus:bg-white focus:ring-2 focus:ring-secondary outline-none transition-all"
              />
            </div>

            {selectedProvince !== "All" && (
              <div className="mb-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary text-white rounded-lg text-xs font-medium">
                  {selectedProvince}
                  <button
                    onClick={() => handleProvinceSelect("All")}
                    aria-label={`Bỏ chọn ${selectedProvince}`}
                    className="p-1.5 -m-1.5 hover:text-secondary"
                  >
                    <X size={14} />
                  </button>
                </span>
              </div>
            )}

            {(searchTerm || selectedProvince === "All") && (
              <div className="max-h-37.5 overflow-y-auto pr-2 custom-scrollbar">
                <div className="space-y-1">
                  {filteredProvinces.slice(0, 10).map((province) => (
                    <button
                      key={province}
                      onClick={() => handleProvinceSelect(province)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${
                        selectedProvince === province
                          ? "bg-gray-50 text-primary font-bold"
                          : "hover:bg-gray-50 text-text-secondary"
                      }`}
                    >
                      {province}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 3. Khoảng giá */}
          <div>
            <h3 className="text-[20px] font-medium text-text-primary mb-4 flex items-center gap-2">
              <span className="w-1 h-6.5 bg-secondary "></span>
              Mức giá mong muốn
            </h3>
            <div className="space-y-2">
              {priceRanges.map((range) => (
                <button
                  key={range.value}
                  onClick={() => handlePriceRangeChange(range.value)}
                  className={`w-full text-left px-4 py-2.5 rounded-xl text-sm transition-all border ${
                    selectedPriceRange === range.value
                      ? "bg-primary border-primary text-white font-bold shadow-md"
                      : "bg-white border-gray-200 text-text-primary hover:bg-gray-50"
                  }`}
                >
                  {range.label}
                </button>
              ))}
            </div>
          </div>

          {/* Nút Xóa bộ lọc */}
          <div className="pt-4 border-t border-gray-100">
            <button
              onClick={handleReset}
              className="w-full py-3 text-sm font-bold text-text-secondary hover:text-red-500  transition-colors flex items-center justify-center gap-2"
            >
              Làm mới bộ lọc
            </button>
          </div>
        </div>

        {/* Nút xem kết quả (mobile) */}
        <div className="lg:hidden p-4 border-t border-gray-200">
          <button
            type="button"
            onClick={onClose}
            className="w-full h-12 rounded-md bg-primary text-white font-bold"
          >
            Xem {resultCount} ưu đãi
          </button>
        </div>
      </div>
    </div>
  );
}
