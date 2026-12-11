"use client";

import { useEffect, useState } from "react";
import { Input, Modal } from "antd";

const MIN_LENGTH = 10; // khớp với validate ở backend

/**
 * Modal nhập lý do (từ chối / tạm dừng). onConfirm(reason) trả Promise;
 * modal tự hiện trạng thái loading và chỉ đóng khi onConfirm thành công.
 */
export default function ReasonModal({
  open,
  title,
  description,
  okText = "Xác nhận",
  onConfirm,
  onCancel,
}) {
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) setReason("");
  }, [open]);

  const tooShort = reason.trim().length < MIN_LENGTH;

  const handleOk = async () => {
    setSubmitting(true);
    try {
      await onConfirm(reason.trim());
    } catch {
      // Lỗi đã được trang gọi hiển thị; giữ modal mở để người dùng thử lại
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      title={<span className="text-red-600 font-bold">{title}</span>}
      open={open}
      onOk={handleOk}
      onCancel={onCancel}
      okText={okText}
      cancelText="Hủy"
      okButtonProps={{ danger: true, disabled: tooShort }}
      confirmLoading={submitting}
      destroyOnHidden
    >
      {description && <p className="text-sm mb-3">{description}</p>}
      <Input.TextArea
        rows={4}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder="Nhập lý do cụ thể để đối tác biết cần chỉnh sửa gì..."
        showCount
        maxLength={500}
      />
      <p className="text-[11px] text-gray-400 mt-2 italic">
        * Tối thiểu {MIN_LENGTH} ký tự. Lý do sẽ được gửi cho đối tác.
      </p>
    </Modal>
  );
}
