"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { App, Button, Input, Popconfirm, Segmented, Select, Space, Table, Tag } from "antd";
import { CheckCircle, Edit, Plus, Search, Trash2, XCircle } from "lucide-react";
import {
  createPost,
  deletePost,
  getAllPosts,
  getDestinations,
  getProvinces,
  updatePost,
  updatePostStatus,
} from "@/services/adminService";
import { useActionColumnFixed } from "@/hooks/useActionColumnFixed";
import PageHeader from "@/components/admin/PageHeader";
import ReasonModal from "@/components/admin/ReasonModal";
import { StatusTag } from "@/components/admin/StatusTag";
import { REVIEW_STATUS, formatDate } from "@/components/admin/constants";
import TextEditorModal from "@/components/ui/TextEditorModal";
import ImageModal from "@/components/ui/ImageModal";
import { locationColumn } from "@/components/admin/LocationCell";

const STATUS_TABS = [
  { value: "all", label: "Tất cả" },
  { value: "pending", label: "Chờ duyệt" },
  { value: "approved", label: "Đã duyệt" },
  { value: "rejected", label: "Từ chối" },
];

export default function PostsPage() {
  const { message } = App.useApp();
  const actionFixed = useActionColumnFixed();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [source, setSource] = useState("all");

  const [editor, setEditor] = useState({ open: false, post: null });
  const [rejecting, setRejecting] = useState(null);
  const [gallery, setGallery] = useState(null);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllPosts();
      setPosts(Array.isArray(data) ? data : []);
    } catch (error) {
      message.error(error.message || "Không thể tải bài viết");
    } finally {
      setLoading(false);
    }
  }, [message]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return posts.filter(
      (p) =>
        (status === "all" || p.status === status) &&
        (source === "all" || p.postType === source) &&
        (!keyword || p.title?.toLowerCase().includes(keyword)),
    );
  }, [posts, search, status, source]);

  const runAction = async (action, successText) => {
    try {
      const res = await action();
      message.success(res?.message || successText);
      fetchPosts();
    } catch (error) {
      message.error(error.message || "Thao tác thất bại");
      throw error;
    }
  };

  const handleSubmit = async (formData, { isEdit }) => {
    if (isEdit) {
      await updatePost(editor.post._id, formData);
      message.success("Cập nhật bài viết thành công");
    } else {
      await createPost(formData);
      message.success("Tạo bài viết thành công");
    }
    fetchPosts();
  };

  const columns = [
    {
      title: "Bài viết",
      key: "title",
      render: (_, record) => (
        <div className="flex items-center gap-3">
          {record.banner?.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={record.banner.image}
              alt={record.banner.alt || record.title}
              className="w-24 h-14 rounded object-cover shrink-0"
            />
          ) : (
            <div className="w-24 h-14 rounded bg-gray-100 shrink-0" />
          )}
          <div className="font-semibold">{record.title || "N/A"}</div>
        </div>
      ),
    },
    locationColumn,
    {
      title: "Người viết",
      key: "createdBy",
      render: (_, record) =>
        record.postType === "system" ? (
          <Tag color="purple">Hệ thống</Tag>
        ) : (
          record.createdBy?.businessName || record.createdBy?.email || "N/A"
        ),
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      render: (s, r) => <StatusTag status={s} config={REVIEW_STATUS} reason={r.rejectionReason} />,
    },
    {
      title: "Ngày đăng",
      key: "postedDate",
      sorter: (a, b) =>
        new Date(a.postedDate || a.createdAt) - new Date(b.postedDate || b.createdAt),
      render: (_, record) => formatDate(record.postedDate || record.createdAt),
    },
    {
      title: "Thư viện",
      key: "gallery",
      render: (_, record) =>
        record.gallery?.length ? (
          <Button type="link" size="small" onClick={() => setGallery(record.gallery)}>
            {record.gallery.length} ảnh
          </Button>
        ) : (
          0
        ),
    },
    {
      title: "Thao tác",
      key: "action",
      fixed: actionFixed,
      render: (_, record) => (
        <Space size="small" wrap>
          <Button
            size="small"
            icon={<Edit size={14} />}
            onClick={() => setEditor({ open: true, post: record })}
          >
            Sửa
          </Button>
          {record.status !== "approved" && (
            <Popconfirm
              title="Duyệt bài viết này?"
              okText="Duyệt"
              cancelText="Hủy"
              onConfirm={() =>
                runAction(
                  () => updatePostStatus(record._id, "approved"),
                  "Đã duyệt bài viết",
                ).catch(() => {})
              }
            >
              <Button size="small" type="primary" icon={<CheckCircle size={14} />}>
                Duyệt
              </Button>
            </Popconfirm>
          )}
          {record.status !== "rejected" && (
            <Button
              size="small"
              danger
              icon={<XCircle size={14} />}
              onClick={() => setRejecting(record)}
            >
              Từ chối
            </Button>
          )}
          <Popconfirm
            title="Xóa bài viết?"
            description="Ảnh banner và thư viện cũng bị xóa, không thể hoàn tác."
            okText="Xóa"
            okButtonProps={{ danger: true }}
            cancelText="Hủy"
            onConfirm={() =>
              runAction(() => deletePost(record._id), "Đã xóa bài viết").catch(() => {})
            }
          >
            <Button size="small" danger type="text" icon={<Trash2 size={14} />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Quản lý bài viết"
        description="Viết bài cho điểm đến và duyệt bài từ đối tác"
        extra={
          <Button
            type="primary"
            icon={<Plus size={16} />}
            onClick={() => setEditor({ open: true, post: null })}
          >
            Tạo bài viết
          </Button>
        }
      />

      <div className="flex flex-wrap justify-between gap-4 mb-4">
        <Segmented className="max-w-full overflow-x-auto" options={STATUS_TABS} value={status} onChange={setStatus} />
        <Space wrap>
          <Select
            value={source}
            onChange={setSource}
            style={{ width: 160 }}
            options={[
              { value: "all", label: "Mọi nguồn" },
              { value: "system", label: "Hệ thống" },
              { value: "partner", label: "Đối tác" },
            ]}
          />
          <Input
            allowClear
            prefix={<Search size={16} className="text-gray-400" />}
            placeholder="Tìm theo tiêu đề..."
            style={{ width: 280, maxWidth: "100%" }}
            onChange={(e) => setSearch(e.target.value)}
          />
        </Space>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-4">
        <Table
          rowKey="_id"
          columns={columns}
          dataSource={filtered}
          loading={loading}
          scroll={{ x: 1100 }}
          pagination={{ pageSize: 10, showTotal: (t) => `${t} bài viết` }}
        />
      </div>

      <TextEditorModal
        isOpenModal={editor.open}
        initialData={editor.post}
        onSubmit={handleSubmit}
        onCloseModal={() => setEditor({ open: false, post: null })}
        loadProvinces={getProvinces}
        loadDestinations={getDestinations}
        showLocationStatus
        submitText={editor.post ? "Cập nhật" : "Đăng bài (duyệt ngay)"}
      />

      <ImageModal
        isGalleryOpen={Boolean(gallery)}
        setIsGalleryOpen={() => setGallery(null)}
        currentGallery={gallery || []}
      />

      <ReasonModal
        open={Boolean(rejecting)}
        title="Từ chối bài viết"
        description={
          <>
            Bài viết: <strong>{rejecting?.title}</strong>
          </>
        }
        okText="Từ chối"
        onConfirm={(reason) =>
          runAction(
            () => updatePostStatus(rejecting._id, "rejected", reason),
            "Đã từ chối bài viết",
          ).then(() => setRejecting(null))
        }
        onCancel={() => setRejecting(null)}
      />
    </>
  );
}
