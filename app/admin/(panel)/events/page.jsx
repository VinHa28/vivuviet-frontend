"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  App,
  Button,
  DatePicker,
  Form,
  Image,
  Input,
  Modal,
  Popconfirm,
  Segmented,
  Space,
  Switch,
  Table,
  Upload,
} from "antd";
import dayjs from "dayjs";
import { Edit, EyeOff, Plus, UploadCloud } from "lucide-react";
import {
  createEvent,
  deleteEvent,
  getEvents,
  updateEvent,
} from "@/services/adminService";
import { useActionColumnFixed } from "@/hooks/useActionColumnFixed";
import PageHeader from "@/components/admin/PageHeader";
import { StatusTag } from "@/components/admin/StatusTag";
import { EVENT_STATUS, formatDate, getEventStatus } from "@/components/admin/constants";

const MAX_IMAGE_MB = 3;

const normFile = (e) => (Array.isArray(e) ? e : e?.fileList);

export default function EventsPage() {
  const { message } = App.useApp();
  const actionFixed = useActionColumnFixed();
  const [form] = Form.useForm();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [modal, setModal] = useState({ open: false, event: null });
  const [saving, setSaving] = useState(false);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      setEvents(await getEvents());
    } catch (error) {
      message.error(error.message || "Không thể tải danh sách sự kiện");
    } finally {
      setLoading(false);
    }
  }, [message]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const filtered = useMemo(
    () =>
      events.filter((e) => {
        if (filter === "hidden") return !e.isActive;
        if (filter === "all") return true;
        return e.isActive && getEventStatus(e) === filter;
      }),
    [events, filter],
  );

  const openModal = (event = null) => {
    setModal({ open: true, event });
    form.resetFields();
    if (event) {
      form.setFieldsValue({
        title: event.title,
        location: event.location,
        description: event.description,
        dates: [dayjs(event.startDate), dayjs(event.endDate)],
        isActive: event.isActive,
      });
    } else {
      form.setFieldsValue({ isActive: true });
    }
  };

  const handleSave = async (values) => {
    const isEdit = Boolean(modal.event);
    const file = values.image?.[0]?.originFileObj;
    if (!isEdit && !file) {
      message.error("Vui lòng chọn ảnh cho sự kiện");
      return;
    }

    const formData = new FormData();
    formData.append("title", values.title.trim());
    formData.append("location", values.location.trim());
    formData.append("description", values.description.trim());
    formData.append("startDate", values.dates[0].startOf("day").toISOString());
    formData.append("endDate", values.dates[1].endOf("day").toISOString());
    if (isEdit) formData.append("isActive", String(values.isActive));
    if (file) formData.append("image", file);

    setSaving(true);
    try {
      if (isEdit) {
        await updateEvent(modal.event._id, formData);
        message.success("Cập nhật sự kiện thành công");
      } else {
        await createEvent(formData);
        message.success("Tạo sự kiện thành công");
      }
      setModal({ open: false, event: null });
      fetchEvents();
    } catch (error) {
      message.error(error.message || "Lưu sự kiện thất bại");
    } finally {
      setSaving(false);
    }
  };

  const handleHide = async (record) => {
    try {
      await deleteEvent(record._id);
      message.success("Đã ẩn sự kiện");
      fetchEvents();
    } catch (error) {
      message.error(error.message || "Thao tác thất bại");
    }
  };

  const columns = [
    {
      title: "Sự kiện",
      key: "title",
      render: (_, record) => (
        <div className="flex items-center gap-3">
          <Image
            src={record.image}
            alt={record.title}
            width={72}
            height={48}
            className="rounded object-cover"
          />
          <div>
            <div className="font-semibold">{record.title}</div>
            <div className="text-xs text-gray-500">{record.location}</div>
          </div>
        </div>
      ),
    },
    {
      title: "Thời gian",
      key: "dates",
      sorter: (a, b) => new Date(a.startDate) - new Date(b.startDate),
      defaultSortOrder: "descend",
      render: (_, record) => `${formatDate(record.startDate)} – ${formatDate(record.endDate)}`,
    },
    {
      title: "Trạng thái",
      key: "status",
      render: (_, record) =>
        record.isActive ? (
          <StatusTag status={getEventStatus(record)} config={EVENT_STATUS} />
        ) : (
          <StatusTag status="hidden" config={{ hidden: { color: "default", text: "Đã ẩn" } }} />
        ),
    },
    {
      title: "Thao tác",
      key: "action",
      fixed: actionFixed,
      render: (_, record) => (
        <Space size="small">
          <Button size="small" icon={<Edit size={14} />} onClick={() => openModal(record)}>
            Sửa
          </Button>
          {record.isActive && (
            <Popconfirm
              title="Ẩn sự kiện này khỏi trang chủ?"
              description="Có thể bật lại trong phần Sửa."
              okText="Ẩn"
              cancelText="Hủy"
              onConfirm={() => handleHide(record)}
            >
              <Button size="small" danger icon={<EyeOff size={14} />}>
                Ẩn
              </Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Quản lý sự kiện"
        description="Lễ hội, sự kiện văn hóa hiển thị ở trang chủ"
        extra={
          <Button type="primary" icon={<Plus size={16} />} onClick={() => openModal()}>
            Tạo sự kiện
          </Button>
        }
      />

      <Segmented
        className="mb-4 max-w-full overflow-x-auto"
        value={filter}
        onChange={setFilter}
        options={[
          { value: "all", label: "Tất cả" },
          { value: "upcoming", label: "Sắp diễn ra" },
          { value: "active", label: "Đang diễn ra" },
          { value: "ended", label: "Đã kết thúc" },
          { value: "hidden", label: "Đã ẩn" },
        ]}
      />

      <div className="bg-white rounded-xl shadow-sm p-4">
        <Table
          rowKey="_id"
          columns={columns}
          dataSource={filtered}
          loading={loading}
          scroll={{ x: 900 }}
          pagination={{ pageSize: 10, showTotal: (t) => `${t} sự kiện` }}
        />
      </div>

      <Modal
        title={modal.event ? "Sửa sự kiện" : "Tạo sự kiện"}
        open={modal.open}
        onCancel={() => setModal({ open: false, event: null })}
        onOk={() => form.submit()}
        confirmLoading={saving}
        okText="Lưu"
        cancelText="Hủy"
        width={640}
        destroyOnHidden
        forceRender
      >
        <Form form={form} layout="vertical" onFinish={handleSave} className="mt-4">
          <Form.Item
            name="title"
            label="Tên sự kiện"
            rules={[{ required: true, whitespace: true, message: "Vui lòng nhập tên" }]}
          >
            <Input placeholder="VD: Lễ hội pháo hoa quốc tế Đà Nẵng" />
          </Form.Item>
          <Form.Item
            name="location"
            label="Địa điểm"
            rules={[{ required: true, whitespace: true, message: "Vui lòng nhập địa điểm" }]}
          >
            <Input placeholder="VD: Đà Nẵng" />
          </Form.Item>
          <Form.Item
            name="dates"
            label="Thời gian diễn ra"
            rules={[{ required: true, message: "Vui lòng chọn ngày" }]}
          >
            <DatePicker.RangePicker format="DD/MM/YYYY" className="w-full" />
          </Form.Item>
          <Form.Item
            name="description"
            label="Mô tả"
            rules={[{ required: true, whitespace: true, message: "Vui lòng nhập mô tả" }]}
          >
            <Input.TextArea rows={4} showCount maxLength={1000} />
          </Form.Item>
          <Form.Item
            name="image"
            label={modal.event ? "Ảnh mới (bỏ trống để giữ ảnh cũ)" : "Ảnh sự kiện"}
            valuePropName="fileList"
            getValueFromEvent={normFile}
          >
            <Upload
              accept="image/*"
              maxCount={1}
              listType="picture"
              beforeUpload={(file) => {
                if (file.size / 1024 / 1024 >= MAX_IMAGE_MB) {
                  message.error(`Ảnh phải nhỏ hơn ${MAX_IMAGE_MB}MB`);
                  return Upload.LIST_IGNORE;
                }
                return false;
              }}
            >
              <Button icon={<UploadCloud size={16} />}>Chọn ảnh</Button>
            </Upload>
          </Form.Item>
          {modal.event && (
            <Form.Item name="isActive" label="Hiển thị" valuePropName="checked">
              <Switch checkedChildren="Hiện" unCheckedChildren="Ẩn" />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </>
  );
}
