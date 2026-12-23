"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  App,
  Button,
  Form,
  Image,
  Input,
  Modal,
  Segmented,
  Switch,
  Table,
  Tag,
  Tooltip,
  Upload,
} from "antd";
import { Edit, ExternalLink, ImagePlus, Search } from "lucide-react";
import Link from "next/link";
import {
  getProvinces,
  updateProvince,
  updateProvinceBanner,
} from "@/services/adminService";
import { useActionColumnFixed } from "@/hooks/useActionColumnFixed";
import PageHeader from "@/components/admin/PageHeader";

const MAX_IMAGE_MB = 3;

// 34 tỉnh/thành: admin sửa tên, mô tả, bật/tắt và banner. Không tạo/xoá ở đây.
export default function ProvincesPage() {
  const { message } = App.useApp();
  const actionFixed = useActionColumnFixed();
  const [form] = Form.useForm();
  const [provinces, setProvinces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploadingCode, setUploadingCode] = useState(null);

  const fetchProvinces = useCallback(async () => {
    setLoading(true);
    try {
      setProvinces(await getProvinces());
    } catch (error) {
      message.error(error.message || "Không thể tải danh sách tỉnh thành");
    } finally {
      setLoading(false);
    }
  }, [message]);

  useEffect(() => {
    fetchProvinces();
  }, [fetchProvinces]);

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return provinces.filter(
      (d) =>
        (activeFilter === "all" || String(d.isActive !== false) === activeFilter) &&
        (!keyword ||
          d.name?.toLowerCase().includes(keyword) ||
          d.code?.toLowerCase().includes(keyword)),
    );
  }, [provinces, search, activeFilter]);

  const openEdit = (record) => {
    setEditing(record);
    form.setFieldsValue({
      name: record.name,
      shortDescription: record.shortDescription,
      isActive: record.isActive !== false,
    });
  };

  const handleSave = async (values) => {
    setSaving(true);
    try {
      await updateProvince(editing.code, values);
      message.success("Cập nhật tỉnh/thành thành công");
      setEditing(null);
      fetchProvinces();
    } catch (error) {
      message.error(error.message || "Cập nhật thất bại");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (record, isActive) => {
    try {
      await updateProvince(record.code, { isActive });
      message.success(isActive ? `Đã mở ${record.name}` : `Đã ẩn ${record.name}`);
      fetchProvinces();
    } catch (error) {
      message.error(error.message || "Cập nhật thất bại");
    }
  };

  const beforeBannerUpload = (record) => async (file) => {
    if (!file.type.startsWith("image/")) {
      message.error("Chỉ chấp nhận tệp hình ảnh");
      return Upload.LIST_IGNORE;
    }
    if (file.size / 1024 / 1024 >= MAX_IMAGE_MB) {
      message.error(`Ảnh phải nhỏ hơn ${MAX_IMAGE_MB}MB`);
      return Upload.LIST_IGNORE;
    }
    setUploadingCode(record.code);
    try {
      await updateProvinceBanner(record.code, file);
      message.success(`Đã cập nhật banner ${record.name}`);
      fetchProvinces();
    } catch (error) {
      message.error(error.message || "Tải ảnh thất bại");
    } finally {
      setUploadingCode(null);
    }
    return false; // tự upload ở trên, không để antd gửi request
  };

  const columns = [
    {
      title: "Banner",
      dataIndex: "banner",
      width: 110,
      render: (banner, record) =>
        banner ? (
          <Image src={banner} alt={record.name} width={90} height={50} className="rounded object-cover" />
        ) : (
          <div className="w-[90px] h-[50px] rounded bg-gray-100" />
        ),
    },
    {
      title: "Mã",
      dataIndex: "code",
      width: 140,
      render: (code) => <Tag color="blue">{code}</Tag>,
    },
    {
      title: "Tên tỉnh/thành",
      dataIndex: "name",
      width: 160,
      sorter: (a, b) => a.name.localeCompare(b.name, "vi"),
      render: (text) => <span className="font-semibold">{text}</span>,
    },
    {
      title: "Mô tả ngắn",
      dataIndex: "shortDescription",
      ellipsis: { showTitle: false },
      render: (text) => (
        <Tooltip title={text} placement="topLeft">
          <span className="text-gray-500 text-xs">{text || "—"}</span>
        </Tooltip>
      ),
    },
    {
      title: "Điểm đến",
      dataIndex: "destinationCount",
      width: 110,
      sorter: (a, b) => a.destinationCount - b.destinationCount,
      render: (count, record) =>
        count ? (
          <Link href={`/admin/destinations?province=${record.code}`} className="text-primary">
            {record.publishedDestinationCount}/{count} đã đăng
          </Link>
        ) : (
          <span className="text-gray-400">—</span>
        ),
    },
    {
      title: "Hiển thị",
      dataIndex: "isActive",
      width: 100,
      render: (isActive, record) => (
        <Switch
          size="small"
          checked={isActive !== false}
          onChange={(v) => toggleActive(record, v)}
        />
      ),
    },
    {
      title: "Thao tác",
      key: "action",
      width: 150,
      fixed: actionFixed,
      render: (_, record) => (
        <div className="flex gap-2">
          <Tooltip title="Sửa mô tả">
            <Button size="small" icon={<Edit size={14} />} onClick={() => openEdit(record)} />
          </Tooltip>
          <Upload
            accept="image/*"
            showUploadList={false}
            beforeUpload={beforeBannerUpload(record)}
          >
            <Tooltip title="Đổi ảnh banner">
              <Button
                size="small"
                icon={<ImagePlus size={14} />}
                loading={uploadingCode === record.code}
              />
            </Tooltip>
          </Upload>
          <Tooltip title="Xem trên trang web">
            <a href={`/destinations/${record.code}`} target="_blank" rel="noreferrer">
              <Button size="small" icon={<ExternalLink size={14} />} />
            </a>
          </Tooltip>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Tỉnh/thành"
        description="34 tỉnh thành: nội dung trang /destinations/<mã>, banner và trạng thái hiển thị. Tỉnh ẩn hiện “Coming soon” và partner không chọn được."
      />

      <div className="flex flex-wrap justify-between gap-4 mb-4">
        <Segmented
          className="max-w-full overflow-x-auto"
          value={activeFilter}
          onChange={setActiveFilter}
          options={[
            { value: "all", label: "Tất cả" },
            { value: "true", label: "Đang hiển thị" },
            { value: "false", label: "Đang ẩn" },
          ]}
        />
        <Input
          allowClear
          prefix={<Search size={16} className="text-gray-400" />}
          placeholder="Tìm tên tỉnh hoặc mã..."
          style={{ width: 280, maxWidth: "100%" }}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm p-4">
        <Table
          rowKey="_id"
          columns={columns}
          dataSource={filtered}
          loading={loading}
          scroll={{ x: 1000 }}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `${total} tỉnh thành`,
          }}
        />
      </div>

      <Modal
        title={`Chỉnh sửa: ${editing?.name || ""}`}
        open={Boolean(editing)}
        onCancel={() => setEditing(null)}
        onOk={() => form.submit()}
        confirmLoading={saving}
        okText="Lưu thay đổi"
        cancelText="Hủy"
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={handleSave} className="mt-4">
          <Form.Item
            name="name"
            label="Tên tỉnh/thành"
            rules={[{ required: true, whitespace: true, message: "Vui lòng nhập tên" }]}
          >
            <Input />
          </Form.Item>
          <Form.Item name="isActive" label="Hiển thị trên trang web" valuePropName="checked">
            <Switch checkedChildren="Bật" unCheckedChildren="Tắt" />
          </Form.Item>
          <Form.Item
            name="shortDescription"
            label="Mô tả ngắn"
            rules={[{ required: true, message: "Vui lòng nhập mô tả" }]}
          >
            <Input.TextArea
              rows={6}
              placeholder="Giới thiệu ngắn về tỉnh thành..."
              showCount
              maxLength={500}
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
