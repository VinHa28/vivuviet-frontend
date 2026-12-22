"use client";

import Link from "next/link";
import Image from "next/image";
import Button from "@/components/ui/Button";
import { Check, X, Crown } from "lucide-react";
import { useState } from "react";
import PartnerRegistrationModal from "@/components/auth/PartnerRegistrationModal";
import { useAuth } from "@/contexts/AuthContext";
import { plans } from "@/mock/constants";

export default function AboutClient() {
    const { user } = useAuth();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedTier, setSelectedTier] = useState("basic");

    // Get current partner tier from user
    const currentPartnerTier = user?.partnerTier || null;
    const isPartner = user?.role === "partner" && user?.isPartnerActive;

    const handleRegisterClick = (tier) => {
        setSelectedTier(tier);
        setIsModalOpen(true);
    };

    return (
        <div className="bg-white overflow-hidden">
            {/* HERO – Statement + Images */}
            <section className="lg:min-h-[90vh] flex items-center px-4 md:px-8 lg:px-20 py-10 lg:py-0">
                <div className="w-full lg:w-auto grid lg:grid-cols-2 gap-10 lg:gap-20 items-center max-w-350 mx-auto">
                    {/* Text */}
                    <div>
                        <h1 className="text-[30px] sm:text-[40px] lg:text-[50px] leading-tight font-semibold text-text-primary">
                            Chúng tôi không chỉ
                            <br />
                            <span className="font-script-1 text-secondary text-[42px] sm:text-[56px] lg:text-[72px]">
                                giới thiệu điểm đến
                            </span>
                            <br />
                            mà kể lại những hành trình
                        </h1>

                        <p className="mt-5 lg:mt-8 text-base lg:text-[18px] text-text-secondary max-w-[520px]">
                            VivuViet được sinh ra từ mong muốn giúp bạn cảm nhận Việt Nam bằng
                            tất cả giác quan — chậm rãi, chân thực và đầy cảm xúc.
                        </p>
                    </div>

                    {/* Image collage */}
                    <div className="relative h-[320px] sm:h-[440px] lg:h-[520px]">
                        <div className="absolute top-0 left-0 w-[65%] h-[70%] rounded-3xl overflow-hidden shadow-lg">
                            <Image
                                src="/images/about_1.jpg"
                                sizes="(max-width: 768px) 100vw, 50vw"
                                alt="Phong cảnh thiên nhiên Việt Nam"
                                fill
                                priority
                                className="object-cover"
                            />
                        </div>

                        <div className="absolute bottom-0 right-0 w-[55%] h-[60%] rounded-3xl overflow-hidden shadow-xl">
                            <Image
                                src="/images/about_2.jpg"
                                alt="Nét văn hoá truyền thống Việt Nam"
                                fill
                                sizes="(max-width: 768px) 100vw, 50vw"
                                className="object-cover"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* PARTNER OFFERS SECTION - Thay thế Image Strip */}
            <section className="py-12 lg:py-30">
                <div className="max-w-350 mx-auto px-4 md:px-8 lg:px-20">
                    <div className="mb-10 lg:mb-12">
                        <h2 className="text-[28px] lg:text-[42px] font-semibold text-text-primary">
                            Ưu đãi đối tác VivuViet
                        </h2>
                        <p className="text-text-secondary mt-2">
                            Đồng hành cùng chúng tôi để lan tỏa vẻ đẹp Việt Nam.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-lg lg:max-w-none mx-auto">
                        {plans.map((plan, index) => {
                            const isCurrentPlan =
                                isPartner && currentPartnerTier === plan.tier;

                            return (
                                <div
                                    key={index}
                                    className={`relative p-6 lg:p-8 rounded-3xl bg-white border transition-all duration-300 hover:shadow-2xl ${isCurrentPlan
                                        ? "border-green-500 ring-2 ring-green-500 shadow-lg"
                                        : plan.popular
                                            ? "border-secondary ring-1 ring-secondary"
                                            : "border-gray-100 shadow-sm"
                                        }`}
                                >
                                    {isCurrentPlan && (
                                        <span className="absolute -top-4 left-1/2 -translate-x-1/2 bg-green-500 text-white px-4 py-1 rounded-full text-sm font-medium flex items-center gap-1.5 whitespace-nowrap">
                                            <Crown size={14} />
                                            ĐANG SỬ DỤNG
                                        </span>
                                    )}

                                    {!isCurrentPlan && plan.popular && (
                                        <span className="absolute -top-4 left-1/2 -translate-x-1/2 bg-secondary text-white px-4 py-1 rounded-full text-sm font-medium whitespace-nowrap">
                                            LỰA CHỌN TỐI ƯU
                                        </span>
                                    )}

                                    <h3 className="text-xl font-bold text-text-primary">
                                        {plan.name}
                                    </h3>
                                    <div className="mt-4 mb-8">
                                        <span className="text-3xl font-bold text-secondary">
                                            {plan.price}
                                        </span>
                                        {plan.price.includes("đ") && (
                                            <span className="text-text-secondary"> / tháng</span>
                                        )}
                                    </div>

                                    <ul className="space-y-4 mb-8">
                                        {plan.features.map((feature, fIndex) => (
                                            <li
                                                key={fIndex}
                                                className="flex items-start gap-3 text-[15px]"
                                            >
                                                {feature.status ? (
                                                    <Check className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                                                ) : (
                                                    <X className="w-5 h-5 text-gray-300 shrink-0 mt-0.5" />
                                                )}
                                                <span
                                                    className={
                                                        feature.status
                                                            ? "text-text-primary"
                                                            : "text-gray-400"
                                                    }
                                                >
                                                    {feature.text}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>

                                    <button
                                        onClick={() => handleRegisterClick(plan.tier)}
                                        disabled={isCurrentPlan}
                                        className={`w-full py-4 rounded-xl font-semibold transition-colors ${isCurrentPlan
                                            ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                                            : plan.popular
                                                ? "bg-secondary text-white hover:bg-secondary/90"
                                                : "bg-gray-100 text-text-primary hover:bg-gray-200"
                                            }`}
                                    >
                                        {isCurrentPlan ? "Gói hiện tại" : plan.cta}
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Registration Modal */}
            <PartnerRegistrationModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                selectedTier={selectedTier}
            />

            {/* STORY – Text + Tall Image */}
            <section className="px-4 md:px-8 lg:px-20 pb-16 lg:pb-35">
                <div className="grid lg:grid-cols-2 gap-8 lg:gap-20 max-w-300 mx-auto items-center">
                    <div>
                        <p className="text-base lg:text-[18px] text-text-secondary leading-loose">
                            Việt Nam không chỉ là những danh lam thắng cảnh.
                            <br />
                            Đó là buổi sáng yên bình bên bờ biển, là mùi khói bếp, là nhịp
                            sống chậm rãi trong những con phố nhỏ.
                        </p>

                        <p className="mt-5 lg:mt-8 text-base lg:text-[18px] text-text-secondary leading-loose">
                            VivuViet mong muốn lưu giữ những khoảnh khắc đó — để mỗi chuyến đi
                            không chỉ là “đã đến”, mà là “đã cảm nhận”.
                        </p>
                    </div>

                    <div className="relative h-[300px] sm:h-[420px] lg:h-[520px] rounded-3xl overflow-hidden shadow-lg">
                        <Image
                            src="/images/about_story.jpg"
                            alt="Vietnam daily life"
                            fill
                            sizes="(max-width: 768px) 100vw, 50vw"
                            className="object-cover"
                        />
                    </div>
                </div>
            </section>

            {/* BRAND VALUES */}
            <section className="relative py-16 lg:py-[140px]">
                <div className="absolute inset-0">
                    <Image
                        src="/images/about_3.jpg"
                        alt=""
                        sizes="100vw"
                        fill
                        className="object-cover opacity-[0.08]"
                    />
                </div>

                <div className="relative max-w-[1200px] mx-auto grid lg:grid-cols-2 gap-10 lg:gap-[80px] px-4 md:px-8 lg:px-[80px]">
                    <div>
                        <h2 className="lg:mt-4 text-[30px] lg:text-[42px] font-semibold text-text-primary leading-tight">
                            Điều làm nên
                            <br />
                            <span className="font-script-1 text-secondary text-[44px] lg:text-[56px]">
                                VivuViet
                            </span>
                        </h2>

                        <p className="mt-4 lg:mt-6 text-text-secondary max-w-[420px] leading-relaxed">
                            Chúng tôi tin rằng du lịch không chỉ là đi — mà là cảm, là hiểu và
                            là kết nối với nơi mình đặt chân đến.
                        </p>
                    </div>

                    <div className="space-y-4 lg:space-y-[32px]">
                        {[
                            {
                                id: "01",
                                title: "Chân thực",
                                desc: "Không tô vẽ quá mức — chỉ là Việt Nam như chính nó vốn có.",
                            },
                            {
                                id: "02",
                                title: "Cảm xúc",
                                desc: "Những khoảnh khắc nhỏ nhưng đủ để bạn nhớ rất lâu.",
                            },
                            {
                                id: "03",
                                title: "Tôn trọng",
                                desc: "Thiên nhiên, văn hoá và cộng đồng địa phương.",
                            },
                        ].map((item, i) => (
                            <div
                                key={item.id}
                                className={`bg-white p-5 lg:p-[32px] rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300 ${i % 2 === 0 ? "lg:translate-x-[40px]" : ""
                                    }`}
                            >
                                <span className="text-secondary text-[14px] font-medium">
                                    {item.id}
                                </span>
                                <h3 className="mt-2 text-[22px] font-semibold text-text-primary">
                                    {item.title}
                                </h3>
                                <p className="mt-3 text-text-secondary leading-relaxed">
                                    {item.desc}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* FINAL CTA – Image Focus */}
            <section className="relative h-[400px] lg:h-[520px] flex items-center px-4 md:px-8 lg:px-[80px]">
                <Image
                    src="/images/about_cta.jpg"
                    alt="Hành trình khám phá Việt Nam"
                    sizes="100vw"
                    fill
                    className="object-cover"
                />
                <div className="absolute inset-0 bg-black/40" />

                <div className="relative max-w-[800px] text-white">
                    <h2 className="text-[28px] lg:text-[40px] leading-snug lg:leading-normal font-semibold">
                        Việt Nam vẫn đang chờ bạn khám phá
                    </h2>

                    <p className="mt-4 max-w-[520px] text-white/90">
                        VivuViet không hứa mang đến chuyến đi hoàn hảo — nhưng hứa đồng hành
                        cùng bạn trên những hành trình đáng nhớ.
                    </p>

                    <div className="mt-8">
                        <Link href="/#explore">
                            <Button variant="light">Khám phá điểm đến</Button>
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}
