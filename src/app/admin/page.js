"use client";
import { useState, useEffect } from "react";
import { Typography, Row, Col, Card, Statistic, Table, Tag, Spin } from "antd";
import {
  ShopOutlined,
  CalendarOutlined,
  UserAddOutlined,
  TeamOutlined,
  ArrowUpOutlined,
  LoadingOutlined,
} from "@ant-design/icons";
import { getAdminStatsAction, getOwnersAction } from "./action";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";

const { Title, Text } = Typography;

export default function AdminHomePage() {
  const [stats, setStats] = useState(null);
  const [recentCourts, setRecentCourts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const [statsRes, courtsRes] = await Promise.all([
        getAdminStatsAction(),
        getOwnersAction()
    ]);
    if (statsRes.success) setStats(statsRes.data);
    if (courtsRes.success) setRecentCourts(courtsRes.data.slice(0, 5));
    setLoading(false);
  };

  const StatCard = ({ title, value, icon, color, trend }) => (
    <Card bordered={false} style={{ height: "100%", borderRadius: 16, boxShadow: "0 2px 8px rgba(0,0,0,0.03)" }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div>
          <Statistic
            title={<Text style={{ color: "#64748b", fontSize: 13, display: "block", marginBottom: 4 }}>{title}</Text>}
            value={value}
            valueStyle={{ color: "#1e293b", fontWeight: 700, fontSize: 24 }}
          />
          {trend && (
            <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 4 }}>
              <Tag color="success" icon={<ArrowUpOutlined />} style={{ borderRadius: 20, border: "none", fontSize: 11 }}>
                {trend}%
              </Tag>
              <Text style={{ fontSize: 11, color: "#94a3b8" }}>هذا الشهر</Text>
            </div>
          )}
        </div>
        <div style={{
            width: 48,
            height: 48,
            borderRadius: 12,
            background: `${color}14`,
            color: color,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 22
        }}>
            {icon}
        </div>
      </div>
    </Card>
  );

  if (loading) {
    return (
      <div style={{ height: "70vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Spin indicator={<LoadingOutlined style={{ fontSize: 40, color: "#6366f1" }} spin />} />
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <Title level={4} style={{ margin: 0 }}>مرحباً بعودتك، محمود عباس</Title>
        <Text style={{ color: "#94a3b8" }}>نظرة شاملة لنظام تارتان لإدارة الملاعب</Text>
      </div>

      <Row gutter={[20, 20]}>
        <Col xs={24} sm={12} lg={6}>
          <StatCard title="إجمالي الملاعب" value={stats?.totalOwners || 0} icon={<ShopOutlined />} color="#6366f1" trend={stats?.trend} />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard title="إجمالي الحجوزات" value={stats?.totalBookings || 0} icon={<CalendarOutlined />} color="#10b981" trend={10} />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard title="إجمالي اللاعبين" value={stats?.totalPlayers || 0} icon={<TeamOutlined />} color="#f59e0b" />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard title="جديد الملاعب (أسبوعياً)" value={stats?.monthlyStats?.[new Date().getMonth()]?.courts || 0} icon={<UserAddOutlined />} color="#a855f7" />
        </Col>
      </Row>

      <Row gutter={[20, 20]} style={{ marginTop: 24 }}>
        {/* رسم بياني لنمو الملاعب */}
        <Col xs={24} lg={16}>
          <Card 
            title={<Title level={5} style={{ margin: 0, color: "#1e293b" }}>نمو أعداد الملاعب الجديدة</Title>}
            bordered={false} 
            style={{ borderRadius: 16, height: "100%", boxShadow: "0 2px 8px rgba(0,0,0,0.03)" }}
          >
            <div style={{ height: 300, width: "100%", marginTop: 20 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats?.monthlyStats || []}>
                  <defs>
                    <linearGradient id="colorCourts" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                  <Tooltip 
                    contentStyle={{ borderRadius: 10, border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}
                    itemStyle={{ color: "#6366f1", fontWeight: 700 }}
                  />
                  <Area type="monotone" dataKey="courts" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorCourts)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </Col>

        {/* قائمة آخر الملاعب المنضمة */}
        <Col xs={24} lg={8}>
          <Card 
            title={<Title level={5} style={{ margin: 0, color: "#1e293b" }}>أحدث الملاعب المنضمة</Title>}
            bordered={false} 
            style={{ borderRadius: 16, minHeight: 400, boxShadow: "0 2px 8px rgba(0,0,0,0.03)" }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {recentCourts.map((c, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 0", borderBottom: i < recentCourts.length - 1 ? "1px solid #f1f5f9" : "none" }}>
                   <div style={{ width: 40, height: 40, borderRadius: 10, background: "#f8fafc", color: "#6366f1", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, border: "1px solid #e2e8f0" }}>
                      <ShopOutlined />
                   </div>
                   <div style={{ flex: 1, minWidth: 0 }}>
                      <Text strong style={{ fontSize: 13, display: "block" }}>{c.courtName}</Text>
                      <Text style={{ fontSize: 11, color: "#94a3b8" }}>{c.location || "غير محدد"}</Text>
                   </div>
                   <Tag color="blue" style={{ borderRadius: 20, border: "none", fontSize: 10, fontWeight: 700 }}>
                      {(c._count.bookings || 0) + (c._count.bookingLinks || 0)} حجز
                   </Tag>
                </div>
              ))}
              {recentCourts.length === 0 && (
                <div style={{ textAlign: "center", padding: 40, color: "#94a3b8" }}>لا توجد ملاعب مسجلة حالياً</div>
              )}
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
