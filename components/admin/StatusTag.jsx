import { Tag, Tooltip } from "antd";
import { PARTNER_TIERS } from "./constants";

/** Tag trạng thái theo một bảng cấu hình { key: { color, text } } */
export function StatusTag({ status, config, reason }) {
  const item = config[status] || { color: "default", text: status || "—" };
  const tag = <Tag color={item.color}>{item.text}</Tag>;
  return reason ? <Tooltip title={`Lý do: ${reason}`}>{tag}</Tooltip> : tag;
}

export function TierTag({ tier }) {
  const item = PARTNER_TIERS[tier] || PARTNER_TIERS.basic;
  return (
    <Tag color={item.color} className="font-semibold">
      {item.label}
    </Tag>
  );
}
