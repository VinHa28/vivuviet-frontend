"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { App, Avatar, Table } from "antd";
import { FileText, Globe, Layout, UserCheck } from "lucide-react";
import { getAdminStats, getAllPartners } from "@/services/adminService";
import PageHeader from "@/components/admin/PageHeader";
import PartnerActions from "@/components/admin/PartnerActions";
import { TierTag } from "@/components/admin/StatusTag";
import { formatDate } from "@/components/admin/constants";

const EMPTY_STATS = {
  activeProvinces: 0,
  publishedDestinations: 0,
  posts: { total: 0, pending: 0 },
  services: { total: 0, pending: 0 },
  users: { total: 0, pending: 0 },
};

function StatCard({ title, value, sub, href, icon, tone }) {
  return (
    <Link
      href={href}
      className="block bg-white p-4 lg:p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
    >
      <div className="flex justify-between items-start">
        <div>
          <p className="text-[11px] text-gray-400 uppercase font-bold tracking-wider">
            {title}
          </p>
          <p className="text-3xl font-bold text-text-primary mt-1">{value}</p>
          <p className="text-[12px] text-gray-500 mt-1">{sub}</p>
        </div>
        <div className={`p-3 rounded-lg ${tone}`}>{icon}</div>
      </div>
    </Link>
  );
}

export default function AdminDashboardPage() {
  const { message } = App.useApp();
  const [stats, setStats] = useState(EMPTY_STATS);
  const [pendingPartners, setPendingPartners] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsData, partners] = await Promise.all([
        getAdminStats(),
        getAllPartners(),
      ]);
      setStats({ ...EMPTY_STATS, ...statsData });
      setPendingPartners(partners.filter((p) => p.status === "pending"));
    } catch (error) {
      message.error(error.message || "Không thể tải dữ liệu tổng quan");
    } finally {
      setLoading(false);
    }
  }, [message]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const columns = [
    {
      title: "Đối tác",
      key: "businessName",
      render: (_, record) => (
        <div className="flex items-center gap-3">
          <Avatar src={record.logo} shape="square" size={40}>
            {record.businessName?.[0]}
          </Avatar>
          <div>
            <div className="font-semibold">{record.businessName}</div>
            <div className="text-xs text-gray-500">{record.email}</div>
          </div>
        </div>
      ),
    },
    {
      title: "Gói",
      dataIndex: "partnerTier",
      render: (tier) => <TierTag tier={tier} />,
    },
    { title: "Số điện thoại", dataIndex: "phone" },
    {
      title: "Ngày đăng ký",
      dataIndex: "createdAt",
      render: formatDate,
    },
    {
      title: "Thao tác",
      key: "action",
      render: (_, record) => (
        <PartnerActions partner={record} onChanged={fetchData} />
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Tổng quan" description="Tình hình hệ thống VivuViet" />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-6 mb-6 lg:mb-10">
        <StatCard
          title="Đối tác đang hoạt động"
          value={stats.users.total}
          sub={`${stats.users.pending} đang chờ duyệt`}
          href="/admin/partners"
          icon={<UserCheck className="text-blue-500" />}
          tone="bg-blue-50"
        />
        <StatCard
          title="Dịch vụ đã duyệt"
          value={stats.services.total}
          sub={`${stats.services.pending} chờ duyệt`}
          href="/admin/services"
          icon={<Layout className="text-amber-500" />}
          tone="bg-amber-50"
        />
        <StatCard
          title="Bài viết đã duyệt"
          value={stats.posts.total}
          sub={`${stats.posts.pending} chờ duyệt`}
          href="/admin/posts"
          icon={<FileText className="text-red-500" />}
          tone="bg-red-50"
        />
        <StatCard
          title="Điểm đến đã đăng"
          value={stats.publishedDestinations}
          sub={`${stats.activeProvinces} tỉnh thành đang hiển thị`}
          href="/admin/destinations"
          icon={<Globe className="text-green-500" />}
          tone="bg-green-50"
        />
      </div>

      <section className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 lg:p-6 border-b border-gray-50 flex flex-wrap gap-x-4 gap-y-1 justify-between items-center">
          <h2 className="font-bold text-lg m-0">Đối tác chờ duyệt</h2>
          <Link href="/admin/partners" className="text-sm">
            Xem tất cả đối tác →
          </Link>
        </div>
        <Table
          rowKey="_id"
          columns={columns}
          dataSource={pendingPartners}
          loading={loading}
          pagination={{ pageSize: 8, hideOnSinglePage: true }}
          locale={{ emptyText: "Không có đối tác nào đang chờ duyệt" }}
          scroll={{ x: 800 }}
        />
      </section>
    </>
  );
}
