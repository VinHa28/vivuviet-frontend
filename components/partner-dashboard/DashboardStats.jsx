import { Row, Col, Card, Statistic, Tag, Button } from "antd";
import {
  ShoppingOutlined,
  FileTextOutlined,
  GlobalOutlined,
  ArrowUpOutlined,
} from "@ant-design/icons";

const CARD_CLASS =
  "h-full [&>.ant-card-body]:p-3! sm:[&>.ant-card-body]:p-6!";

export default function DashboardStats({ stats, profile }) {
  const tier = profile?.partnerTier;

  const tierLabel = {
    basic: "Đối tác cơ bản",
    standard: "Đối tác tiêu chuẩn",
    premium: "Đối tác chiến lược",
  };

  const tierColor = {
    basic: "default",
    standard: "blue",
    premium: "gold",
  };

  return (
    <Row gutter={[{ xs: 12, sm: 16 }, { xs: 12, sm: 16 }]} className="mb-4! lg:mb-8!">
      <Col xs={12} lg={6}>
        <Card className={CARD_CLASS}>
          <Statistic
            title="Dịch vụ"
            value={stats.totalServices}
            prefix={<ShoppingOutlined />}
          />
        </Card>
      </Col>

      <Col xs={12} lg={6}>
        <Card className={CARD_CLASS}>
          <Statistic
            title="Bài viết"
            value={stats.totalPosts}
            prefix={<FileTextOutlined />}
          />
        </Card>
      </Col>

      <Col xs={12} lg={6}>
        <Card className={CARD_CLASS}>
          <Statistic
            title="Tổng lượt xem"
            value={stats.totalViews}
            prefix={<GlobalOutlined />}
          />
        </Card>
      </Col>

      <Col xs={12} lg={6}>
        <Card className={CARD_CLASS}>
          <div className="flex flex-col gap-3">
            <span className="ant-statistic-title">Gói hiện tại</span>

            <Tag
              color={tierColor[tier]}
              className="w-fit max-w-full whitespace-normal! text-[13px]! sm:text-[16px]!"
            >
              {tierLabel[tier]}
            </Tag>

            {tier !== "premium" && (
              <Button
                type="primary"
                icon={<ArrowUpOutlined />}
                size="small"
                style={{ width: "fit-content" }}
              >
                Nâng cấp gói
              </Button>
            )}
          </div>
        </Card>
      </Col>
    </Row>
  );
}
