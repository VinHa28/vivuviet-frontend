import AdminShell from "@/components/admin/AdminShell";

// (panel) gom các trang cần đăng nhập admin; /admin/login nằm ngoài nhóm này.
export default function AdminPanelLayout({ children }) {
  return <AdminShell>{children}</AdminShell>;
}
