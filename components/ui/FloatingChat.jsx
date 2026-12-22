"use client";

import { useState } from "react";
import { Phone, Mail, ChevronUp, MessageCircle, X } from "lucide-react";
import Link from "next/link";
import { FaFacebookMessenger } from "react-icons/fa";
import { SiZalo } from "react-icons/si";

const CONTACTS = [
  {
    title: "Gọi điện",
    href: "tel:0975432353",
    icon: <Phone size={20} aria-hidden="true" />,
  },
  {
    title: "Email",
    href: "mailto:thuydthe181836@fpt.edu.vn",
    icon: <Mail size={20} aria-hidden="true" />,
  },
  {
    title: "Chat Zalo",
    href: "https://zalo.me/0975432353",
    external: true,
    icon: <SiZalo size={22} aria-hidden="true" />,
  },
  {
    title: "Chat Facebook",
    href: "https://www.facebook.com/profile.php?id=61586817304762",
    external: true,
    icon: <FaFacebookMessenger size={22} aria-hidden="true" />,
  },
];

const buttonClass =
  "w-12 h-12 rounded-full bg-[#a5190e] text-white flex items-center justify-center shadow-lg hover:scale-105 transition cursor-pointer";

export default function FloatingChat() {
  // Dưới lg các nút gom sau một nút mở/đóng để không che nội dung; từ lg luôn hiện đủ
  const [open, setOpen] = useState(false);

  const scrollToTop = () => {
    setOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="fixed right-4 bottom-4 lg:right-5 lg:bottom-5 z-40 lg:z-50 flex flex-col gap-3">
      <div
        id="floating-contacts"
        className={`${open ? "flex" : "hidden"} lg:flex flex-col gap-3`}
      >
        {CONTACTS.map(({ title, href, external, icon }) => (
          <Link
            key={title}
            href={href}
            target={external ? "_blank" : undefined}
            className={buttonClass}
            title={title}
            aria-label={title}
          >
            {icon}
          </Link>
        ))}
        <button
          type="button"
          onClick={scrollToTop}
          className={buttonClass}
          title="Lên đầu trang"
          aria-label="Lên đầu trang"
        >
          <ChevronUp size={20} aria-hidden="true" />
        </button>
      </div>

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className={`${buttonClass} lg:hidden`}
        aria-label={open ? "Đóng liên hệ" : "Mở liên hệ"}
        aria-expanded={open}
        aria-controls="floating-contacts"
      >
        {open ? <X size={22} aria-hidden="true" /> : <MessageCircle size={22} aria-hidden="true" />}
      </button>
    </div>
  );
}
