"use client";

import { useCallback, useEffect, useState } from "react";
// Thêm Popconfirm để xác nhận trước khi xóa
import { Table, Button, Input, Form, Grid, message, Tag, Popconfirm } from "antd";
import {
  PlusOutlined,
  SearchOutlined,
  DeleteOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import ServiceModal from "./ServiceModal";
import {
  createPartnerServiceApi,
  deleteService,
  getMyServicesApi,
  updateService,
} from "@/services/partnerService";

export default function ServicesTab({}) {
  const [services, setServices] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("create");
  const [loading, setLoading] = useState(false);
  const [editingService, setEditingService] = useState(null);

  const [form] = Form.useForm();
  const screens = Grid.useBreakpoint();
  const isMobile = screens.md === false;

  // Fetch Services
  const fetchServices = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getMyServicesApi();
      setServices(res);
    } catch (error) {
      message.error(
        "Không thể tải danh sách dịch vụ: " + (error.message || "Lỗi hệ thống"),
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  const handleCreate = () => {
    setModalMode("create");
    form.resetFields();
    setModalOpen(true);
  };

  const handleEdit = (record) => {
    setModalMode("edit");
    const { image, ...rest } = record;

    form.setFieldsValue({
      ...rest,
      province: record.province?._id,
      destination: record.destination?._id,
    });
    setEditingService(record);
    setModalOpen(true);
  };

  // Hàm xử lý xóa
  const handleDelete = async (id) => {
    try {
      setLoading(true);
      const res = await deleteService(id);
      message.success("Đã xóa dịch vụ thành công");
      fetchServices();
    } catch (error) {
      message.error("Không thể xóa dịch vụ: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      const formData = new FormData();

      // Append các trường cơ bản
      formData.append("name", values.name);
      formData.append("type", values.type);
      formData.append("linkAffiliate", values.linkAffiliate);
      formData.append("priceFrom", values.priceFrom || 0);
      formData.append("priceTo", values.priceTo || 0);
      formData.append("address", values.address || "");
      formData.append("contactPhone", values.contactPhone || "");
      formData.append("description", values.description || "");
      formData.append("province", values.province);
      // Chuỗi rỗng = bỏ điểm đến
      formData.append("destination", values.destination || "");

      // Xử lý highlights
      if (values.highlights && Array.isArray(values.highlights)) {
        values.highlights.forEach((item) =>
          formData.append("highlights", item),
        );
      }

      if (values.image && values.image[0]?.originFileObj) {
        formData.append("image", values.image[0].originFileObj);
      }

      if (modalMode === "create") {
        await createPartnerServiceApi(formData);
        message.success("Yêu cầu tạo dịch vụ đã được gửi.");
      } else {
        const res = await updateService(editingService._id, formData);
        message.success(res.message || "Cập nhật dịch vụ thành công.");
      }

      setModalOpen(false);
      fetchServices();
      form.resetFields();
    } catch (error) {
      message.error(error.message || "Có lỗi xảy ra");
    } finally {
      setLoading(false);
    }
  };

  // Lọc theo ô tìm kiếm, gắn vào cột đầu của cả bảng và danh sách thẻ
  const nameFilter = {
    filteredValue: [searchText],
    onFilter: (value, record) =>
      record.name.toLowerCase().includes(value.toLowerCase()),
  };

  const renderLocation = (record) =>
    record.province ? (
      <>
        {record.province.name}
        {record.destination && <div className="text-xs text-gray-500">{record.destination.name}</div>}
      </>
    ) : (
      "N/A"
    );

  const renderPriceRange = (record) => (
    <span>
      {record.priceFrom?.toLocaleString()} -{" "}
      {record.priceTo?.toLocaleString()}
    </span>
  );

  const renderViews = (views) => (
    <span>
      <EyeOutlined style={{ marginRight: 4 }} />
      {views || 0}
    </span>
  );

  const renderStatus = (record) => {
    const config = {
      approved: { color: "green", text: "Đã duyệt" },
      pending: { color: "gold", text: "Chờ duyệt" },
      rejected: { color: "red", text: "Từ chối" },
    };
    const item = config[record.status] || { color: "blue", text: record.status };
    return (
      <div>
        <Tag color={item.color}>{item.text}</Tag>
        {record.status === "rejected" && record.rejectionReason && (
          <div className="text-xs text-red-600 mt-1 max-w-[220px]">
            Lý do: {record.rejectionReason}
          </div>
        )}
      </div>
    );
  };

  const renderActions = (record) => (
    <div style={{ display: "flex", gap: "8px" }}>
      <Button type="link" onClick={() => handleEdit(record)}>
        Chi tiết
      </Button>

      <Popconfirm
        title="Xóa dịch vụ"
        description="Bạn có chắc chắn muốn xóa dịch vụ này không?"
        onConfirm={() => handleDelete(record._id)}
        okText="Có"
        cancelText="Không"
        okButtonProps={{ danger: true, loading: loading }}
      >
        <Button type="link" danger icon={<DeleteOutlined />}>
          Xóa
        </Button>
      </Popconfirm>
    </div>
  );

  // Dưới md: mỗi dịch vụ là một thẻ, khỏi phải kéo ngang bảng để tới nút thao tác
  const mobileColumns = [
    {
      key: "card",
      ...nameFilter,
      render: (_, record) => (
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <span className="font-semibold min-w-0 wrap-break-word">{record.name}</span>
            <Tag color="blue" className="shrink-0 me-0!">{record.type}</Tag>
          </div>
          <div className="text-gray-600">{renderPriceRange(record)} VND</div>
          <div className="flex items-start justify-between gap-2 text-gray-600">
            <div>{renderLocation(record)}</div>
            {renderViews(record.views)}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            {renderStatus(record)}
            <div className="ms-auto -me-4">{renderActions(record)}</div>
          </div>
        </div>
      ),
    },
  ];

  const columns = [
    {
      title: "Tên dịch vụ",
      dataIndex: "name",
      ...nameFilter,
    },
    {
      title: "Loại",
      dataIndex: "type",
      render: (type) => <Tag color="blue">{type}</Tag>,
    },
    {
      title: "Giá từ",
      dataIndex: "priceFrom",
      render: (price) => (price != null ? `${price.toLocaleString("vi-VN")} VND` : "—"),
    },
    {
      title: "Địa điểm",
      key: "location",
      render: (_, record) => renderLocation(record),
    },
    {
      title: "Giá (VND)",
      key: "price",
      render: (_, record) => renderPriceRange(record),
    },
    {
      title: "Lượt xem",
      dataIndex: "views",
      key: "views",
      sorter: (a, b) => a.views - b.views,
      render: renderViews,
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      key: "status",
      render: (_, record) => renderStatus(record),
    },
    {
      title: "Thao tác",
      key: "action",
      render: (_, record) => renderActions(record),
    },
  ];

  return (
    <div>
      <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-3 mb-4">
        <div className="w-full sm:w-75">
          <Input
            prefix={<SearchOutlined />}
            placeholder="Tìm dịch vụ"
            onChange={(e) => setSearchText(e.target.value)}
          />
        </div>

        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
          Tạo dịch vụ
        </Button>
      </div>

      <Table
        columns={isMobile ? mobileColumns : columns}
        showHeader={!isMobile}
        scroll={screens.lg || isMobile ? undefined : { x: 960 }}
        dataSource={services}
        rowKey="_id"
        loading={loading}
      />

      <ServiceModal
        open={modalOpen}
        mode={modalMode}
        form={form}
        confirmLoading={loading}
        onCancel={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        service={editingService}
        fetchServices={fetchServices}
      />
    </div>
  );
}
