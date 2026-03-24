"use client";
import { useState } from "react";
import {
  Typography, Button, Table, Modal, Form, Input,
  Select, Space, Tag, Popconfirm, message,
  Card, Avatar, Row, Col, Statistic, Tooltip,
  Skeleton
} from "antd";
import {
  PlusOutlined, EditOutlined, DeleteOutlined,
  UserOutlined, PhoneOutlined, PushpinOutlined,
  SearchOutlined, TeamOutlined, UsergroupAddOutlined
} from "@ant-design/icons";

import {
  getPlayersAction,
  createPlayerAction,
  updatePlayerAction,
  deletePlayerAction
} from "./action";
import { useEffect } from "react";

const { Title, Text } = Typography;

const POSITIONS = [
  { value: "حارس مرمى", label: "حارس مرمى", color: "#f59e0b" },
  { value: "دفاع", label: "دفاع", color: "#10b981" },
  { value: "وسط", label: "وسط", color: "#3b82f6" },
  { value: "هجوم", label: "هجوم", color: "#ef4444" },
];

export default function PlayersGlobalPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [form] = Form.useForm();
  const [messageApi, contextHolder] = message.useMessage();

  // جلب البيانات عند التحميل
  useEffect(() => {
    fetchPlayers(true);
  }, []);

  const fetchPlayers = async (showLoading = false) => {
    if (showLoading) setLoading(true);
    const res = await getPlayersAction();
    if (res.success) {
      // تحويل أسماء الحقول لتتوافق مع الـ UI
      const formatted = res.data.map(p => ({
        ...p,
        position: p.role, // role في الداتابيز هو position في الـ UI
        team: p.teamName  // teamName في الداتابيز هو team في الـ UI
      }));
      setData(formatted);
    } else {
      messageApi.error(res.error);
    }
    if (showLoading) setLoading(false);
  };

  const handleAdd = () => {
    setEditingItem(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  const handleEdit = (record) => {
    setEditingItem(record);
    form.setFieldsValue(record);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    const res = await deletePlayerAction(id);
    if (res.success) {
      setData(data.filter(item => item.id !== id));
      messageApi.success("تم حذف اللاعب من السجل العام بنجاح");
    } else {
      messageApi.error(res.error);
    }
  };

  const onFinish = async (values) => {
    setIsSaving(true);
    let res;
    if (editingItem) {
      res = await updatePlayerAction(editingItem.id, values);
    } else {
      res = await createPlayerAction(values);
    }

    if (res.success) {
      messageApi.success(editingItem ? "تم تحديث البيانات" : "تمت الإضافة بنجاح ✓");
      setIsModalOpen(false);
      fetchPlayers(); // إعادة جلب البيانات للتأكد من التزامن
    } else {
      messageApi.error(res.error);
    }
    setIsSaving(false);
  };

  const filteredData = data.filter(item => 
    item.name.toLowerCase().includes(searchText.toLowerCase()) || 
    item.phone.includes(searchText)
  );

  const columns = [
    {
      title: "اللاعب",
      dataIndex: "name",
      key: "name",
      render: (text) => (
        <Space>
          <Avatar icon={<UserOutlined />} style={{ background: "#eef2ff", color: "#4f7df3" }} />
          <Text strong style={{ color: "#1e293b" }}>{text}</Text>
        </Space>
      ),
    },
    {
      title: "رقم الهاتف",
      dataIndex: "phone",
      key: "phone",
      render: (phone) => (
        <span style={{ color: "#4f7df3", fontWeight: 600 }}>
          <PhoneOutlined style={{ marginLeft: 6, fontSize: 12 }} />
          {phone}
        </span>
      ),
    },
    {
      title: "المركز",
      dataIndex: "position",
      key: "position",
      render: (pos) => {
        const found = POSITIONS.find(p => p.value === pos);
        return <Tag color={found?.color || "default"} style={{ borderRadius: 20 }}>{pos || "غير محدد"}</Tag>;
      },
    },
    {
      title: "الفريق",
      dataIndex: "team",
      key: "team",
      render: (team) => (
        <Space>
          <TeamOutlined style={{ color: "#94a3b8" }} />
          <Text type="secondary">{team || "بدون فريق"}</Text>
        </Space>
      ),
    },
    {
      title: "ملاحظة",
      dataIndex: "note",
      key: "note",
      ellipsis: true,
      render: (text) => <Text type="secondary" style={{ fontSize: 13 }}>{text || "—"}</Text>,
    },
    {
      title: "الإجراءات",
      key: "actions",
      width: 120,
      render: (_, record) => (
        <Space>
          <Button type="text" icon={<EditOutlined />} onClick={() => handleEdit(record)} style={{ color: "#4f7df3" }} />
          <Popconfirm title="هل تريد حذف هذا اللاعب نهائياً؟" onConfirm={() => handleDelete(record.id)} okText="حذف" cancelText="إلغاء">
            <Button type="text" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto" }}>
      {contextHolder}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, flexWrap: "wrap", gap: 16 }}>
        <div>
          <Title level={3} style={{ margin: 0, color: "#1e293b" }}>سجل اللاعبين</Title>
          <Text style={{ color: "#94a3b8" }}>القائمة العامة لجميع اللاعبين المسجلين في النظام</Text>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleAdd}
          style={{
            height: 40,
            borderRadius: 10,
            background: "linear-gradient(135deg, #4f7df3, #7c5cbf)",
            border: "none",
            fontWeight: 600,
            boxShadow: "0 4px 12px rgba(79,125,243,0.3)",
            width: "100%",
            maxWidth: 180,
          }}
        >
          تسجيل لاعب جديد
        </Button>
      </div>

      <Row gutter={[12, 12]} style={{ marginBottom: 24 }}>
        <Col xs={12} sm={12} md={8}>
          <Card bordered={false} style={{ borderRadius: 16, boxShadow: "0 4px 12px rgba(0,0,0,0.03)", height: "100%" }}>
            {loading ? (
              <Skeleton active paragraph={{ rows: 1 }} title={{ width: '40%' }} />
            ) : (
              <Statistic
                title={<Text type="secondary">إجمالي اللاعبين</Text>}
                value={data.length}
                valueStyle={{ color: "#4f7df3", fontWeight: 800, fontSize: "clamp(18px, 4vw, 24px)" }}
                prefix={<UsergroupAddOutlined style={{ marginLeft: 8 }} />}
              />
            )}
          </Card>
        </Col>
        <Col xs={12} sm={12} md={16}>
          <Card bordered={false} style={{ borderRadius: 16, boxShadow: "0 4px 12px rgba(0,0,0,0.03)", display: "flex", alignItems: "center", height: "100%", padding: "4px 0" }}>
            <Input
              placeholder="البحث بالاسم أو الرقم..."
              prefix={<SearchOutlined style={{ color: "#94a3b8" }} />}
              onChange={e => setSearchText(e.target.value)}
              style={{ borderRadius: 10, height: 40, width: "100%", border: "1px solid #f1f5f9", background: "#f8fafc" }}
            />
          </Card>
        </Col>
      </Row>

      <Card bordered={false} style={{ borderRadius: 16, boxShadow: "0 4px 20px rgba(0,0,0,0.04)" }}>
        <Table
          columns={columns}
          dataSource={filteredData}
          rowKey="id"
          loading={loading}
          scroll={{ x: 'max-content' }}
          pagination={{ pageSize: 10 }}
          locale={{ emptyText: "لا يوجد لاعبون مسجلون" }}
        />
      </Card>

      <Modal
        title={editingItem ? "تعديل بيانات اللاعب" : "تسجيل لاعب جديد في النظام"}
        open={isModalOpen}
        confirmLoading={isSaving}
        onOk={() => form.submit()}
        onCancel={() => setIsModalOpen(false)}
        okText="حفظ البيانات"
        cancelText="إلغاء"
        centered
        width={450}
        okButtonProps={{ style: { borderRadius: 8, height: 38, background: "linear-gradient(135deg, #4f7df3, #7c5cbf)", border: "none" } }}
        cancelButtonProps={{ style: { borderRadius: 8, height: 38 } }}
      >
        <Form form={form} layout="vertical" onFinish={onFinish} style={{ marginTop: 20 }} requiredMark={false}>
          <Form.Item name="name" label={<Text strong>اسم اللاعب</Text>} rules={[{ required: true, message: "يرجى إدخال اسم اللاعب" }]}>
            <Input prefix={<UserOutlined style={{ color: "#94a3b8" }} />} placeholder="مثال: أحمد علي" style={{ borderRadius: 8 }} />
          </Form.Item>
          
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="phone" label={<Text strong>رقم الهاتف</Text>} rules={[{ required: true, message: "يرجى إدخال الرقم" }]}>
                <Input prefix={<PhoneOutlined style={{ color: "#94a3b8" }} />} placeholder="07XXXXXXXXX" style={{ borderRadius: 8 }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="position" label={<Text strong>المركز</Text>}>
                <Select placeholder="اختر المركز" style={{ width: "100%", borderRadius: 8 }} options={POSITIONS} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="team" label={<Text strong>الفريق (اختياري)</Text>}>
            <Input prefix={<TeamOutlined style={{ color: "#94a3b8" }} />} placeholder="اسم الفريق المنتمي إليه" style={{ borderRadius: 8 }} />
          </Form.Item>

          <Form.Item name="note" label={<Text strong>ملاحظات</Text>}>
            <Input.TextArea prefix={<PushpinOutlined style={{ color: "#94a3b8" }} />} placeholder="أي تفاصيل إضافية..." rows={3} style={{ borderRadius: 8 }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
