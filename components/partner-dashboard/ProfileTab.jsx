"use client";

import { useEffect, useState } from "react";
import { Form, Input, Row, Col, Avatar, Upload, Button, Card, message } from "antd";
import {
  UploadOutlined,
  UserOutlined,
  ShoppingOutlined,
  PhoneOutlined,
  GlobalOutlined,
  FacebookOutlined,
} from "@ant-design/icons";
import { updateMyProfile } from "@/services/partnerService";
import { useAuth } from "@/contexts/AuthContext";

const MAX_LOGO_MB = 3;

export default function ProfileTab({ profile, onUpdated }) {
  const [form] = Form.useForm();
  const { refreshUser } = useAuth();
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(profile?.logo);
  const [saving, setSaving] = useState(false);

  // Giải phóng object URL của ảnh xem trước khi đổi ảnh / rời trang
  useEffect(() => {
    return () => {
      if (logoPreview?.startsWith("blob:")) URL.revokeObjectURL(logoPreview);
    };
  }, [logoPreview]);

  const beforeLogoUpload = (file) => {
    if (!file.type.startsWith("image/")) {
      message.error("Chỉ chấp nhận tệp hình ảnh");
      return Upload.LIST_IGNORE;
    }
    if (file.size / 1024 / 1024 >= MAX_LOGO_MB) {
      message.error(`Logo phải nhỏ hơn ${MAX_LOGO_MB}MB`);
      return Upload.LIST_IGNORE;
    }
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
    return false; // gửi cùng form khi bấm Lưu
  };

  const handleSave = async (values) => {
    setSaving(true);
    try {
      const formData = new FormData();
      ["businessName", "phone", "website", "fanpage"].forEach((key) =>
        formData.append(key, values[key] || ""),
      );
      if (logoFile) formData.append("logo", logoFile);

      const res = await updateMyProfile(formData);
      message.success(res.message || "Cập nhật hồ sơ thành công");
      setLogoFile(null);
      await refreshUser(); // cập nhật tên/logo trên Header
      onUpdated?.();
    } catch (error) {
      message.error(error.message || "Cập nhật hồ sơ thất bại");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Form layout="vertical" form={form} initialValues={profile} onFinish={handleSave}>
      <Card className="[&>.ant-card-body]:p-4! lg:[&>.ant-card-body]:p-6!">
        <Row gutter={[32, 24]} align="middle">
          <Col
            xs={24}
            md={6}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 16,
            }}
          >
            <Avatar size={120} src={logoPreview} icon={<UserOutlined />} />

            <Upload accept="image/*" beforeUpload={beforeLogoUpload} showUploadList={false}>
              <Button icon={<UploadOutlined />}>Đổi logo</Button>
            </Upload>
            {logoFile && (
              <span className="text-xs text-gray-500">Bấm “Lưu thay đổi” để cập nhật logo</span>
            )}
          </Col>

          <Col xs={24} md={18}>
            <Row gutter={16}>
              <Col xs={24} sm={12}>
                <Form.Item
                  label="Tên doanh nghiệp"
                  name="businessName"
                  rules={[
                    { required: true, message: "Vui lòng nhập tên doanh nghiệp" },
                    { min: 3, message: "Tối thiểu 3 ký tự" },
                  ]}
                >
                  <Input prefix={<ShoppingOutlined />} />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12}>
                <Form.Item
                  label="Số điện thoại"
                  name="phone"
                  rules={[
                    { pattern: /^[0-9]{10,11}$/, message: "Số điện thoại gồm 10-11 chữ số" },
                  ]}
                >
                  <Input prefix={<PhoneOutlined />} />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12}>
                <Form.Item label="Website" name="website" rules={[{ type: "url", message: "URL không hợp lệ" }]}>
                  <Input prefix={<GlobalOutlined />} placeholder="https://..." />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12}>
                <Form.Item label="Fanpage" name="fanpage" rules={[{ type: "url", message: "URL không hợp lệ" }]}>
                  <Input prefix={<FacebookOutlined />} placeholder="https://facebook.com/..." />
                </Form.Item>
              </Col>

              <Col span={24}>
                <Form.Item label="Email" name="email">
                  <Input disabled />
                </Form.Item>
              </Col>
            </Row>

            <Button type="primary" htmlType="submit" loading={saving} className="w-full sm:w-auto">
              Lưu thay đổi
            </Button>
          </Col>
        </Row>
      </Card>
    </Form>
  );
}
