"use client";

import { useEffect, useMemo, useState } from "react";
import { Table, Button, Grid, Tag, Input, Select, Modal, Space, message } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { Search, Edit, Trash2 } from "lucide-react";

import TextEditorModal from "@/components/ui/TextEditorModal";
import ImageModal from "@/components/ui/ImageModal";
import {
  createPartnerPost,
  deletePartnerPost,
  getPartnerPosts,
  updatePartnerPost,
} from "@/services/partnerService";

const { Option } = Select;

export default function PostsTab() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);

  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [currentGallery, setCurrentGallery] = useState([]);

  const [currentPost, setCurrentPost] = useState(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const screens = Grid.useBreakpoint();
  const isMobile = screens.md === false;

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const res = await getPartnerPosts();
      setPosts(res.data);
    } catch (error) {
      console.error("Không thể tải bài viết", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleDeletePost = async (id) => {
    try {
      setLoading(true);
      await deletePartnerPost(id);
      message.success("Xóa bài viết thành công");
      fetchPosts();
    } catch (error) {
      message.error(error.message || "Xóa thất bại");
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = (id) => {
    Modal.confirm({
      title: "Xóa bài viết?",
      content: "Hành động này không thể hoàn tác!",
      okText: "Xác nhận",
      cancelText: "Hủy",
      okButtonProps: { danger: true },
      onOk: () => handleDeletePost(id),
    });
  };

  const filteredPosts = useMemo(() => {
    let data = [...posts];

    if (searchText) {
      data = data.filter((p) =>
        p.title?.toLowerCase().includes(searchText.toLowerCase())
      );
    }

    if (statusFilter !== "all") {
      data = data.filter((p) => p.status === statusFilter);
    }

    return data;
  }, [posts, searchText, statusFilter]);

  const renderBanner = (record) =>
    record.banner?.image ? (
      <img
        src={record.banner.image}
        className="w-24 rounded"
        alt={record.banner?.alt}
      />
    ) : (
      <span className="text-gray-400">—</span>
    );

  const renderStatus = (record) => {
    const config = {
      pending: { color: "warning", text: "Chờ duyệt" },
      approved: { color: "success", text: "Đã duyệt" },
      rejected: { color: "error", text: "Từ chối" },
    };
    return (
      <div>
        <Tag color={config[record.status]?.color}>
          {config[record.status]?.text ?? record.status}
        </Tag>
        {record.status === "rejected" && record.rejectionReason && (
          <div className="text-xs text-red-600 mt-1 max-w-[220px]">
            Lý do: {record.rejectionReason}
          </div>
        )}
      </div>
    );
  };

  const renderDate = (record) =>
    record.postedDate
      ? new Date(record.postedDate).toLocaleDateString("vi-VN")
      : new Date(record.createdAt).toLocaleDateString("vi-VN");

  const renderGallery = (record) =>
    record.gallery?.length ? (
      <button
        className="text-blue-500 hover:underline"
        onClick={() => {
          setCurrentGallery(record.gallery);
          setIsGalleryOpen(true);
        }}
      >
        {record.gallery.length} ảnh
      </button>
    ) : (
      <span>0</span>
    );

  const renderActions = (record, size = "small") => (
    <Space size="small">
      <Button
        type="primary"
        size={size}
        icon={<Edit size={14} />}
        onClick={() => {
          setCurrentPost(record);
          setEditorOpen(true);
        }}
      >
        Sửa
      </Button>
      <Button
        size={size}
        danger
        icon={<Trash2 size={14} />}
        onClick={() => confirmDelete(record._id)}
      >
        Xóa
      </Button>
    </Space>
  );

  // Dưới md: mỗi bài là một thẻ, khỏi phải kéo ngang bảng để tới nút thao tác
  const mobileColumns = [
    {
      key: "card",
      render: (_, record) => (
        <div className="space-y-3">
          <div className="flex items-start gap-3">
            {record.banner?.image && (
              <div className="shrink-0">{renderBanner(record)}</div>
            )}
            <div className="min-w-0">
              <div className="font-semibold text-gray-800 wrap-break-word">
                {record.title || "N/A"}
              </div>
              <div className="mt-1 flex gap-3 text-gray-500">
                {renderDate(record)}
                {record.gallery?.length > 0 && renderGallery(record)}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            {renderStatus(record)}
            <div className="ms-auto">{renderActions(record, "middle")}</div>
          </div>
        </div>
      ),
    },
  ];

  const columns = [
    {
      title: "Tiêu đề",
      key: "title",
      render: (_, record) => (
        <div className="font-semibold text-gray-800">
          {record.title || "N/A"}
        </div>
      ),
    },
    { title: "Banner", key: "banner", render: (_, record) => renderBanner(record) },
    { title: "Trạng thái", key: "status", render: (_, record) => renderStatus(record) },
    { title: "Ngày viết", key: "postedDate", render: (_, record) => renderDate(record) },
    { title: "Thư viện", key: "gallery", render: (_, record) => renderGallery(record) },
    { title: "Hành động", key: "action", render: (_, record) => renderActions(record) },
  ];

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold">Bài viết</h3>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => {
            setCurrentPost(null);
            setEditorOpen(true);
          }}
        >
          Tạo bài viết
        </Button>
      </div>

      {/* Search + Filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="w-full sm:w-70">
          <Input
            placeholder="Tìm kiếm bài viết..."
            prefix={<Search size={16} />}
            onChange={(e) => setSearchText(e.target.value)}
            allowClear
          />
        </div>
        <div className="w-full sm:w-45">
          <Select
            value={statusFilter}
            onChange={setStatusFilter}
            style={{ width: "100%" }}
          >
            <Option value="all">Tất cả trạng thái</Option>
            <Option value="pending">Chờ duyệt</Option>
            <Option value="approved">Đã duyệt</Option>
            <Option value="rejected">Từ chối</Option>
          </Select>
        </div>
      </div>

      {/* Table */}
      <Table
        columns={isMobile ? mobileColumns : columns}
        showHeader={!isMobile}
        scroll={screens.lg || isMobile ? undefined : { x: 760 }}
        dataSource={filteredPosts}
        rowKey="_id"
        loading={loading}
        pagination={{ pageSize: 8 }}
      />

      {/* Image Gallery Modal */}
      <ImageModal
        isGalleryOpen={isGalleryOpen}
        setIsGalleryOpen={setIsGalleryOpen}
        currentGallery={currentGallery}
      />

      {/* Editor Modal */}
      <TextEditorModal
        isOpenModal={editorOpen}
        initialData={currentPost}
        onSubmit={async (formData, { isEdit }) => {
          if (isEdit) {
            await updatePartnerPost(currentPost._id, formData);
            message.success("Đã cập nhật, bài viết sẽ hiển thị lại sau khi được duyệt");
          } else {
            await createPartnerPost(formData);
            message.success("Gửi bài viết thành công, vui lòng chờ phê duyệt!");
          }
        }}
        onCloseModal={() => {
          setEditorOpen(false);
          setCurrentPost(null);
          fetchPosts();
        }}
      />
    </div>
  );
}