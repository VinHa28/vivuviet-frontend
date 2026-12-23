"use client";

import { useCallback, useEffect, useState } from "react";
import {
  App,
  Button,
  Descriptions,
  Drawer,
  Image,
  Input,
  Popconfirm,
  Segmented,
  Select,
  Space,
  Switch,
  Table,
  Tag,
  Tooltip,
} from "antd";
import { CheckCircle, Eye, Trash2, XCircle } from "lucide-react";
import {
  deleteService,
  getServices,
  updateServiceFlags,
  updateServiceStatus,
} from "@/services/adminService";
import LocationCell, { locationColumn } from "@/components/admin/LocationCell";
import { useActionColumnFixed } from "@/hooks/useActionColumnFixed";
import PageHeader from "@/components/admin/PageHeader";
import ReasonModal from "@/components/admin/ReasonModal";
import { StatusTag, TierTag } from "@/components/admin/StatusTag";
import {
  REVIEW_STATUS,
  SERVICE_TYPES,
  formatDate,
  formatPrice,
} from "@/components/admin/constants";

const STATUS_TABS = [
  { value: "all", label: "Tất cả" },
  { value: "pending", label: "Chờ duyệt" },
  { value: "approved", label: "Đã duyệt" },
  { value: "rejected", label: "Từ chối" },
];

const PAGE_SIZE = 10;

export default function ServicesPage() {
  const { message } = App.useApp();
  const actionFixed = useActionColumnFixed();
  const [services, setServices] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ status: "all", type: undefined, search: "", page: 1 });
  const [viewing, setViewing] = useState(null);
  const [rejecting, setRejecting] = useState(null);

  const fetchServices = useCallback(async () => {
    setLoading(true);
    try {
      const { status, type, search, page } = filters;
      const res = await getServices({
        status: status === "all" ? undefined : status,
        type,
        search: search || undefined,
        page,
        limit: PAGE_SIZE,
      });
      setServices(res.data || []);
      setTotal(res.pagination?.total || 0);
    } catch (error) {
      message.error(error.message || "Không thể tải danh sách dịch vụ");
    } finally {
      setLoading(false);
    }
  }, [filters, message]);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  // Đổi bộ lọc thì quay về trang 1
  const updateFilters = (patch) => setFilters((f) => ({ ...f, ...patch, page: 1 }));

  const runAction = async (action, successText) => {
    try {
      const res = await action();
      message.success(res?.message || successText);
      setViewing(null);
      fetchServices();
    } catch (error) {
      message.error(error.message || "Thao tác thất bại");
      throw error;
    }
  };

  const toggleFlag = (record, key, value) =>
    runAction(() => updateServiceFlags(record._id, { [key]: value }), "Đã cập nhật").catch(
      () => {},
    );

  const columns = [
    {
      title: "Dịch vụ",
      key: "name",
      render: (_, record) => (
        <div className="flex items-center gap-3">
          <Image
            src={record.image}
            alt={record.name}
            width={48}
            height={48}
            className="rounded object-cover"
            fallback="/favicon.png"
          />
          <div>
            <div className="font-semibold">{record.name}</div>
            <Tag color="blue" className="mt-1">
              {SERVICE_TYPES[record.type] || record.type}
            </Tag>
          </div>
        </div>
      ),
    },
    {
      title: "Đối tác",
      key: "partner",
      render: (_, record) => (
        <div>
          <div>{record.partner?.businessName || "N/A"}</div>
          {record.partner?.partnerTier && <TierTag tier={record.partner.partnerTier} />}
        </div>
      ),
    },
    locationColumn,
    {
      title: "Giá từ",
      dataIndex: "priceFrom",
      render: (v) => <span className="text-primary font-semibold">{formatPrice(v)}</span>,
    },
    { title: "Lượt xem", dataIndex: "views", render: (v) => v || 0 },
    {
      title: "Trạng thái",
      dataIndex: "status",
      render: (s, r) => <StatusTag status={s} config={REVIEW_STATUS} reason={r.rejectionReason} />,
    },
    {
      title: <Tooltip title="Nổi bật / Ưu tiên hiển thị">Nổi bật · Ưu tiên</Tooltip>,
      key: "flags",
      render: (_, record) => (
        <Space>
          <Switch
            size="small"
            checked={record.isFeatured}
            onChange={(v) => toggleFlag(record, "isFeatured", v)}
          />
          <Switch
            size="small"
            checked={record.isPriority}
            onChange={(v) => toggleFlag(record, "isPriority", v)}
          />
        </Space>
      ),
    },
    {
      title: "Thao tác",
      key: "action",
      fixed: actionFixed,
      render: (_, record) => (
        <ServiceActions
          record={record}
          onView={() => setViewing(record)}
          onApprove={() =>
            runAction(() => updateServiceStatus(record._id, "approved"), "Đã duyệt dịch vụ")
          }
          onReject={() => setRejecting(record)}
          onDelete={() => runAction(() => deleteService(record._id), "Đã xóa dịch vụ")}
        />
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Quản lý dịch vụ"
        description="Duyệt và điều chỉnh dịch vụ do đối tác đăng"
      />

      <div className="flex flex-wrap justify-between gap-4 mb-4">
        <Segmented
          className="max-w-full overflow-x-auto"
          options={STATUS_TABS}
          value={filters.status}
          onChange={(status) => updateFilters({ status })}
        />
        <Space wrap>
          <Select
            allowClear
            placeholder="Loại dịch vụ"
            style={{ width: 180 }}
            value={filters.type}
            onChange={(type) => updateFilters({ type })}
            options={Object.entries(SERVICE_TYPES).map(([value, label]) => ({
              value,
              label,
            }))}
          />
          <Input.Search
            allowClear
            placeholder="Tìm theo tên dịch vụ..."
            style={{ width: 280, maxWidth: "100%" }}
            onSearch={(search) => updateFilters({ search: search.trim() })}
          />
        </Space>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-4">
        <Table
          rowKey="_id"
          columns={columns}
          dataSource={services}
          loading={loading}
          scroll={{ x: 1200 }}
          pagination={{
            current: filters.page,
            pageSize: PAGE_SIZE,
            total,
            showTotal: (t) => `${t} dịch vụ`,
            onChange: (page) => setFilters((f) => ({ ...f, page })),
          }}
        />
      </div>

      <Drawer
        title="Chi tiết dịch vụ"
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        size="large"
        extra={
          viewing && (
            <ServiceActions
              record={viewing}
              onApprove={() =>
                runAction(() => updateServiceStatus(viewing._id, "approved"), "Đã duyệt dịch vụ")
              }
              onReject={() => setRejecting(viewing)}
            />
          )
        }
      >
        {viewing && (
          <>
            <Image src={viewing.image} alt={viewing.name} className="rounded-lg mb-4" />
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="Tên">{viewing.name}</Descriptions.Item>
              <Descriptions.Item label="Loại">
                {SERVICE_TYPES[viewing.type] || viewing.type}
              </Descriptions.Item>
              <Descriptions.Item label="Trạng thái">
                <StatusTag status={viewing.status} config={REVIEW_STATUS} />
                {viewing.rejectionReason && (
                  <div className="text-red-600 text-xs mt-1">
                    Lý do: {viewing.rejectionReason}
                  </div>
                )}
              </Descriptions.Item>
              <Descriptions.Item label="Đối tác">
                {viewing.partner?.businessName} ({viewing.partner?.email})
              </Descriptions.Item>
              <Descriptions.Item label="Địa điểm">
                <LocationCell record={viewing} />
              </Descriptions.Item>
              <Descriptions.Item label="Giá">
                {formatPrice(viewing.priceFrom)}
                {viewing.priceTo ? ` – ${formatPrice(viewing.priceTo)}` : ""}
              </Descriptions.Item>
              <Descriptions.Item label="Địa chỉ">{viewing.address || "—"}</Descriptions.Item>
              <Descriptions.Item label="Liên hệ">{viewing.contactPhone || "—"}</Descriptions.Item>
              <Descriptions.Item label="Link affiliate">
                <a href={viewing.linkAffiliate} target="_blank" rel="noreferrer noopener">
                  {viewing.linkAffiliate}
                </a>
              </Descriptions.Item>
              <Descriptions.Item label="Điểm nổi bật">
                {viewing.highlights?.length ? (
                  <ul className="list-disc pl-4 m-0">
                    {viewing.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                ) : (
                  "—"
                )}
              </Descriptions.Item>
              <Descriptions.Item label="Mô tả">
                <div className="whitespace-pre-line">{viewing.description || "—"}</div>
              </Descriptions.Item>
              <Descriptions.Item label="Ngày tạo">{formatDate(viewing.createdAt)}</Descriptions.Item>
            </Descriptions>
          </>
        )}
      </Drawer>

      <ReasonModal
        open={Boolean(rejecting)}
        title="Từ chối dịch vụ"
        description={
          <>
            Dịch vụ: <strong>{rejecting?.name}</strong>
          </>
        }
        okText="Từ chối"
        onConfirm={(reason) =>
          runAction(
            () => updateServiceStatus(rejecting._id, "rejected", reason),
            "Đã từ chối dịch vụ",
          ).then(() => setRejecting(null))
        }
        onCancel={() => setRejecting(null)}
      />
    </>
  );
}

function ServiceActions({ record, onView, onApprove, onReject, onDelete }) {
  return (
    <Space size="small" wrap>
      {onView && (
        <Tooltip title="Xem chi tiết">
          <Button size="small" icon={<Eye size={14} />} onClick={onView} />
        </Tooltip>
      )}
      {record.status !== "approved" && (
        <Popconfirm
          title="Duyệt dịch vụ này?"
          okText="Duyệt"
          cancelText="Hủy"
          onConfirm={() => onApprove().catch(() => {})}
        >
          <Button size="small" type="primary" icon={<CheckCircle size={14} />}>
            Duyệt
          </Button>
        </Popconfirm>
      )}
      {record.status !== "rejected" && (
        <Button size="small" danger icon={<XCircle size={14} />} onClick={onReject}>
          Từ chối
        </Button>
      )}
      {onDelete && (
        <Popconfirm
          title="Xóa dịch vụ này?"
          description="Ảnh dịch vụ cũng bị xóa, không thể hoàn tác."
          okText="Xóa"
          okButtonProps={{ danger: true }}
          cancelText="Hủy"
          onConfirm={() => onDelete().catch(() => {})}
        >
          <Button size="small" danger type="text" icon={<Trash2 size={14} />} />
        </Popconfirm>
      )}
    </Space>
  );
}
