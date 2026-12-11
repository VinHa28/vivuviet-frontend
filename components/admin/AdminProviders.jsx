"use client";

import { App, ConfigProvider } from "antd";
import viVN from "antd/locale/vi_VN";

// Màu thương hiệu giống site công khai (globals.css: --color-primary)
const theme = {
  token: {
    colorPrimary: "#a5190e",
    colorLink: "#a5190e",
    borderRadius: 8,
    fontFamily: "var(--font-montserrat), system-ui, sans-serif",
  },
};

/**
 * ConfigProvider + App của antd cho khu vực /admin.
 * Dùng `App.useApp()` trong trang để lấy message/modal theo đúng theme
 * (thay cho `message.success` tĩnh).
 */
export default function AdminProviders({ children }) {
  return (
    <ConfigProvider theme={theme} locale={viVN}>
      <App>{children}</App>
    </ConfigProvider>
  );
}
