import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import LoginModal from "@/components/auth/LoginModal";
import FloatingChat from "@/components/ui/FloatingChat";

/**
 * Khung giao diện của site công khai + dashboard đối tác (Header, Footer, chat,
 * modal đăng nhập). Trang /admin có layout riêng nên không dùng khung này.
 * Dùng chung cho app/(site)/layout.jsx và app/not-found.jsx.
 */
export default function SiteChrome({ children }) {
  return (
    <>
      <Header />
      {/* Tối ưu SEO: dùng thẻ <main> cho nội dung chính */}
      <main className="min-h-screen pt-16 lg:pt-22.5 max-w-292.5 mx-auto">
        {children}
      </main>
      <FloatingChat />
      <Footer />
      <LoginModal />
    </>
  );
}
