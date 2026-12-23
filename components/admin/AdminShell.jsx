"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Avatar, Button, Drawer, Grid, Spin } from "antd";
import {
  BarChart2,
  Briefcase,
  CalendarDays,
  ExternalLink,
  FileText,
  Home,
  Landmark,
  LogOut,
  MapPin,
  Menu,
  Users,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { logout } from "@/services/authService";
import NotificationBell from "./NotificationBell";

const MENU = [
  { href: "/admin", label: "Tổng quan", icon: Home, exact: true },
  { href: "/admin/partners", label: "Đối tác", icon: Users },
  { href: "/admin/services", label: "Dịch vụ", icon: Briefcase },
  { href: "/admin/posts", label: "Bài viết", icon: FileText },
  { href: "/admin/provinces", label: "Tỉnh/thành", icon: MapPin },
  { href: "/admin/destinations", label: "Điểm đến", icon: Landmark },
  { href: "/admin/events", label: "Sự kiện", icon: CalendarDays },
  { href: "/admin/stats", label: "Thống kê", icon: BarChart2 },
];

/** Logo, menu và nút đăng xuất: dùng chung cho sidebar (desktop) và ngăn kéo (mobile) */
function SidebarContent({ pathname, onNavigate }) {
  return (
    <>
      <Link href="/admin" onClick={onNavigate} className="mb-10 px-2 block">
        <span className="text-primary text-[40px] font-script-1 leading-none">
          VivuViet
        </span>
        <span className="block text-xs font-semibold uppercase tracking-widest text-text-secondary">
          Quản trị
        </span>
      </Link>

      <nav className="flex-1 space-y-1">
        {MENU.map(({ href, label, icon: Icon, exact }) => {
          const active = exact
            ? pathname === href
            : pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-md transition-all duration-200 ${
                active
                  ? "bg-primary text-white shadow-lg"
                  : "text-[#848484] hover:bg-secondary hover:text-primary"
              }`}
            >
              <Icon size={20} />
              <span className="font-medium text-sm">{label}</span>
            </Link>
          );
        })}
      </nav>

      <a
        href="/"
        target="_blank"
        rel="noreferrer"
        className="flex items-center gap-4 px-4 py-3 text-[#848484] hover:text-primary transition-colors"
      >
        <ExternalLink size={20} />
        <span className="font-medium text-sm">Xem trang web</span>
      </a>
      <button
        type="button"
        onClick={() => logout("/admin/login")}
        className="flex items-center gap-4 px-4 py-3 text-[#848484] hover:text-primary transition-colors cursor-pointer"
      >
        <LogOut size={20} />
        <span className="font-medium text-sm">Đăng xuất</span>
      </button>
    </>
  );
}

/**
 * Khung trang quản trị: kiểm tra quyền admin, sidebar và thanh trên cùng.
 * Dưới 1024px (lg) sidebar được thay bằng ngăn kéo mở từ nút menu.
 * Kiểm tra ở client chỉ để điều hướng; quyền thật được backend kiểm tra
 * (protect + adminOnly) trên mọi API /admin.
 */
export default function AdminShell({ children }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const isAdmin = user?.role === "admin";
  const isDesktop = Grid.useBreakpoint().lg;
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!loading && !isAdmin) router.replace("/admin/login");
  }, [loading, isAdmin, router]);

  if (loading || !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F9FAFE]">
      <aside className="hidden lg:flex w-64 h-screen bg-white flex-col p-6 border-r border-gray-100 shadow-sm fixed left-0 top-0">
        <SidebarContent pathname={pathname} />
      </aside>

      <Drawer
        placement="left"
        size={280}
        open={menuOpen && !isDesktop}
        onClose={() => setMenuOpen(false)}
        closable={false}
        aria-label="Menu quản trị"
        styles={{ body: { padding: 24 } }}
      >
        <div className="flex flex-col min-h-full">
          <SidebarContent pathname={pathname} onNavigate={() => setMenuOpen(false)} />
        </div>
      </Drawer>

      <div className="lg:ml-64 flex-1 min-w-0">
        <header className="flex justify-end items-center gap-4 px-4 pt-4 lg:px-8 lg:pt-6">
          <div className="lg:hidden mr-auto">
            <Button
              icon={<Menu size={20} />}
              aria-label="Mở menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(true)}
            />
          </div>
          {/* Dưới lg chuông nằm sát mép phải để khung thông báo không tràn mép trái */}
          <div className="order-last lg:order-none">
            <NotificationBell />
          </div>
          <div className="flex items-center gap-3 bg-white p-1.5 sm:pr-4 rounded-lg shadow-sm border border-gray-100">
            <Avatar src={user.logo} className="bg-primary">
              {user.email?.[0]?.toUpperCase()}
            </Avatar>
            <div className="hidden sm:block text-xs">
              <p className="font-bold m-0">{user.email}</p>
              <p className="text-gray-400 m-0">Quản trị viên</p>
            </div>
          </div>
        </header>
        <main className="p-4 lg:p-8 lg:pt-6">{children}</main>
      </div>
    </div>
  );
}
