"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { App, Avatar, Card, Empty, Spin, Statistic, Table, Tabs, Tag } from "antd";
import { ArrowLeft, Eye, FileText, Globe, Layout, Mail, Phone } from "lucide-react";
import { getPartnerDetails } from "@/services/adminService";
import PartnerActions from "@/components/admin/PartnerActions";
import { StatusTag, TierTag } from "@/components/admin/StatusTag";
import { locationColumn } from "@/components/admin/LocationCell";
import {
  PARTNER_STATUS,
  REVIEW_STATUS,
  SERVICE_TYPES,
  formatDate,
  formatPrice,
} from "@/components/admin/constants";

export default function PartnerDetailsPage() {
  const { id } = useParams();
  const { message } = App.useApp();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      setData(await getPartnerDetails(id));
    } catch (error) {
      message.error(error.message || "Không thể tải thông tin đối tác");
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [id, message]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Spin size="large" />
      </div>
    );
  }
  if (!data) return <Empty description="Không tìm thấy đối tác" />;

  const { partner, services, posts, statistics } = data;

  const serviceColumns = [
    { title: "Tên dịch vụ", dataIndex: "name" },
    {
      title: "Loại",
      dataIndex: "type",
      render: (t) => <Tag color="blue">{SERVICE_TYPES[t] || t}</Tag>,
    },
    locationColumn,
    { title: "Giá từ", dataIndex: "priceFrom", render: formatPrice },
    {
      title: "Lượt xem",
      dataIndex: "views",
      sorter: (a, b) => (a.views || 0) - (b.views || 0),
      render: (v) => <b>{v || 0}</b>,
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      render: (s, r) => <StatusTag status={s} config={REVIEW_STATUS} reason={r.rejectionReason} />,
    },
  ];

  const postColumns = [
    { title: "Tiêu đề", dataIndex: "title" },
    locationColumn,
    { title: "Ngày gửi", dataIndex: "createdAt", render: formatDate },
    {
      title: "Trạng thái",
      dataIndex: "status",
      render: (s, r) => <StatusTag status={s} config={REVIEW_STATUS} reason={r.rejectionReason} />,
    },
  ];

  return (
    <>
      <Link href="/admin/partners" className="inline-flex items-center gap-1 text-sm mb-4">
        <ArrowLeft size={14} /> Danh sách đối tác
      </Link>

      <Card className="mb-6 shadow-sm">
        <div className="flex flex-wrap items-center gap-6">
          <Avatar src={partner.logo} shape="square" size={80}>
            {partner.businessName?.[0]}
          </Avatar>
          <div className="flex-1 min-w-[min(260px,100%)]">
            <h1 className="text-2xl font-bold flex flex-wrap items-center gap-2 m-0">
              {partner.businessName}
              <TierTag tier={partner.partnerTier} />
              <StatusTag status={partner.status} config={PARTNER_STATUS} />
            </h1>
            <div className="flex flex-wrap gap-4 mt-2 text-gray-500 text-sm">
              <span className="flex items-center gap-1">
                <Mail size={14} /> {partner.email}
              </span>
              <span className="flex items-center gap-1">
                <Phone size={14} /> {partner.phone || "—"}
              </span>
              <span className="flex items-center gap-1">
                <Globe size={14} />
                {partner.website ? (
                  <a href={partner.website} target="_blank" rel="noreferrer">
                    {partner.website}
                  </a>
                ) : (
                  "—"
                )}
              </span>
              <span>Đăng ký: {formatDate(partner.createdAt)}</span>
            </div>
            {partner.rejectionReason && (
              <p className="mt-2 text-sm text-red-600">
                Lý do {partner.status === "inactive" ? "tạm dừng" : "từ chối"}:{" "}
                {partner.rejectionReason}
              </p>
            )}
          </div>
          <PartnerActions partner={partner} onChanged={fetchData} showDetail={false} />
        </div>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <Card>
          <Statistic
            title="Dịch vụ (đã duyệt / tổng)"
            value={`${statistics.services.active} / ${statistics.services.total}`}
            prefix={<Layout size={18} />}
          />
        </Card>
        <Card>
          <Statistic
            title="Lượt xem dịch vụ"
            value={statistics.services.totalViews}
            prefix={<Eye size={18} />}
          />
        </Card>
        <Card>
          <Statistic
            title="Bài viết (đã duyệt / tổng)"
            value={`${statistics.posts.approved} / ${statistics.posts.total}`}
            prefix={<FileText size={18} />}
          />
        </Card>
        <Card>
          <Statistic
            title="Đang chờ duyệt"
            value={statistics.services.pending + statistics.posts.pending}
          />
        </Card>
      </div>

      <div className="bg-white p-4 lg:p-6 rounded-lg shadow-sm border">
        <Tabs
          items={[
            {
              key: "services",
              label: `Dịch vụ (${services.length})`,
              children: (
                <Table
                  dataSource={services}
                  columns={serviceColumns}
                  scroll={{ x: 800 }}
                  rowKey="_id"
                  pagination={{ pageSize: 5, hideOnSinglePage: true }}
                />
              ),
            },
            {
              key: "posts",
              label: `Bài viết (${posts.length})`,
              children: (
                <Table
                  dataSource={posts}
                  columns={postColumns}
                  scroll={{ x: 640 }}
                  rowKey="_id"
                  pagination={{ pageSize: 5, hideOnSinglePage: true }}
                />
              ),
            },
          ]}
        />
      </div>
    </>
  );
}
