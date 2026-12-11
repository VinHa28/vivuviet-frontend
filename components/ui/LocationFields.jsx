"use client";

import { useEffect, useMemo, useState } from "react";
import { Col, Form, Row, Select, message } from "antd";
import { getProvinces, getPublishedDestinations } from "@/services/destinationService";

const idOf = (v) => (v && typeof v === "object" ? v._id : v);

/**
 * Cặp field "Tỉnh/thành" (bắt buộc) + "Điểm đến" (tuỳ chọn, chỉ hiện điểm đến của tỉnh đã chọn).
 * Dùng bên trong <Form> của antd; giá trị là _id.
 *
 * Mặc định cho partner: tỉnh đang bật + điểm đến đã publish.
 * Admin truyền loader riêng để chọn được cả tỉnh ẩn / điểm đến nháp.
 *
 * @param {() => Promise<Array>} loadProvinces    [{ _id, name, isActive? }]
 * @param {() => Promise<Array>} loadDestinations [{ _id, name, status?, province: { _id } | id }]
 */
export default function LocationFields({
  loadProvinces = getProvinces,
  loadDestinations = getPublishedDestinations,
  provinceName = "province",
  destinationName = "destination",
  gutter = 20,
  showStatus = false,
  stacked = false, // true: hai field xếp dọc (cột hẹp)
}) {
  const form = Form.useFormInstance();
  const provinceId = Form.useWatch(provinceName, form);
  const destinationId = Form.useWatch(destinationName, form);
  const [provinces, setProvinces] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    Promise.all([loadProvinces(), loadDestinations()])
      .then(([p, d]) => {
        if (cancelled) return;
        setProvinces(Array.isArray(p) ? p : []);
        setDestinations(Array.isArray(d) ? d : []);
      })
      .catch(() => message.error("Không tải được danh sách tỉnh thành / điểm đến"))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [loadProvinces, loadDestinations]);

  const options = useMemo(
    () => destinations.filter((d) => provinceId && idOf(d.province) === provinceId),
    [destinations, provinceId],
  );

  // Đổi tỉnh -> bỏ điểm đến không thuộc tỉnh mới
  useEffect(() => {
    if (!destinationId || loading || !destinations.length) return;
    if (!options.some((d) => d._id === destinationId)) {
      form.setFieldValue(destinationName, undefined);
    }
  }, [options, destinationId, destinations.length, loading, form, destinationName]);

  return (
    <Row gutter={gutter}>
      <Col xs={24} md={stacked ? 24 : 12}>
        <Form.Item
          label="Tỉnh/thành"
          name={provinceName}
          rules={[{ required: true, message: "Vui lòng chọn tỉnh/thành!" }]}
        >
          <Select
            placeholder="Chọn tỉnh/thành"
            loading={loading}
            showSearch
            optionFilterProp="label"
            options={provinces.map((p) => ({
              value: p._id,
              label: showStatus && p.isActive === false ? `${p.name} (đang ẩn)` : p.name,
            }))}
          />
        </Form.Item>
      </Col>
      <Col xs={24} md={stacked ? 24 : 12}>
        <Form.Item
          label="Điểm đến (không bắt buộc)"
          name={destinationName}
          extra={provinceId && !options.length && !loading ? "Tỉnh này chưa có điểm đến" : undefined}
        >
          <Select
            placeholder={provinceId ? "Chọn điểm đến" : "Chọn tỉnh/thành trước"}
            disabled={!provinceId || !options.length}
            allowClear
            showSearch
            optionFilterProp="label"
            options={options.map((d) => ({
              value: d._id,
              label: showStatus && d.status === "draft" ? `${d.name} (nháp)` : d.name,
            }))}
          />
        </Form.Item>
      </Col>
    </Row>
  );
}
