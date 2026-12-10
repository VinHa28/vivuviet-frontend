import AdminProviders from "@/components/admin/AdminProviders";

export const metadata = {
  title: {
    default: "Quản trị",
    template: "%s | VivuViet Admin",
  },
  // Trang quản trị không được index
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }) {
  return <AdminProviders>{children}</AdminProviders>;
}
