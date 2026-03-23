"use client";
import { useState, useEffect } from "react";
import { Row, Col, Card, Typography, Select, Table, Tag } from "antd";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell
} from "recharts";
import { getAdminStatsAction } from "../action";
import { Divider } from "antd";
const { Title, Text } = Typography;

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#a855f7'];

export default function AdminStatsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setLoading(true);
    const res = await getAdminStatsAction();
    if (res.success) setData(res.data);
    setLoading(false);
  };

  const revenueData = [
    { month: "يناير", revenue: 450000 },
    { month: "فبراير", revenue: 520000 },
    { month: "مارس", revenue: 610000 },
    { month: "أبريل", revenue: 750000 },
    { month: "مايو", revenue: 890000 },
    { month: "يونيو", revenue: 1050000 },
  ];

  const subscriptionStatus = [
      { name: "نشط", value: 85 },
      { name: "منتهي", value: 10 },
      { name: "قيد المراجعة", value: 5 },
  ];

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <Title level={4} style={{ margin: 0 }}>تحليلات النظام الشاملة</Title>
        <Text style={{ color: "#94a3b8" }}>مراقبة أداء الملاعب والإيرادات الإجمالية</Text>
      </div>

      <Row gutter={[20, 20]}>
        <Col xs={24} lg={16}>
          <Card bordered={false} title="حجم الإيرادات الإجمالية للنظام (تقديري)" style={{ borderRadius: 16 }}>
             <div style={{ height: 350, marginTop: 20 }}>
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={revenueData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#94a3b8" }} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#94a3b8" }} />
                        <Tooltip cursor={{ fill: "#f8fafc" }} contentStyle={{ borderRadius: 10, border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }} />
                        <Bar 
                            dataKey="revenue" 
                            fill="#6366f1" 
                            radius={[6, 6, 0, 0]} 
                            barSize={32}
                            label={{ position: 'top', fontSize: 10, fill: '#6366f1' }}
                        />
                    </BarChart>
                </ResponsiveContainer>
             </div>
          </Card>
        </Col>
        
        <Col xs={24} lg={8}>
          <Card bordered={false} title="حالة اشتراكات الملاعب" style={{ borderRadius: 16 }}>
             <div style={{ height: 350, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={subscriptionStatus}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {subscriptionStatus.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip />
                        <Legend verticalAlign="bottom" height={36}/>
                    </PieChart>
                </ResponsiveContainer>
             </div>
          </Card>
        </Col>
      </Row>

      <Row gutter={[20, 20]} style={{ marginTop: 24 }}>
         <Col span={24}>
            <Card bordered={false} title="تحليل أداء المحافظات" style={{ borderRadius: 16 }}>
               <Row gutter={40} align="middle">
                  <Col xs={24} md={12}>
                     <div style={{ padding: 20 }}>
                        <div style={{ marginBottom: 20, display: "flex", justifyContent: "space-between" }}>
                           <Text>بغداد - الرصافة</Text>
                           <Text strong>45%</Text>
                        </div>
                        <div style={{ height: 8, background: "#f1f5f9", borderRadius: 4 }}>
                           <div style={{ height: "100%", width: "45%", background: "#6366f1", borderRadius: 4 }} />
                        </div>

                        <div style={{ margin: "20px 0", display: "flex", justifyContent: "space-between" }}>
                           <Text>بغداد - الكرخ</Text>
                           <Text strong>30%</Text>
                        </div>
                        <div style={{ height: 8, background: "#f1f5f9", borderRadius: 4 }}>
                           <div style={{ height: "100%", width: "30%", background: "#10b981", borderRadius: 4 }} />
                        </div>

                        <div style={{ margin: "20px 0", display: "flex", justifyContent: "space-between" }}>
                           <Text>البصرة</Text>
                           <Text strong>15%</Text>
                        </div>
                        <div style={{ height: 8, background: "#f1f5f9", borderRadius: 4 }}>
                           <div style={{ height: "100%", width: "15%", background: "#f59e0b", borderRadius: 4 }} />
                        </div>
                        
                        <div style={{ marginTop: 20, display: "flex", justifyContent: "space-between" }}>
                           <Text>المحافظات الأخرى</Text>
                           <Text strong>10%</Text>
                        </div>
                        <div style={{ height: 8, background: "#f1f5f9", borderRadius: 4 }}>
                           <div style={{ height: "100%", width: "10%", background: "#ef4444", borderRadius: 4 }} />
                        </div>
                     </div>
                  </Col>
                  <Col xs={24} md={12}>
                     <div style={{ background: "#f8fafc", padding: 32, borderRadius: 20, textAlign: "center" }}>
                         <Title level={2} style={{ color: "#6366f1", margin: 0 }}>88%</Title>
                         <Text strong style={{ fontSize: 16 }}>معدل النمو السنوي</Text>
                         <Divider style={{ margin: "16px 0" }} />
                         <Text style={{ color: "#94a3b8" }}>تشير البيانات إلى زيادة كبيرة في طلب الاشتراكات خلال الربع الأخير من العام الحالي بمعدل نمو ملحوظ.</Text>
                     </div>
                  </Col>
               </Row>
            </Card>
         </Col>
      </Row>
    </div>
  );
}
