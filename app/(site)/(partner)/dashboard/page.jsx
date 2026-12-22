"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Grid, Layout, Card, Spin, Tabs, message } from "antd";
import {
  ShoppingOutlined,
  FileTextOutlined,
  UserOutlined,
} from "@ant-design/icons";

import { useAuth } from "@/contexts/AuthContext";
import { getPartnerDashboard } from "@/services/userService";
import ServicesTab from "@/components/partner-dashboard/ServicesTab";
import PostsTab from "@/components/partner-dashboard/PostsTab";
import ProfileTab from "@/components/partner-dashboard/ProfileTab";
import DashboardStats from "@/components/partner-dashboard/DashboardStats";

const { Content } = Layout;

// Thông báo theo trạng thái hồ sơ; partner chưa active không tạo được dịch vụ/bài viết
const STATUS_ALERT = {
  pending: {
    type: "info",
    message: "Hồ sơ đang chờ duyệt",
    description:
      "Bạn có thể xem và chỉnh sửa hồ sơ. Đăng dịch vụ, bài viết sẽ mở sau khi quản trị viên phê duyệt.",
  },
  rejected: {
    type: "error",
    message: "Hồ sơ chưa được phê duyệt",
  },
  inactive: {
    type: "warning",
    message: "Tài khoản đang bị tạm dừng",
  },
};

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading, setShowLoginModal } = useAuth();
  const [data, setData] = useState(null);
  const [activeTab, setActiveTab] = useState("1");
  const isMobile = Grid.useBreakpoint().md === false;

  // Chưa đăng nhập -> về trang chủ và mở modal đăng nhập; admin -> trang quản trị
  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setShowLoginModal(true);
      router.replace("/");
    } else if (user.role === "admin") {
      router.replace("/admin");
    }
  }, [authLoading, user, router, setShowLoginModal]);

  const fetchData = useCallback(async () => {
    try {
      const res = await getPartnerDashboard();
      setData(res.data);
    } catch (err) {
      console.error(err);
      message.error(err.message || "Không thể tải dashboard");
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (user?.role === "partner") fetchData();
  }, [user, fetchData]);

  if (!data) {
    return (
      <div className="flex justify-center py-24">
        <Spin size="large" />
      </div>
    );
  }

  const { stats, profile } = data;
  const alert = STATUS_ALERT[profile?.status];

  const tabItems = [
    {
      key: "1",
      label: (
        <span>
          <ShoppingOutlined /> Dịch vụ của tôi
        </span>
      ),
      children: <ServicesTab />,
    },
  ];

  // chỉ thêm tab bài viết nếu là premium
  if (profile?.partnerTier === "premium") {
    tabItems.push({
      key: "2",
      label: (
        <span>
          <FileTextOutlined /> Bài viết
        </span>
      ),
      children: <PostsTab />,
    });
  }

  tabItems.push({
    key: "3",
    label: (
      <span>
        <UserOutlined /> Hồ sơ đối tác
      </span>
    ),
    children: <ProfileTab profile={profile} onUpdated={fetchData} />,
  });

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Content
        className="p-4! lg:p-8!"
        style={{
          margin: "0",
          background: "#fff",
        }}
      >
        {alert && (
          <Alert
            className="mb-6"
            showIcon
            type={alert.type}
            message={alert.message}
            description={
              alert.description ||
              (profile.rejectionReason
                ? `Lý do: ${profile.rejectionReason}`
                : "Vui lòng liên hệ VivuViet để được hỗ trợ.")
            }
          />
        )}

        <DashboardStats stats={stats} profile={profile} />

        <Card className="w-full lg:mt-8! [&>.ant-card-body]:p-3! lg:[&>.ant-card-body]:p-6!">
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            items={tabItems}
            tabBarGutter={isMobile ? 14 : undefined}
          />
        </Card>
      </Content>
    </Layout>
  );
}
