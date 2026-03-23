"use client";

import { useState, useEffect, use } from "react";
import { Typography, Table, Card, Spin, Button, Row, Col, Divider, Tag, Breadcrumb } from "antd";
import { LeftOutlined, UserOutlined, ClockCircleOutlined, InfoCircleOutlined, TeamOutlined } from "@ant-design/icons";
import { getBookingLinkDetailAction } from "../action";
import dayjs from "dayjs";
import Link from "next/link";
import "dayjs/locale/ar";

dayjs.locale("ar");

const { Title, Text } = Typography;

export default function GamePublicDetailPage({ params }) {
  const { gamepublicid } = use(params);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  useEffect(() => {
    async function fetchData() {
      const res = await getBookingLinkDetailAction(gamepublicid);
      if (res.success) {
        setData(res.data);
      }
      setLoading(false);
    }
    fetchData();
  }, [gamepublicid]);

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh" }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!data) {
    return (
      <div style={{ textAlign: "center", marginTop: 50 }}>
        <Title level={4}>لم يتم العثور على تفاصيل المباراة</Title>
        <Link href="/booking">
          <Button type="primary">العودة إلى الحجوزات</Button>
        </Link>
      </div>
    );
  }

  // حساب المسجلين
  const registeredSum = data.players?.reduce((sum, p) => sum + (parseInt(p["كم شخص تحجز؟"]) || 1), 0) || 0;

  // إعداد أعمدة الجدول بناءً على الأسئلة
  const dynamicColumns = (data.questions || []).map((q, idx) => ({
    title: q.label,
    dataIndex: q.label,
    key: `custom_${idx}`,
    render: (text) => text || "-",
  }));

  const columns = [...dynamicColumns, {
    title: "وقت التسجيل",
    dataIndex: "registeredAt",
    key: "registeredAt",
    render: (iso) => <Text type="secondary">{dayjs(iso).format("DD/MM - h:mm a")}</Text>
  }];

  return (
    <div style={{ padding: 24, paddingBottom: 100 }}>
       <Breadcrumb style={{ marginBottom: 20 }}>
        <Breadcrumb.Item>
          <Link href="/booking">الحجوزات</Link>
        </Breadcrumb.Item>
        <Breadcrumb.Item>تفاصيل الرابط العام</Breadcrumb.Item>
      </Breadcrumb>

      <Row gutter={[24, 24]}>
        <Col xs={24} md={8}>
          <Card bordered={false} style={{ borderRadius: 16, boxShadow: "0 4px 12px rgba(0,0,0,.04)" }}>
            <Title level={4}>{data.title}</Title>
            <Divider style={{ margin: "16px 0" }} />
            
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                 <div style={{ width: 40, height: 40, borderRadius: "50%", background: "#eef2ff", color: "#4f7df3", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>
                   <ClockCircleOutlined />
                 </div>
                 <div>
                   <Text type="secondary" style={{ fontSize: 12, display: "block" }}>وقت المباراة</Text>
                   <Text strong>{dayjs(data.matchTime).format("dddd، DD MMMM - h:mm a")}</Text>
                 </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                 <div style={{ width: 40, height: 40, borderRadius: "50%", background: "#ecfdf5", color: "#10b981", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>
                   <TeamOutlined />
                 </div>
                 <div>
                   <Text type="secondary" style={{ fontSize: 12, display: "block" }}>حالة التسجيل</Text>
                   <Text strong>{registeredSum} / {data.maxPlayers} لاعب ({( (registeredSum / data.maxPlayers)*100 ).toFixed(1)}%)</Text>
                 </div>
              </div>

               <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                 <div style={{ width: 40, height: 40, borderRadius: "50%", background: "#fff1f0", color: "#ef4444", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>
                   <InfoCircleOutlined />
                 </div>
                 <div>
                   <Text type="secondary" style={{ fontSize: 12, display: "block" }}>حالة الرابط</Text>
                   {registeredSum >= data.maxPlayers ? <Tag color="red">مكتمل</Tag> : <Tag color="green">متاح للتسجيل</Tag>}
                 </div>
              </div>
            </div>
          </Card>
        </Col>

        <Col xs={24} md={16}>
          <Card 
            bordered={false} 
            title={`قائمة اللاعبين المسجلين (${data.players?.length || 0} استمارة)`}
            style={{ borderRadius: 16, boxShadow: "0 4px 12px rgba(0,0,0,.04)" }}
          >
            <Table 
              columns={columns} 
              dataSource={data.players} 
              rowKey={(record, index) => index}
              pagination={{ pageSize: 15 }}
              scroll={{ x: 'max-content' }}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
