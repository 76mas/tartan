"use client";
import { useState } from "react";
import {
  Typography, Button, Table, Modal, Form, Input,
  InputNumber, DatePicker, Space, Tag, Popconfirm, message,
  Card, Statistic, Row, Col
} from "antd";
import {
  PlusOutlined, EditOutlined, DeleteOutlined,
  ArrowUpOutlined, DollarCircleOutlined, CalendarOutlined,
  CheckCircleOutlined
} from "@ant-design/icons";
import dayjs from "dayjs";

const { Title, Text } = Typography;

export default function RevenuesPage() {
  const [data, setData] = useState([
    { id: "1", source: "حجز ملعب - فريق النسور", amount: 25000, date: dayjs().toISOString(), description: "حجز ساعة كاملة" },
    { id: "2", source: "بطولة الربيع - رسوم اشتراك", amount: 100000, date: dayjs().subtract(1, "day").toISOString(), description: "اشتراك 4 فرق" },
    { id: "3", source: "إيرادات الكافتيريا", amount: 45000, date: dayjs().subtract(2, "day").toISOString(), description: "مبيعات يوم السبت" },
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form] = Form.useForm();
  const [messageApi, contextHolder] = message.useMessage();

  const handleAdd = () => {
    setEditingItem(null);
    form.resetFields();
    form.setFieldsValue({ date: dayjs() });
    setIsModalOpen(true);
  };

  const handleEdit = (record) => {
    setEditingItem(record);
    form.setFieldsValue({
      ...record,
      date: dayjs(record.date),
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    setData(data.filter(item => item.id !== id));
    messageApi.success("تم الحذف بنجاح");
  };

  const onFinish = (values) => {
    const newItem = {
      ...values,
      id: editingItem ? editingItem.id : Date.now().toString(),
      date: values.date.toISOString(),
    };

    if (editingItem) {
      setData(data.map(item => item.id === editingItem.id ? newItem : item));
      messageApi.success("تم التعديل بنجاح");
    } else {
      setData([newItem, ...data]);
      messageApi.success("تمت الإضافة بنجاح");
    }
    setIsModalOpen(false);
  };

  const columns = [
    {
      title: "مصدر الإيراد",
      dataIndex: "source",
      key: "source",
      render: (text) => <Text strong style={{ color: "#1e293b" }}>{text}</Text>,
    },
    {
      title: "المبلغ (د.ع)",
      dataIndex: "amount",
      key: "amount",
      render: (amount) => (
        <Tag color="green" style={{ borderRadius: 6, fontWeight: 700, fontSize: 13, padding: "2px 10px" }}>
          {amount.toLocaleString()}
        </Tag>
      ),
      sorter: (a, b) => a.amount - b.amount,
    },
    {
      title: "التاريخ",
      dataIndex: "date",
      key: "date",
      render: (date) => (
        <span style={{ color: "#64748b" }}>
          <CalendarOutlined style={{ marginLeft: 6 }} />
          {dayjs(date).format("YYYY-MM-DD")}
        </span>
      ),
      sorter: (a, b) => dayjs(a.date).unix() - dayjs(b.date).unix(),
    },
    {
      title: "الوصف",
      dataIndex: "description",
      key: "description",
      render: (text) => <Text type="secondary">{text || "—"}</Text>,
    },
    {
      title: "الإجراءات",
      key: "actions",
      width: 120,
      render: (_, record) => (
        <Space>
          <Button type="text" icon={<EditOutlined />} onClick={() => handleEdit(record)} style={{ color: "#4f7df3" }} />
          <Popconfirm title="هل أنت متأكد من الحذف؟" onConfirm={() => handleDelete(record.id)} okText="نعم" cancelText="لا">
            <Button type="text" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const totalRevenues = data.reduce((sum, item) => sum + item.amount, 0);

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto" }}>
      {contextHolder}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, flexWrap: "wrap", gap: 16 }}>
        <div>
          <Title level={3} style={{ margin: 0, color: "#1e293b" }}>الإيرادات</Title>
          <Text style={{ color: "#94a3b8" }}>سجل المداخيل، الحجوزات، والأنشطة المربحة للملعب</Text>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleAdd}
          style={{
            height: 40,
            borderRadius: 10,
            background: "linear-gradient(135deg, #10b981, #3b82f6)",
            border: "none",
            fontWeight: 600,
            boxShadow: "0 4px 12px rgba(16, 185, 129, 0.2)"
          }}
        >
          إضافة إيراد
        </Button>
      </div>

      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} md={8}>
          <Card bordered={false} style={{ borderRadius: 16, boxShadow: "0 4px 12px rgba(0,0,0,0.03)" }}>
            <Statistic
              title={<Text type="secondary">إجمالي الإيرادات</Text>}
              value={totalRevenues}
              precision={0}
              suffix="د.ع"
              valueStyle={{ color: "#10b981", fontWeight: 800 }}
              prefix={<DollarCircleOutlined style={{ marginLeft: 8 }} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Card bordered={false} style={{ borderRadius: 16, boxShadow: "0 4px 12px rgba(0,0,0,0.03)" }}>
            <Statistic
              title={<Text type="secondary">عدد العمليات</Text>}
              value={data.length}
              suffix="عملية"
              valueStyle={{ color: "#1e293b", fontWeight: 800 }}
              prefix={<CheckCircleOutlined style={{ marginLeft: 8 }} />}
            />
          </Card>
        </Col>
      </Row>

      <Card bordered={false} style={{ borderRadius: 16, boxShadow: "0 4px 20px rgba(0,0,0,0.04)" }}>
        <Table
          columns={columns}
          dataSource={data}
          rowKey="id"
          pagination={{ pageSize: 8 }}
          locale={{ emptyText: "لا توجد سجلات إيرادات" }}
        />
      </Card>

      <Modal
        title={editingItem ? "تعديل إيراد" : "إضافة إيراد جديد"}
        open={isModalOpen}
        onOk={() => form.submit()}
        onCancel={() => setIsModalOpen(false)}
        okText="حفظ"
        cancelText="إلغاء"
        centered
        width={450}
        okButtonProps={{ style: { borderRadius: 8, height: 38, background: "#10b981", border: "none" } }}
        cancelButtonProps={{ style: { borderRadius: 8, height: 38 } }}
      >
        <Form form={form} layout="vertical" onFinish={onFinish} style={{ marginTop: 20 }}>
          <Form.Item name="source" label={<Text strong>مصدر الإيراد</Text>} rules={[{ required: true, message: "يرجى إدخال المصدر" }]}>
            <Input placeholder="مثال: حجز ساعة كاملة" style={{ borderRadius: 8 }} />
          </Form.Item>
          
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="amount" label={<Text strong>المبلغ (د.ع)</Text>} rules={[{ required: true, message: "يرجى إدخال المبلغ" }]}>
                <InputNumber style={{ width: "100%", borderRadius: 8 }} min={0} placeholder="0" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="date" label={<Text strong>التاريخ</Text>} rules={[{ required: true }]}>
                <DatePicker style={{ width: "100%", borderRadius: 8 }} format="YYYY-MM-DD" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="description" label={<Text strong>ملاحظات (اختياري)</Text>}>
            <Input.TextArea placeholder="أضف تفاصيل أخرى..." rows={3} style={{ borderRadius: 8 }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
