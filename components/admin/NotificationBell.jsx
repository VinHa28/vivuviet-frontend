"use client";

import { useCallback, useEffect, useState } from "react";
import { Badge, Button, Empty, Popover } from "antd";
import { Bell } from "lucide-react";
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/services/adminService";

const POLL_INTERVAL = 60_000; // 1 phút

const formatTime = (dateString) => {
  const date = new Date(dateString);
  const diffInMinutes = Math.floor((Date.now() - date) / 60_000);

  if (diffInMinutes < 1) return "Vừa xong";
  if (diffInMinutes < 60) return `${diffInMinutes} phút trước`;
  if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)} giờ trước`;
  return date.toLocaleDateString("vi-VN");
};

export default function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);

  const fetchNotifications = useCallback(async () => {
    try {
      const data = await getNotifications();
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (error) {
      console.error("Fetch notifications error:", error);
    }
  }, []);

  useEffect(() => {
    // Lần tải đầu + polling: state chỉ được set sau khi API trả về
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchNotifications();
    const timer = setInterval(fetchNotifications, POLL_INTERVAL);
    return () => clearInterval(timer);
  }, [fetchNotifications]);

  const handleRead = async (notification) => {
    if (notification.isRead) return;
    // Cập nhật lạc quan cho UI phản hồi ngay
    setNotifications((list) =>
      list.map((n) => (n._id === notification._id ? { ...n, isRead: true } : n)),
    );
    setUnreadCount((count) => Math.max(count - 1, 0));
    try {
      await markNotificationRead(notification._id);
    } catch {
      fetchNotifications();
    }
  };

  const handleReadAll = async () => {
    try {
      await markAllNotificationsRead();
      setNotifications((list) => list.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error("Mark all read error:", error);
    }
  };

  const content = (
    <div className="w-[340px] max-w-[calc(100vw-56px)]">
      <div className="flex justify-between items-center pb-2 mb-2 border-b">
        <span className="font-bold">Thông báo</span>
        <Button type="link" size="small" onClick={handleReadAll} disabled={!unreadCount}>
          Đánh dấu tất cả đã đọc
        </Button>
      </div>
      <div className="max-h-[420px] overflow-y-auto space-y-1">
        {notifications.length === 0 ? (
          <Empty description="Không có thông báo" image={Empty.PRESENTED_IMAGE_SIMPLE} />
        ) : (
          notifications.map((n) => (
            <button
              key={n._id}
              type="button"
              onClick={() => handleRead(n)}
              className={`w-full text-left p-3 rounded-md transition-colors ${
                n.isRead
                  ? "hover:bg-gray-50"
                  : "bg-red-50/60 hover:bg-red-50 border-l-4 border-primary"
              }`}
            >
              <p className={`text-sm ${n.isRead ? "font-medium" : "font-bold"}`}>
                {n.title}
              </p>
              <p className="text-xs text-gray-600 mt-1 leading-snug">{n.message}</p>
              <p className="text-[10px] text-gray-400 mt-1 uppercase">
                {formatTime(n.createdAt)}
              </p>
            </button>
          ))
        )}
      </div>
    </div>
  );

  return (
    <Popover
      content={content}
      trigger="click"
      placement="bottomRight"
      open={open}
      onOpenChange={setOpen}
    >
      <Badge count={unreadCount} size="small">
        <Button
          shape="circle"
          icon={<Bell size={18} />}
          aria-label={`Thông báo (${unreadCount} chưa đọc)`}
        />
      </Badge>
    </Popover>
  );
}
