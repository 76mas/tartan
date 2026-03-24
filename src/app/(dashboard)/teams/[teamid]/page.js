"use client";
import { useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Typography, Button, Table, Modal, Form, Input,
  InputNumber, Select, Space, Tag, Popconfirm, message,
  Card, Avatar, Row, Col, Divider
} from "antd";
import {
  PlusOutlined, EditOutlined, DeleteOutlined,
  UserOutlined, ArrowRightOutlined, TeamOutlined,
  NumberOutlined, InfoCircleOutlined, PushpinOutlined,
  PhoneOutlined
} from "@ant-design/icons";
import {
  getTeamFullDetailsAction,
  addPlayerToTeamAction,
  updatePlayerInTeamAction,
  deletePlayerFromTeamAction,
  getGlobalPlayersAction,
  assignPlayerToTeamAction
} from "./action";
import { useEffect } from "react";

const { Title, Text } = Typography;
const { Option } = Select;

const POSITIONS = [
  { value: "حارس مرمى", label: "حارس مرمى", color: "#f59e0b" },
  { value: "دفاع", label: "دفاع", color: "#10b981" },
  { value: "وسط", label: "وسط", color: "#3b82f6" },
  { value: "هجوم", label: "هجوم", color: "#ef4444" },
];

export default function TeamDetailsPage() {
  const { teamid } = useParams();
  const router = useRouter();
  const [messageApi, contextHolder] = message.useMessage();

  const [teamInfo, setTeamInfo] = useState({ name: "جاري التحميل...", id: teamid });
  const [players, setPlayers] = useState([]);
  const [globalPlayers, setGlobalPlayers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState(null);
  const [playerSource, setPlayerSource] = useState("existing"); 
  const [form] = Form.useForm();

  // جلب البيانات عند التحميل
  useEffect(() => {
    fetchTeamDetails();
    fetchGlobalPlayers();
  }, [teamid]);

  const fetchTeamDetails = async () => {
    setLoading(true);
    const res = await getTeamFullDetailsAction(teamid);
    if (res.success) {
      setTeamInfo(res.team);
      setPlayers(res.players);
    } else {
      messageApi.error(res.error);
    }
    setLoading(false);
  };

  const fetchGlobalPlayers = async () => {
    const res = await getGlobalPlayersAction();
    if (res.success) {
      setGlobalPlayers(res.data);
    }
  };

  const handleAdd = () => {
    setEditingPlayer(null);
    setPlayerSource("existing");
    form.resetFields();
    setIsModalOpen(true);
  };

  const handleEdit = (player) => {
    setEditingPlayer(player);
    setPlayerSource("new"); 
    form.setFieldsValue(player);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    const res = await deletePlayerFromTeamAction(id);
    if (res.success) {
      setPlayers(players.filter(p => p.id !== id));
      messageApi.success("تم حذف اللاعب من التشكيلة بنجاح");
    } else {
      messageApi.error(res.error);
    }
  };

  const onFinish = async (values) => {
    setLoading(true);
    let res;

    if (editingPlayer) {
      res = await updatePlayerInTeamAction(editingPlayer.id, values);
    } else if (playerSource === "existing") {
      res = await assignPlayerToTeamAction(values.selectedPlayerId, teamInfo.name, teamid);
    } else {
      res = await addPlayerToTeamAction(teamInfo.name, values);
    }

    if (res.success) {
      messageApi.success(editingPlayer ? "تم تحديث البيانات" : "تمت إضافة اللاعب للتشكيلة ✓");
      setIsModalOpen(false);
      fetchTeamDetails();
      fetchGlobalPlayers();
    } else {
      messageApi.error(res.error);
    }
    setLoading(false);
  };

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
      title: "ملاحظة",
      dataIndex: "note",
      key: "note",
      ellipsis: true,
      render: (text) => <Text type="secondary" style={{ fontSize: 13 }}>{text || "—"}</Text>,
    },
    {
      title: "إجراءات",
      key: "actions",
      width: 120,
      render: (_, player) => (
        <Space>
          <Button type="text" icon={<EditOutlined />} onClick={() => handleEdit(player)} style={{ color: "#4f7df3" }} />
          <Popconfirm title="هل تريد حذف هذا اللاعب من الفريق؟" onConfirm={() => handleDelete(player.id)} okText="حذف" cancelText="إلغاء">
            <Button type="text" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ maxWidth: 1000, margin: "0 auto" }}>
      {contextHolder}

      {/* هيدر الفريق */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24, flexWrap: "wrap", gap: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Button type="text" icon={<ArrowRightOutlined />} onClick={() => router.push("/teams")} style={{ borderRadius: 8 }} />
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Title level={3} style={{ margin: 0, color: "#1e293b" }}>{teamInfo.name}</Title>
              <Tag color="blue" style={{ borderRadius: 20 }}>#{teamid}</Tag>
            </div>
            <Text style={{ color: "#94a3b8" }}>إدارة تشكيلة الفريق ومعلومات اللاعبين</Text>
          </div>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleAdd}
          style={{
            height: 40,
            borderRadius: 10,
            background: "linear-gradient(135deg,#4f7df3,#7c5cbf)",
            border: "none",
            fontWeight: 600,
            boxShadow: "0 4px 12px rgba(79,125,243,.3)"
          }}
        >
          إضافة لاعب
        </Button>
      </div>

      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={24} md={8}>
          <Card bordered={false} style={{ borderRadius: 16, boxShadow: "0 4px 12px rgba(0,0,0,0.03)", height: "100%" }}>
            <div style={{ textAlign: "center", padding: "10px 0" }}>
              <Avatar size={70} style={{ background: "linear-gradient(135deg,#4f7df3,#7c5cbf)", marginBottom: 16 }}>
                <TeamOutlined style={{ fontSize: 32 }} />
              </Avatar>
              <Title level={4} style={{ margin: 0 }}>{players.length}</Title>
              <Text type="secondary">لاعب مسجل في الفريق</Text>
              <Divider style={{ margin: "16px 0" }} />
              <div style={{ display: "flex", justifyContent: "space-around" }}>
                <div>
                  <Text strong style={{ display: "block", color: "#ef4444" }}>{players.filter(p => p.position === "هجوم").length}</Text>
                  <Text style={{ fontSize: 11 }}>هجوم</Text>
                </div>
                <div>
                  <Text strong style={{ display: "block", color: "#3b82f6" }}>{players.filter(p => p.position === "دفاع" || p.position === "وسط").length}</Text>
                  <Text style={{ fontSize: 11 }}>وسط/دفاع</Text>
                </div>
                <div>
                  <Text strong style={{ display: "block", color: "#f59e0b" }}>{players.filter(p => p.position === "حارس مرمى").length}</Text>
                  <Text style={{ fontSize: 11 }}>حراس</Text>
                </div>
              </div>
            </div>
          </Card>
        </Col>
        <Col span={24} md={16}>
           <Card bordered={false} style={{ borderRadius: 16, boxShadow: "0 4px 20px rgba(0,0,0,0.04)" }}>
            <Table
              columns={columns}
              dataSource={players}
              rowKey="id"
              pagination={false}
              scroll={{ x: 'max-content' }}
              locale={{ emptyText: "لا يوجد لاعبين في التشكيلة بعد" }}
            />
          </Card>
        </Col>
      </Row>

      {/* مودال اللاعب */}
      <Modal
        title={editingPlayer ? "تعديل معلومات اللاعب" : "إضافة لاعب للتشكيلة"}
        open={isModalOpen}
        onOk={() => form.submit()}
        onCancel={() => setIsModalOpen(false)}
        okText={editingPlayer ? "حفظ التعديلات" : "تأكيد الإضافة"}
        cancelText="إلغاء"
        centered
        width={420}
        okButtonProps={{ 
          loading: loading,
          style: { borderRadius: 8, height: 38, background: "linear-gradient(135deg,#4f7df3,#7c5cbf)", border: "none" } 
        }}
        cancelButtonProps={{ style: { borderRadius: 8, height: 38 } }}
      >
        <Form form={form} layout="vertical" onFinish={onFinish} style={{ marginTop: 20 }} requiredMark={false}>
          {!editingPlayer && (
            <Form.Item label={<Text strong>مصدر اللاعب</Text>}>
              <Select value={playerSource} onChange={setPlayerSource} style={{ width: "100%", borderRadius: 8 }}>
                <Option value="existing">اختيار من سجل اللاعبين العام</Option>
                <Option value="new">تسجيل لاعب جديد كلياً</Option>
              </Select>
            </Form.Item>
          )}

          {playerSource === "existing" && !editingPlayer ? (
            <Form.Item 
              name="selectedPlayerId" 
              label={<Text strong>اختر اللاعب</Text>}
              rules={[{ required: true, message: "يرجى اختيار لاعب" }]}
            >
              <Select 
                showSearch
                placeholder="ابحث عن لاعب بالاسم..."
                style={{ width: "100%", borderRadius: 8 }}
                filterOption={(input, option) => (option?.children ?? "").toLowerCase().includes(input.toLowerCase())}
              >
                {globalPlayers.map(p => (
                  <Option key={p.id} value={p.id}>{p.name} ({p.phone})</Option>
                ))}
              </Select>
            </Form.Item>
          ) : (
            <>
              <Form.Item name="name" label={<Text strong>اسم اللاعب</Text>} rules={[{ required: true, message: "أدخل اسم اللاعب" }]}>
                <Input prefix={<UserOutlined style={{ color: "#94a3b8" }} />} placeholder="مثال: يونس محمود" style={{ borderRadius: 8 }} />
              </Form.Item>
              
              <Row gutter={12}>
                <Col span={12}>
                  <Form.Item name="phone" label={<Text strong>رقم الهاتف</Text>} rules={[{ required: true, message: "أدخل رقم الهاتف" }]}>
                    <Input prefix={<PhoneOutlined style={{ color: "#94a3b8" }} />} placeholder="07XXXXXXXXX" style={{ borderRadius: 8 }} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="position" label={<Text strong>المركز</Text>}>
                    <Select placeholder="اختر المركز" style={{ width: "100%", borderRadius: 8 }} options={POSITIONS} />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item name="note" label={<Text strong>ملاحظة</Text>}>
                <Input.TextArea placeholder="مثال: احتياط / كابتن فريق..." rows={3} style={{ borderRadius: 8 }} />
              </Form.Item>
            </>
          )}
        </Form>
      </Modal>
    </div>
  );
}
