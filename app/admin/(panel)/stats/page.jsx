"use client";

import { useEffect, useState } from "react";
import { App, Card, Empty, Progress, Spin, Table } from "antd";
import { getAdminStats } from "@/services/adminService";
import PageHeader from "@/components/admin/PageHeader";
import { TierTag } from "@/components/admin/StatusTag";
import { PARTNER_TIERS, SERVICE_TYPES } from "@/components/admin/constants";

/** Danh sách thanh ngang: tỉ lệ so với giá trị lớn nhất */
function BarList({ items, valueKey = "count", labelOf, suffix = "" }) {
  if (!items?.length) return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa có dữ liệu" />;
  const max = Math.max(...items.map((i) => i[valueKey] || 0), 1);
  return (
    <ul className="space-y-3 m-0 p-0 list-none">
      {items.map((item, index) => (
        <li key={index}>
          <div className="flex justify-between text-sm mb-1">
            <span>{labelOf(item)}</span>
            <span className="font-semibold">
              {(item[valueKey] || 0).toLocaleString("vi-VN")}
              {suffix}
            </span>
          </div>
          <Progress
            percent={Math.round(((item[valueKey] || 0) / max) * 100)}
            showInfo={false}
            strokeColor="#a5190e"
            size="small"
          />
        </li>
      ))}
    </ul>
  );
}

export default function StatsPage() {
  const { message } = App.useApp();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    getAdminStats()
      .then(setStats)
      .catch((error) => message.error(error.message || "Không thể tải thống kê"));
  }, [message]);

  if (!stats) {
    return (
      <div className="flex justify-center py-24">
        <Spin size="large" />
      </div>
    );
  }

  const partnersByTier = Object.keys(PARTNER_TIERS).map((tier) => ({
    tier,
    count: stats.partnersByTier?.find((p) => p.tier === tier)?.count || 0,
  }));

  return (
    <>
      <PageHeader title="Thống kê" description="Số liệu dịch vụ, đối tác và nội dung" />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 lg:gap-6">
        <Card title="Dịch vụ đã duyệt theo loại">
          <BarList
            items={stats.servicesByType}
            labelOf={(i) => SERVICE_TYPES[i.type] || i.type}
          />
        </Card>

        <Card title="Lượt xem theo loại dịch vụ">
          <BarList
            items={[...(stats.servicesByType || [])].sort((a, b) => b.views - a.views)}
            valueKey="views"
            labelOf={(i) => SERVICE_TYPES[i.type] || i.type}
            suffix=" lượt"
          />
        </Card>

        <Card title="Đối tác đang hoạt động theo gói">
          <BarList items={partnersByTier} labelOf={(i) => <TierTag tier={i.tier} />} />
        </Card>

        <Card title="Tỉnh thành có nhiều bài viết nhất">
          <BarList items={stats.postsByProvince} labelOf={(i) => i.name} suffix=" bài" />
        </Card>

        <Card title="Top dịch vụ xem nhiều" className="xl:col-span-2">
          <Table
            rowKey="_id"
            size="small"
            pagination={false}
            scroll={{ x: 600 }}
            dataSource={stats.topServices || []}
            columns={[
              { title: "#", key: "rank", width: 50, render: (_, __, i) => i + 1 },
              { title: "Dịch vụ", dataIndex: "name" },
              {
                title: "Loại",
                dataIndex: "type",
                render: (t) => SERVICE_TYPES[t] || t,
              },
              { title: "Đối tác", dataIndex: ["partner", "businessName"] },
              {
                title: "Lượt xem",
                dataIndex: "views",
                align: "right",
                render: (v) => <b>{(v || 0).toLocaleString("vi-VN")}</b>,
              },
            ]}
          />
        </Card>
      </div>
    </>
  );
}
