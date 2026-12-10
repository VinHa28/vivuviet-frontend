import { Alex_Brush, Island_Moments, Montserrat } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";
import { Toaster } from "react-hot-toast";
import { GoogleAnalytics } from "@next/third-parties/google";

const montserrat = Montserrat({
  subsets: ["latin", "vietnamese"], // Thêm vietnamese để hiển thị tiếng Việt chuẩn
  variable: "--font-montserrat",
  display: "swap",
});

const alexBrush = Alex_Brush({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-alex-brush",
  display: "swap",
});

const islandMoments = Island_Moments({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-island-moments",
  display: "swap",
});

// 1. Cấu hình Metadata chuẩn SEO
export const metadata = {
  title: {
    default: "VivuViet - Nền tảng du lịch và trải nghiệm văn hóa Việt Nam",
    template: "%s | VivuViet", // Giúp các trang con tự động nối thêm đuôi (VD: Hà Nội | VivuViet)
  },
  description: "Khám phá vẻ đẹp Việt Nam qua từng hành trình. VivuViet cung cấp thông tin du lịch, đặt tour và trải nghiệm văn hóa bản địa đặc sắc.",
  keywords: ["du lịch Việt Nam", "văn hóa Việt Nam", "đặt tour du lịch", "VivuViet"],
  metadataBase: new URL("https://vivuviet.info.vn"),
  openGraph: {
    title: "VivuViet - Your Journey, Your Story",
    description: "Nền tảng du lịch và trải nghiệm văn hóa Việt Nam",
    url: "https://vivuviet.info.vn",
    siteName: "VivuViet",
    locale: "vi_VN",
    type: "website",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "VivuViet - Nền tảng du lịch và trải nghiệm văn hóa Việt Nam",
      },
    ],
  },
  icons: {
    icon: "/favicon.png",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({ children }) {
  return (
    // 2. Chuyển lang sang "vi" vì nội dung chính là tiếng Việt
    <html lang="vi" suppressHydrationWarning>
      <body
        className={`
          ${montserrat.variable} 
          ${alexBrush.variable} 
          ${islandMoments.variable} 
          font-sans antialiased
        `}
      >
        {/* Header/Footer nằm trong app/(site)/layout.jsx; /admin có layout riêng */}
        <AuthProvider>
          {children}
          <Toaster position="top-right" reverseOrder={false} />
        </AuthProvider>

        <GoogleAnalytics gaId="G-E8KL2FNLM1" />
      </body>
    </html>
  );
}