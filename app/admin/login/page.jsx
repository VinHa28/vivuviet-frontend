"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { App, Button, Form, Input } from "antd";
import { Lock, Mail } from "lucide-react";
import Logo from "@/components/ui/Logo";
import { useAuth } from "@/contexts/AuthContext";
import { adminLogin } from "@/services/adminService";
import { saveSession } from "@/services/authService";

export default function AdminLoginPage() {
  const router = useRouter();
  const { message } = App.useApp();
  const { user, setUser, loading: authLoading } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  // Đã đăng nhập bằng tài khoản admin thì vào thẳng dashboard
  useEffect(() => {
    if (!authLoading && user?.role === "admin") router.replace("/admin");
  }, [authLoading, user, router]);

  const handleSubmit = async ({ email, password }) => {
    setSubmitting(true);
    try {
      const { token, user: adminUser } = await adminLogin(email.trim(), password);
      saveSession(token, adminUser);
      setUser(adminUser);
      message.success("Đăng nhập thành công");
      router.replace("/admin");
    } catch (error) {
      message.error(error.message || "Đăng nhập thất bại");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F9FAFE] flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
        <div className="flex flex-col items-center mb-8">
          <Logo />
          <h1 className="mt-4 text-xl font-bold text-text-primary">
            Đăng nhập quản trị
          </h1>
          <p className="text-sm text-text-secondary mt-1">
            Chỉ dành cho tài khoản quản trị viên
          </p>
        </div>

        <Form layout="vertical" onFinish={handleSubmit} requiredMark={false}>
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: "Vui lòng nhập email" },
              { type: "email", message: "Email không đúng định dạng" },
            ]}
          >
            <Input
              size="large"
              prefix={<Mail size={16} className="text-gray-400" />}
              placeholder="admin@vivuviet.info.vn"
              autoComplete="username"
            />
          </Form.Item>

          <Form.Item
            name="password"
            label="Mật khẩu"
            rules={[{ required: true, message: "Vui lòng nhập mật khẩu" }]}
          >
            <Input.Password
              size="large"
              prefix={<Lock size={16} className="text-gray-400" />}
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            size="large"
            block
            loading={submitting}
          >
            Đăng nhập
          </Button>
        </Form>
      </div>
    </div>
  );
}
