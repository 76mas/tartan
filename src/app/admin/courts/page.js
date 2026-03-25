"use client";
import { useState, useEffect } from "react";
import {
  Typography,
  Row,
  Col,
  Card,
  Table,
  Button,
  Modal,
  Form,
  Input,
  message,
  Tag,
  Popconfirm,
  Avatar,
  Divider,
  Switch,
  Grid,
} from "antd";
import {
  PlusOutlined,
  SearchOutlined,
  DeleteOutlined,
  ShopOutlined,
  MailOutlined,
  PhoneOutlined,
  EnvironmentOutlined,
  DollarOutlined,
  EditOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import {
  getOwnersAction,
  createOwnerAction,
  deleteOwnerAction,
  updateOwnerAction,
  toggleOwnerStatusAction,
} from "../action";

const { Title, Text } = Typography;
const { useBreakpoint } = Grid;

export default function ManageCourtsPage() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editingOwner, setEditingOwner] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [form] = Form.useForm();
  const [editForm] = Form.useForm();
  const [messageApi, contextHolder] = message.useMessage();

  const screens = useBreakpoint();
  const isMobile = screens.xs;

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const res = await getOwnersAction();
    if (res.success) setList(res.data);
    setLoading(false);
  };

  const handleCreate = async (values) => {
    setLoading(true);
    const res = await createOwnerAction(values);
    if (res.success) {
      messageApi.success("تم إنشاء حساب جديد بنجاح");
      setOpen(false);
      form.resetFields();
      fetchData();
    } else {
      messageApi.error(res.error);
    }
    setLoading(false);
  };

  const handleDelete = async (id) => {
    const res = await deleteOwnerAction(id);
    if (res.success) {
      messageApi.success("تم حذف الحساب بنجاح");
      fetchData();
    } else {
      messageApi.error(res.error);
    }
  };

  const handleEdit = (record) => {
    setEditingOwner(record);
    editForm.setFieldsValue({
      ...record,
      password: "", // نتركها فارغة لحين الرغبة في التغيير
    });
    setEditOpen(true);
  };

  const handleUpdate = async (values) => {
    setLoading(true);
    const res = await updateOwnerAction(editingOwner.id, values);
    if (res.success) {
      messageApi.success("تم تحديث البيانات بنجاح");
      setEditOpen(false);
      fetchData();
    } else {
      messageApi.error(res.error);
    }
    setLoading(false);
  };

  const handleToggleStatus = async (id, currentStatus) => {
    const res = await toggleOwnerStatusAction(id, currentStatus);
    if (res.success) {
      messageApi.success("تم تغيير حالة الحساب");
      fetchData();
    } else {
      messageApi.error(res.error);
    }
  };

  const filteredList = list.filter(
    (item) =>
      item.courtName?.toLowerCase().includes(searchText.toLowerCase()) ||
      item.name?.toLowerCase().includes(searchText.toLowerCase()) ||
      item.email?.toLowerCase().includes(searchText.toLowerCase()),
  );

  const columns = [
    {
      title: "اسم الملعب والموقع",
      key: "court",
      render: (_, record) => (
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              width: isMobile ? 36 : 44,
              height: isMobile ? 36 : 44,
              borderRadius: 12,
              background: "#f8fafc",
              border: "1px solid #e2e8f0",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#6366f1",
              fontSize: isMobile ? 16 : 18,
            }}
          >
            <ShopOutlined />
          </div>
          <div>
            <Text strong style={{ fontSize: isMobile ? 13 : 14, display: "block" }}>
              {record.courtName || "—"}
            </Text>
            <Text style={{ fontSize: 11, color: "#94a3b8" }}>
              <EnvironmentOutlined style={{ marginLeft: 4 }} />
              {record.location || "غير محدد"}
            </Text>
          </div>
        </div>
      ),
    },
    {
      title: "اسم المالك",
      key: "owner",
      render: (_, record) => (
        <div>
          <Text
            style={{
              fontSize: 13,
              display: "block",
              color: "#1e293b",
              fontWeight: 600,
            }}
          >
            {record.name || record.email}
          </Text>
          <Text style={{ fontSize: 11, color: "#64748b" }}>
            <PhoneOutlined style={{ marginLeft: 4 }} />
            {record.phone || "—"}
          </Text>
        </div>
      ),
    },
    {
      title: "البريد الإلكتروني",
      dataIndex: "email",
      key: "email",
      responsive: ["md"],
      render: (email) => (
        <Text style={{ fontSize: 12, color: "#6366f1" }}>{email}</Text>
      ),
    },
    {
      title: "السعر/ساعة",
      dataIndex: "hourlyRate",
      key: "price",
      responsive: ["sm"],
      render: (rate) => (
        <Tag
          style={{
            borderRadius: 20,
            border: "none",
            background: "#f1f5f9",
            color: "#1e293b",
            fontWeight: 700,
          }}
        >
          {rate?.toLocaleString()} د.ع
        </Tag>
      ),
    },
    {
      title: "إجمالي الحجوزات",
      key: "bookings",
      render: (_, record) => (
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <TeamOutlined style={{ color: "#10b981" }} />
          <Text strong>{(record._count?.bookings || 0) + (record._count?.bookingLinks || 0)}</Text>
        </div>
      ),
    },
    {
      title: "الحالة",
      key: "isActive",
      render: (_, record) => (
        <Tag
          color={record.isActive ? "success" : "default"}
          style={{ borderRadius: 20, border: "none" }}
        >
          {record.isActive ? "مفعل" : "غير مفعل"}
        </Tag>
      ),
    },
    {
      title: "الإجراءات",
      key: "actions",
      align: isMobile ? "right" : "center",
      render: (_, record) => (
        <div
          style={{
            display: "flex",
            gap: 8,
            alignItems: "center",
            justifyContent: isMobile ? "flex-end" : "center",
          }}
        >
          {!isMobile && (
            <Switch
              checked={record.isActive}
              onChange={() => handleToggleStatus(record.id, record.isActive)}
              loading={loading}
              style={{
                background: record.isActive ? "#10b981" : "#94a3b8",
                boxShadow: record.isActive
                  ? "0 0 8px rgba(16, 185, 129, 0.3)"
                  : "none",
              }}
              checkedChildren="Active"
              unCheckedChildren="Inactive"
              size="small"
            />
          )}
          <Button
            icon={<EditOutlined />}
            size="small"
            style={{ borderRadius: 6, color: "#64748b" }}
            onClick={() => handleEdit(record)}
          />
          <Popconfirm
            title="حذف المالك؟"
            description="سيتم حذف كافة البيانات المرتبطة بهذا الحساب."
            okText="حذف"
            cancelText="إلغاء"
            okButtonProps={{ danger: true }}
            onConfirm={() => handleDelete(record.id)}
          >
            <Button
              icon={<DeleteOutlined />}
              danger
              size="small"
              style={{ borderRadius: 6 }}
            />
          </Popconfirm>
        </div>
      ),
    },
  ];

  return (
    <div>
      {contextHolder}

      <div
        style={{
          display: "flex",
          flexDirection: isMobile ? "column" : "row",
          alignItems: isMobile ? "stretch" : "center",
          justifyContent: "space-between",
          marginBottom: 24,
          gap: 16,
        }}
      >
        <div>
          <Title level={isMobile ? 5 : 4} style={{ margin: 0 }}>
            إدارة الملاعب والمشتركين
          </Title>
          <Text style={{ color: "#94a3b8", fontSize: isMobile ? 12 : 14 }}>
            التحكم في كافة ملاعب تارتان وطلبات الانضمام
          </Text>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setOpen(true)}
          style={{
            borderRadius: 10,
            background: "linear-gradient(135deg, #6366f1, #a855f7)",
            border: "none",
            height: 42,
            paddingInline: 20,
            fontWeight: 700,
            boxShadow: "0 4px 12px rgba(99,102,241,0.3)",
          }}
        >
          إضافة ملعب جديد
        </Button>
      </div>

      <Card
        bordered={false}
        style={{ borderRadius: 16, boxShadow: "0 2px 8px rgba(0,0,0,0.03)" }}
        styles={{ body: { padding: isMobile ? "12px 8px" : 24 } }}
      >
        <div style={{ marginBottom: 20 }}>
          <Input
            prefix={<SearchOutlined style={{ color: "#94a3b8" }} />}
            placeholder="ابحث عن اسم الملعب، المالك، البريد..."
            onChange={(e) => setSearchText(e.target.value)}
            style={{ borderRadius: 10, height: 42, width: isMobile ? "100%" : 300 }}
          />
        </div>

        <Table
          columns={columns}
          dataSource={filteredList}
          loading={loading}
          rowKey="id"
          scroll={{ x: true }}
          pagination={{ 
            pageSize: 10, 
            size: isMobile ? "small" : "default",
            style: { marginTop: 20 } 
          }}
          style={{ direction: "rtl" }}
        />
      </Card>

      <Modal
        title={null}
        open={open}
        onCancel={() => setOpen(false)}
        footer={null}
        centered
        width={500}
        destroyOnClose
        styles={{ body: { padding: 32 } }}
      >
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 14,
              background: "#f5f6ff",
              color: "#6366f1",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 24,
              marginBottom: 16,
            }}
          >
            <PlusOutlined />
          </div>
          <Title level={4} style={{ margin: 0 }}>
            بيانات الملعب الجديد
          </Title>
          <Text style={{ color: "#64748b" }}>
            أدخل بيانات الحساب الجديد ليتمكن المالك من الدخول
          </Text>
        </div>

        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreate}
          requiredMark={false}
        >
          <Form.Item
            name="email"
            label={<Text strong>البريد الإلكتروني</Text>}
            rules={[
              { required: true, type: "email", message: "أدخل بريداً صحيحاً" },
            ]}
          >
            <Input
              placeholder="name@tartan.com"
              style={{ borderRadius: 8, height: 40 }}
            />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="name"
                label={<Text strong>اسم المالك الكامل</Text>}
                rules={[{ required: true }]}
              >
                <Input
                  placeholder="أحمد علي"
                  style={{ borderRadius: 8, height: 40 }}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="phone" label={<Text strong>رقم الهاتف</Text>}>
                <Input
                  placeholder="07XXXXXXXXX"
                  style={{ borderRadius: 8, height: 40 }}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="courtName"
            label={<Text strong>اسم الملعب</Text>}
            rules={[{ required: true }]}
          >
            <Input
              prefix={<ShopOutlined style={{ color: "#94a3b8" }} />}
              placeholder="ملعب تارتان الدولي"
              style={{ borderRadius: 8, height: 40 }}
            />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="location" label={<Text strong>الموقع</Text>}>
                <Input
                  prefix={<EnvironmentOutlined style={{ color: "#94a3b8" }} />}
                  placeholder="بغداد - المنصور"
                  style={{ borderRadius: 8, height: 40 }}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="hourlyRate"
                label={<Text strong>السعر لكل ساعة</Text>}
                initialValue={25000}
              >
                <Input
                  prefix={<DollarOutlined style={{ color: "#94a3b8" }} />}
                  type="number"
                  style={{ borderRadius: 8, height: 40 }}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="password"
            label={<Text strong>كلمة المرور المؤقتة</Text>}
            rules={[{ required: true, message: "أدخل كلمة مرور أولية" }]}
          >
            <Input.Password
              placeholder="******"
              style={{ borderRadius: 8, height: 40 }}
            />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            block
            loading={loading}
            style={{
              height: 44,
              borderRadius: 10,
              marginTop: 10,
              fontWeight: 700,
              background: "linear-gradient(135deg, #6366f1, #a855f7)",
              border: "none",
              fontSize: 16,
            }}
          >
            ✓ تأكيد إنشاء الحساب
          </Button>
        </Form>
      </Modal>

      {/* موديل تعديل البيانات */}
      <Modal
        title={null}
        open={editOpen}
        onCancel={() => setEditOpen(false)}
        footer={null}
        centered
        width={500}
        destroyOnClose
        styles={{ body: { padding: 32 } }}
      >
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 14,
              background: "#fdf8ef",
              color: "#f59e0b",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 24,
              marginBottom: 16,
            }}
          >
            <EditOutlined />
          </div>
          <Title level={4} style={{ margin: 0 }}>
            تعديل بيانات الملعب
          </Title>
          <Text style={{ color: "#64748b" }}>
            تعديل البيانات الأساسية أو تحديث كلمة المرور
          </Text>
        </div>

        <Form
          editForm={editForm}
          form={editForm}
          layout="vertical"
          onFinish={handleUpdate}
          requiredMark={false}
        >
          <Form.Item
            name="email"
            label={<Text strong>البريد الإلكتروني</Text>}
            rules={[
              { required: true, type: "email", message: "أدخل بريداً صحيحاً" },
            ]}
          >
            <Input
              placeholder="name@tartan.com"
              style={{ borderRadius: 8, height: 40 }}
            />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="name"
                label={<Text strong>اسم المالك الكامل</Text>}
                rules={[{ required: true }]}
              >
                <Input
                  placeholder="أحمد علي"
                  style={{ borderRadius: 8, height: 40 }}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="phone" label={<Text strong>رقم الهاتف</Text>}>
                <Input
                  placeholder="07XXXXXXXXX"
                  style={{ borderRadius: 8, height: 40 }}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="courtName"
            label={<Text strong>اسم الملعب</Text>}
            rules={[{ required: true }]}
          >
            <Input
              prefix={<ShopOutlined style={{ color: "#94a3b8" }} />}
              placeholder="ملعب تارتان الدولي"
              style={{ borderRadius: 8, height: 40 }}
            />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="location" label={<Text strong>الموقع</Text>}>
                <Input
                  prefix={<EnvironmentOutlined style={{ color: "#94a3b8" }} />}
                  placeholder="بغداد - المنصور"
                  style={{ borderRadius: 8, height: 40 }}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="hourlyRate"
                label={<Text strong>السعر لكل ساعة</Text>}
                initialValue={25000}
              >
                <Input
                  prefix={<DollarOutlined style={{ color: "#94a3b8" }} />}
                  type="number"
                  style={{ borderRadius: 8, height: 40 }}
                />
              </Form.Item>
            </Col>
          </Row>

          <Divider style={{ margin: "20px 0" }} />

          <Form.Item
            name="password"
            label={<Text strong>كلمة مرور جديدة (اختياري)</Text>}
          >
            <Input.Password
              placeholder="اتركه فارغاً إذا لا تريد التغيير"
              style={{ borderRadius: 8, height: 40 }}
            />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            block
            loading={loading}
            style={{
              height: 44,
              borderRadius: 10,
              marginTop: 10,
              fontWeight: 700,
              background: "#f59e0b",
              border: "none",
              fontSize: 16,
            }}
          >
            تحديث البيانات
          </Button>
        </Form>
      </Modal>
    </div>
  );
}
