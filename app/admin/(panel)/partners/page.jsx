"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { App, Avatar, Input, Segmented, Table } from "antd";
import { Search } from "lucide-react";
import { getAllPartners } from "@/services/adminService";
import { useActionColumnFixed } from "@/hooks/useActionColumnFixed";
import PageHeader from "@/components/admin/PageHeader";
import PartnerActions from "@/components/admin/PartnerActions";
import { StatusTag, TierTag } from "@/components/admin/StatusTag";
import {
  PARTNER_STATUS,
  PARTNER_TIERS,
  formatDate,
} from "@/components/admin/constants";

const STATUS_TABS = [
  { value: "all", label: "Tất cả" },
  ...Object.entries(PARTNER_STATUS).map(([value, { text }]) => ({ value, label: text })),
];

export default function PartnersPage() {
  const { message } = App.useApp();
  const actionFixed = useActionColumnFixed();
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");

  const fetchPartners = useCallback(async () => {
    setLoading(true);
    try {
      setPartners(await getAllPartners());
    } catch (error) {
      message.error(error.message || "Không thể tải danh sách đối tác");
    } finally {
      setLoading(false);
    }
  }, [message]);

  useEffect(() => {
    fetchPartners();
  }, [fetchPartners]);

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return partners.filter(
      (p) =>
        (status === "all" || p.status === status) &&
        (!keyword ||
          [p.businessName, p.email, p.phone].some((v) =>
            v?.toLowerCase().includes(keyword),
          )),
    );
  }, [partners, status, search]);

  const columns = [
    {
      title: "Doanh nghiệp",
      key: "business",
      render: (_, record) => (
        <div className="flex items-center gap-3">
          <Avatar src={record.logo} shape="square" size={40}>
            {record.businessName?.[0]}
          </Avatar>
          <div>
            <div className="font-semibold">{record.businessName || "N/A"}</div>
            <div className="text-xs text-gray-500">{record.phone}</div>
          </div>
        </div>
      ),
    },
    { title: "Email", dataIndex: "email" },
    {
      title: "Gói",
      dataIndex: "partnerTier",
      filters: Object.entries(PARTNER_TIERS).map(([value, { label }]) => ({
        text: label,
        value,
      })),
      onFilter: (value, record) => record.partnerTier === value,
      render: (tier) => <TierTag tier={tier} />,
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      render: (value, record) => (
        <StatusTag status={value} config={PARTNER_STATUS} reason={record.rejectionReason} />
      ),
    },
    {
      title: "Dịch vụ / Bài viết",
      key: "counts",
      render: (_, record) => `${record.totalServices ?? 0} / ${record.totalPosts ?? 0}`,
    },
    {
      title: "Ngày đăng ký",
      dataIndex: "createdAt",
      sorter: (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
      render: formatDate,
    },
    {
      title: "Thao tác",
      key: "action",
      fixed: actionFixed,
      render: (_, record) => (
        <PartnerActions partner={record} onChanged={fetchPartners} />
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Quản lý đối tác"
        description="Duyệt hồ sơ đăng ký và quản lý trạng thái đối tác"
      />

      <div className="flex flex-wrap justify-between gap-4 mb-4">
        <Segmented className="max-w-full overflow-x-auto" options={STATUS_TABS} value={status} onChange={setStatus} />
        <Input
          allowClear
          prefix={<Search size={16} className="text-gray-400" />}
          placeholder="Tìm tên, email hoặc SĐT..."
          style={{ width: 300, maxWidth: "100%" }}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm p-4">
        <Table
          rowKey="_id"
          columns={columns}
          dataSource={filtered}
          loading={loading}
          pagination={{ pageSize: 10, showTotal: (total) => `${total} đối tác` }}
          scroll={{ x: 1000 }}
        />
      </div>
    </>
  );
}
