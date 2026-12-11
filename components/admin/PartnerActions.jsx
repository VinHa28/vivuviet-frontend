"use client";

import { useState } from "react";
import Link from "next/link";
import { App, Button, Popconfirm, Space, Tooltip } from "antd";
import { CheckCircle, Eye, PauseCircle, PlayCircle, XCircle } from "lucide-react";
import { updatePartnerStatus } from "@/services/adminService";
import ReasonModal from "./ReasonModal";

/**
 * Nút thao tác trên một đối tác, tùy theo trạng thái:
 * - pending  : Duyệt / Từ chối (cần lý do)
 * - active   : Tạm dừng (cần lý do)
 * - inactive / rejected : Kích hoạt lại
 */
export default function PartnerActions({ partner, onChanged, showDetail = true }) {
  const { message } = App.useApp();
  const [reasonAction, setReasonAction] = useState(null); // "rejected" | "inactive" | null
  const [loading, setLoading] = useState(false);

  const changeStatus = async (status, reason = "") => {
    setLoading(true);
    try {
      const res = await updatePartnerStatus(partner._id, status, reason);
      if (res.data?.emailSent === false) {
        message.warning(res.message, 6);
      } else {
        message.success(res.message || "Cập nhật thành công");
      }
      setReasonAction(null);
      onChanged?.();
    } catch (error) {
      message.error(error.message || "Không thể cập nhật trạng thái đối tác");
      throw error; // giữ ReasonModal mở để sửa lý do
    } finally {
      setLoading(false);
    }
  };

  const status = partner.status;

  return (
    <>
      <Space size="small" wrap>
        {showDetail && (
          <Tooltip title="Xem chi tiết">
            <Link href={`/admin/partners/${partner._id}`}>
              <Button size="small" icon={<Eye size={14} />} />
            </Link>
          </Tooltip>
        )}

        {status === "pending" && (
          <>
            <Popconfirm
              title={`Phê duyệt ${partner.businessName || "đối tác"}?`}
              description="Đối tác sẽ nhận email kích hoạt tài khoản."
              okText="Duyệt"
              cancelText="Hủy"
              onConfirm={() => changeStatus("active").catch(() => {})}
            >
              <Button
                size="small"
                type="primary"
                loading={loading}
                icon={<CheckCircle size={14} />}
              >
                Duyệt
              </Button>
            </Popconfirm>
            <Button
              size="small"
              danger
              icon={<XCircle size={14} />}
              onClick={() => setReasonAction("rejected")}
            >
              Từ chối
            </Button>
          </>
        )}

        {status === "active" && (
          <Button
            size="small"
            icon={<PauseCircle size={14} />}
            onClick={() => setReasonAction("inactive")}
          >
            Tạm dừng
          </Button>
        )}

        {(status === "inactive" || status === "rejected") && (
          <Popconfirm
            title="Kích hoạt lại đối tác này?"
            okText="Kích hoạt"
            cancelText="Hủy"
            onConfirm={() => changeStatus("active").catch(() => {})}
          >
            <Button size="small" loading={loading} icon={<PlayCircle size={14} />}>
              Kích hoạt
            </Button>
          </Popconfirm>
        )}
      </Space>

      <ReasonModal
        open={Boolean(reasonAction)}
        title={reasonAction === "inactive" ? "Tạm dừng đối tác" : "Từ chối đối tác"}
        description={
          <>
            Đối tác: <strong>{partner.businessName}</strong>. Lý do sẽ được gửi qua email.
          </>
        }
        okText={reasonAction === "inactive" ? "Tạm dừng & gửi email" : "Từ chối & gửi email"}
        onConfirm={(reason) => changeStatus(reasonAction, reason)}
        onCancel={() => setReasonAction(null)}
      />
    </>
  );
}
