"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  App,
  Button,
  Form,
  Image,
  Input,
  Modal,
  Popconfirm,
  Segmented,
  Select,
  Switch,
  Table,
  Tag,
  Tooltip,
  Upload,
} from "antd";
import { Edit, ExternalLink, Plus, Search, Trash2, UploadCloud } from "lucide-react";
import {
  createDestination,
  deleteDestination,
  getDestinations,
  getProvinces,
  updateDestination,
} from "@/services/adminService";
import { useActionColumnFixed } from "@/hooks/useActionColumnFixed";
import PageHeader from "@/components/admin/PageHeader";

const MAX_IMAGE_MB = 3;
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const normFile = (e) => (Array.isArray(e) ? e : e?.fileList);

// "Phú Quốc" -> "phu-quoc"
const slugify = (text = "") =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const beforeImageUpload = (message) => (file) => {
  if (!file.type.startsWith("image/")) {
    message.error("Chỉ chấp nhận tệp hình ảnh");
    return Upload.LIST_IGNORE;
  }
  if (file.size / 1024 / 1024 >= MAX_IMAGE_MB) {
    message.error(`Ảnh phải nhỏ hơn ${MAX_IMAGE_MB}MB`);
    return Upload.LIST_IGNORE;
  }
  return false; // gửi cùng form, không để antd tự upload
};

const toFileList = (urls = []) =>
  urls.map((url, i) => ({ uid: `old-${i}-${url}`, name: url.split("/").pop(), status: "done", url }));

function DestinationsAdmin() {
  const { message } = App.useApp();
  const actionFixed = useActionColumnFixed();
  const searchParams = useSearchParams();
  const [form] = Form.useForm();
  const [destinations, setDestinations] = useState([]);
  const [provinces, setProvinces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [provinceFilter, setProvinceFilter] = useState(searchParams.get("province") || undefined);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState({ open: false, record: null });
  const [slugTouched, setSlugTouched] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchDestinations = useCallback(async () => {
    setLoading(true);
    try {
      setDestinations(await getDestinations({ province: provinceFilter }));
    } catch (error) {
      message.error(error.message || "Không thể tải danh sách điểm đến");
    } finally {
      setLoading(false);
    }
  }, [message, provinceFilter]);

  useEffect(() => {
    fetchDestinations();
  }, [fetchDestinations]);

  useEffect(() => {
    getProvinces()
      .then(setProvinces)
      .catch(() => message.error("Không tải được danh sách tỉnh thành"));
  }, [message]);

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return destinations.filter(
      (d) =>
        (statusFilter === "all" || d.status === statusFilter) &&
        (!keyword || d.name.toLowerCase().includes(keyword) || d.slug.includes(keyword)),
    );
  }, [destinations, statusFilter, search]);

  const provinceOptions = useMemo(
    () =>
      provinces.map((p) => ({
        value: p._id,
        label: p.isActive === false ? `${p.name} (đang ẩn)` : p.name,
        code: p.code,
      })),
    [provinces],
  );

  const openCreate = () => {
    form.resetFields();
    const preset = provinces.find((p) => p.code === provinceFilter);
    form.setFieldsValue({ status: "draft", province: preset?._id });
    setSlugTouched(false);
    setModal({ open: true, record: null });
  };

  const openEdit = (record) => {
    form.resetFields();
    form.setFieldsValue({
      name: record.name,
      slug: record.slug,
      province: record.province?._id,
      status: record.status,
      shortDescription: record.shortDescription,
      banner: record.banner ? toFileList([record.banner]) : [],
      gallery: toFileList(record.gallery),
    });
    setSlugTouched(true);
    setModal({ open: true, record });
  };

  const closeModal = () => setModal({ open: false, record: null });

  const handleValuesChange = (changed) => {
    // Tạo mới: slug tự sinh theo tên cho tới khi admin tự sửa slug
    if ("name" in changed && !modal.record && !slugTouched) {
      form.setFieldValue("slug", slugify(changed.name));
    }
    if ("slug" in changed) setSlugTouched(true);
  };

  const handleSave = async (values) => {
    const formData = new FormData();
    formData.append("name", values.name.trim());
    formData.append("slug", values.slug.trim());
    formData.append("province", values.province);
    formData.append("status", values.status);
    formData.append("shortDescription", values.shortDescription || "");

    const bannerFile = values.banner?.find((f) => f.originFileObj)?.originFileObj;
    if (bannerFile) formData.append("bannerImage", bannerFile);

    const gallery = values.gallery || [];
    gallery.filter((f) => f.originFileObj).forEach((f) => formData.append("galleryImages", f.originFileObj));
    if (modal.record) {
      const keep = gallery.filter((f) => !f.originFileObj && f.url).map((f) => f.url);
      formData.append("keepGallery", JSON.stringify(keep));
    }

    setSaving(true);
    try {
      if (modal.record) {
        await updateDestination(modal.record._id, formData);
        message.success("Đã cập nhật điểm đến");
      } else {
        await createDestination(formData);
        message.success("Đã tạo điểm đến");
      }
      closeModal();
      fetchDestinations();
    } catch (error) {
      message.error(error.message || "Lưu thất bại");
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (record, published) => {
    const formData = new FormData();
    formData.append("status", published ? "published" : "draft");
    try {
      await updateDestination(record._id, formData);
      message.success(published ? `Đã đăng ${record.name}` : `Đã chuyển ${record.name} về nháp`);
      fetchDestinations();
    } catch (error) {
      message.error(error.message || "Cập nhật thất bại");
    }
  };

  const handleDelete = async (record) => {
    try {
      await deleteDestination(record._id);
      message.success(`Đã xoá ${record.name}`);
      fetchDestinations();
    } catch (error) {
      message.error(error.message || "Xoá thất bại");
    }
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
      title: "Điểm đến",
      dataIndex: "name",
      width: 200,
      sorter: (a, b) => a.name.localeCompare(b.name, "vi"),
      render: (name, record) => (
        <div>
          <div className="font-semibold">{name}</div>
          <Tag color="blue" className="mt-1">{record.slug}</Tag>
        </div>
      ),
    },
    {
      title: "Tỉnh/thành",
      key: "province",
      width: 140,
      render: (_, record) => (
        <span>
          {record.province?.name}
          {record.province?.isActive === false && <Tag className="ml-1">ẩn</Tag>}
        </span>
      ),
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
      title: "Bài / DV",
      key: "usage",
      width: 90,
      render: (_, record) => `${record.postCount} / ${record.serviceCount}`,
    },
    {
      title: "Đã đăng",
      dataIndex: "status",
      width: 90,
      render: (status, record) => (
        <Switch size="small" checked={status === "published"} onChange={(v) => toggleStatus(record, v)} />
      ),
    },
    {
      title: "Thao tác",
      key: "action",
      width: 130,
      fixed: actionFixed,
      render: (_, record) => {
        const inUse = record.postCount + record.serviceCount > 0;
        return (
          <div className="flex gap-2">
            <Tooltip title="Sửa">
              <Button size="small" icon={<Edit size={14} />} onClick={() => openEdit(record)} />
            </Tooltip>
            <Popconfirm
              title={`Xoá ${record.name}?`}
              description="Ảnh banner và gallery cũng bị xoá."
              okText="Xoá"
              cancelText="Huỷ"
              okButtonProps={{ danger: true }}
              disabled={inUse}
              onConfirm={() => handleDelete(record)}
            >
              <Tooltip title={inUse ? "Đang có bài viết/dịch vụ gắn vào, không xoá được" : "Xoá"}>
                <Button size="small" danger icon={<Trash2 size={14} />} disabled={inUse} />
              </Tooltip>
            </Popconfirm>
            {record.status === "published" && (
              <Tooltip title="Xem trên trang web">
                <a href={`/diem-den/${record.slug}`} target="_blank" rel="noreferrer">
                  <Button size="small" icon={<ExternalLink size={14} />} />
                </a>
              </Tooltip>
            )}
          </div>
        );
      },
    },
  ];

  const editing = modal.record;
  const provinceLocked = Boolean(editing && editing.postCount + editing.serviceCount > 0);

  return (
    <>
      <PageHeader
        title="Điểm đến"
        description="Điểm du lịch thuộc từng tỉnh (Phú Quốc, Hạ Long...). Chỉ điểm đến đã đăng của tỉnh đang hiển thị mới xuất hiện trên trang web."
        extra={
          <Button type="primary" icon={<Plus size={16} />} onClick={openCreate}>
            Thêm điểm đến
          </Button>
        }
      />

      <div className="flex flex-wrap justify-between gap-4 mb-4">
        <div className="flex flex-wrap gap-3">
          <Segmented
            className="max-w-full overflow-x-auto"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: "all", label: "Tất cả" },
              { value: "published", label: "Đã đăng" },
              { value: "draft", label: "Nháp" },
            ]}
          />
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            placeholder="Lọc theo tỉnh"
            style={{ width: 200 }}
            value={provinceFilter}
            onChange={setProvinceFilter}
            options={provinces.map((p) => ({ value: p.code, label: p.name }))}
          />
        </div>
        <Input
          allowClear
          prefix={<Search size={16} className="text-gray-400" />}
          placeholder="Tìm tên hoặc slug..."
          style={{ width: 260, maxWidth: "100%" }}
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
          pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (total) => `${total} điểm đến` }}
        />
      </div>

      <Modal
        title={editing ? `Sửa: ${editing.name}` : "Thêm điểm đến"}
        open={modal.open}
        onCancel={closeModal}
        onOk={() => form.submit()}
        confirmLoading={saving}
        okText={editing ? "Lưu thay đổi" : "Tạo"}
        cancelText="Huỷ"
        width={640}
        forceRender // Form luôn được mount để openCreate/openEdit set giá trị trước khi mở
      >
        <Form form={form} layout="vertical" onFinish={handleSave} onValuesChange={handleValuesChange} className="mt-4">
          <Form.Item name="name" label="Tên điểm đến" rules={[{ required: true, whitespace: true, message: "Vui lòng nhập tên" }]}>
            <Input placeholder="Phú Quốc" />
          </Form.Item>
          <Form.Item
            name="slug"
            label="Slug (đường dẫn /diem-den/...)"
            extra={editing ? "Đổi slug sẽ đổi URL của trang, link cũ sẽ không còn." : undefined}
            rules={[
              { required: true, message: "Vui lòng nhập slug" },
              { pattern: SLUG_RE, message: "Chỉ gồm chữ thường không dấu, số và dấu gạch ngang" },
              {
                validator: (_, value) =>
                  provinces.some((p) => p.code === value)
                    ? Promise.reject(new Error("Slug trùng mã một tỉnh/thành"))
                    : Promise.resolve(),
              },
            ]}
          >
            <Input placeholder="phu-quoc" />
          </Form.Item>
          <Form.Item
            name="province"
            label="Thuộc tỉnh/thành"
            extra={provinceLocked ? "Đang có bài viết/dịch vụ gắn vào nên không đổi tỉnh được." : undefined}
            rules={[{ required: true, message: "Vui lòng chọn tỉnh/thành" }]}
          >
            <Select showSearch optionFilterProp="label" options={provinceOptions} disabled={provinceLocked} placeholder="Chọn tỉnh/thành" />
          </Form.Item>
          <Form.Item name="status" label="Trạng thái">
            <Segmented
              options={[
                { value: "draft", label: "Nháp" },
                { value: "published", label: "Đã đăng" },
              ]}
            />
          </Form.Item>
          <Form.Item name="shortDescription" label="Mô tả ngắn">
            <Input.TextArea rows={3} showCount maxLength={300} placeholder="Một câu giới thiệu, hiện trên thẻ và mô tả SEO" />
          </Form.Item>
          <Form.Item name="banner" label="Ảnh banner" valuePropName="fileList" getValueFromEvent={normFile}>
            <Upload accept="image/*" maxCount={1} listType="picture" beforeUpload={beforeImageUpload(message)}>
              <Button icon={<UploadCloud size={16} />}>{editing?.banner ? "Đổi ảnh" : "Chọn ảnh"}</Button>
            </Upload>
          </Form.Item>
          <Form.Item name="gallery" label="Gallery" valuePropName="fileList" getValueFromEvent={normFile}>
            <Upload accept="image/*" multiple maxCount={10} listType="picture-card" beforeUpload={beforeImageUpload(message)}>
              <div className="flex flex-col items-center text-gray-500">
                <Plus size={18} />
                <span className="text-xs mt-1">Thêm ảnh</span>
              </div>
            </Upload>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}

// useSearchParams cần Suspense để Next build được trang
export default function DestinationsPage() {
  return (
    <Suspense>
      <DestinationsAdmin />
    </Suspense>
  );
}
