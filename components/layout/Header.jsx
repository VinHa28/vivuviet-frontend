"use client";

import Logo from "@/components/ui/Logo";
import { User, LogOut, LayoutDashboard, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React, { useEffect, useState, useRef } from "react";
import { logout } from "@/services/authService";
import { useAuth } from "@/contexts/AuthContext";
import Image from "next/image";

const navItems = [
  { label: "Sống trọn Việt Nam", url: "/" },
  { label: "Ưu đãi du lịch", url: "/offers" },
  { label: "Về chúng tôi", url: "/about" },
];

const navLinkColor = ({ url }, pathname) => {
  if (url === "/") return pathname === "/" ? "text-primary" : "text-secondary";
  return pathname.startsWith(url)
    ? "text-primary font-bold"
    : "text-text-primary hover:text-primary";
};

/** Tên, email, vai trò và trạng thái duyệt của tài khoản đang đăng nhập. */
function AccountInfo({ user }) {
  return (
    <div className="px-4 py-3 border-b border-gray-100">
      <p className="text-sm font-semibold text-text-primary truncate">
        {user.businessName || "Tài khoản"}
      </p>
      <p className="text-xs text-text-secondary truncate">{user.email}</p>
      <div className="mt-1 flex items-center gap-2">
        <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-medium">
          {user.role === "admin" ? "Quản trị" : "Đối tác"}
        </span>
        {user.role !== "admin" &&
          (user.isPartnerActive ? (
            <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-medium">
              Đã duyệt
            </span>
          ) : user.status === "rejected" || user.status === "inactive" ? (
            <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-medium">
              {user.status === "rejected" ? "Bị từ chối" : "Tạm dừng"}
            </span>
          ) : (
            <span className="text-xs px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700 font-medium">
              Chờ duyệt
            </span>
          ))}
      </div>
    </div>
  );
}

/** Các mục tài khoản, dùng chung cho dropdown (desktop) và menu mobile. */
function AccountMenu({ user, onNavigate, onLogin, onLogout }) {
  if (!user) {
    return (
      <button
        type="button"
        onClick={onLogin}
        className="cursor-pointer flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors w-full text-left"
      >
        <User size={18} className="text-secondary" />
        <span className="text-sm font-medium text-text-primary">Đăng nhập</span>
      </button>
    );
  }

  const isAdmin = user.role === "admin";

  return (
    <>
      <AccountInfo user={user} />
      <Link
        href={isAdmin ? "/admin" : "/dashboard"}
        onClick={onNavigate}
        className="flex items-center gap-3 px-4 py-3 lg:py-2 hover:bg-gray-50 transition-colors"
      >
        <LayoutDashboard size={18} className="text-gray-600" />
        <span className="text-sm text-text-primary">
          {isAdmin ? "Trang quản trị" : "Dashboard"}
        </span>
      </Link>
      <button
        type="button"
        onClick={onLogout}
        className="cursor-pointer w-full flex items-center gap-3 px-4 py-3 lg:py-2 hover:bg-red-50 transition-colors text-left"
      >
        <LogOut size={18} className="text-red-600" />
        <span className="text-sm text-red-600 font-medium">Đăng xuất</span>
      </button>
    </>
  );
}

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const { user: currentUser, setUser, setShowLoginModal } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const menuRef = useRef(null);
  const buttonRef = useRef(null);
  const headerRef = useRef(null);

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target)
      ) {
        setShowUserMenu(false);
      }
    };

    if (showUserMenu) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showUserMenu]);

  // Đóng menu mobile khi bấm ra ngoài header hoặc nhấn Escape
  useEffect(() => {
    if (!showMobileMenu) return;

    const handlePointerDown = (event) => {
      if (!headerRef.current?.contains(event.target)) setShowMobileMenu(false);
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setShowMobileMenu(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [showMobileMenu]);

  const closeMenus = () => {
    setShowUserMenu(false);
    setShowMobileMenu(false);
  };

  const handleLogout = () => {
    logout();
    setUser(null);
    closeMenus();
    router.push("/");
  };

  const handleLogin = () => {
    closeMenus();
    setShowLoginModal(true);
  };
  if (!mounted) return null;

  const accountMenu = (
    <AccountMenu
      user={currentUser}
      onNavigate={closeMenus}
      onLogin={handleLogin}
      onLogout={handleLogout}
    />
  );

  return (
    <header
      ref={headerRef}
      className={`
        fixed top-0 left-0 w-full z-50 h-16 lg:h-22.5
        transition-all duration-500
        ${isScrolled ? "bg-white/70 backdrop-blur-md shadow-sm" : "bg-white"}
      `}
    >
      <div className="max-w-292.5 mx-auto w-full h-full flex justify-between items-center px-4">
        <Logo />

        {/* Desktop */}
        <nav className="hidden lg:flex items-center gap-8">
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.url}
              className={`font-primary font-medium text-[16px] transition-colors ${navLinkColor(item, pathname)}`}
            >
              {item.label}
            </Link>
          ))}

          {/* User Menu or Login */}
          <div className="relative">
            <button
              ref={buttonRef}
              onClick={() => setShowUserMenu(!showUserMenu)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full transition-colors cursor-pointer ${
                currentUser ? "hover:bg-gray-200" : ""
              }`}
            >
              {currentUser ? (
                <>
                  <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-white font-semibold">
                    {currentUser.email?.[0]?.toUpperCase() || "U"}
                  </div>
                  <span className="text-sm font-medium text-text-primary max-w-30 truncate">
                    {currentUser.businessName || currentUser.email}
                  </span>
                </>
              ) : (
                <Image
                  src={"/icons/menu.svg"}
                  alt="Menu"
                  className="w-5 h-5"
                  width={20}
                  height={20}
                />
              )}
            </button>

            {/* Dropdown Menu */}
            {showUserMenu && (
              <div
                ref={menuRef}
                className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-xl border border-gray-200 py-2"
              >
                {accountMenu}
              </div>
            )}
          </div>
        </nav>

        {/* Mobile + tablet */}
        <button
          type="button"
          onClick={() => setShowMobileMenu((open) => !open)}
          aria-label={showMobileMenu ? "Đóng menu" : "Mở menu"}
          aria-expanded={showMobileMenu}
          aria-controls="mobile-menu"
          className="lg:hidden -mr-2 w-11 h-11 flex items-center justify-center text-text-primary cursor-pointer"
        >
          {showMobileMenu ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {showMobileMenu && (
        <div
          id="mobile-menu"
          className="lg:hidden absolute top-full left-0 w-full max-h-[calc(100dvh-4rem)] overflow-y-auto bg-white border-t border-gray-100 shadow-lg"
        >
          <nav className="flex flex-col py-2">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.url}
                onClick={closeMenus}
                className={`font-primary font-medium text-[16px] px-4 py-3 transition-colors ${navLinkColor(item, pathname)}`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="border-t border-gray-100 py-2">{accountMenu}</div>
        </div>
      )}
    </header>
  );
}
