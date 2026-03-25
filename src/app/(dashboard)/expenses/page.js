"use client";
import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Typography,
  Button,
  Table,
  Modal,
  Form,
  Input,
  InputNumber,
  DatePicker,
  Space,
  Tag,
  Popconfirm,
  message,
  Card,
  Statistic,
  Row,
  Col,
  Skeleton,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ArrowDownOutlined,
  WalletOutlined,
  CalendarOutlined,
  InfoCircleOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import {
  getExpensesAction,
  createExpenseAction,
  updateExpenseAction,
  deleteExpenseAction,
} from "./action";

const { Title, Text } = Typography;

export default function ExpensesPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form] = Form.useForm();
  const [messageApi, contextHolder] = message.useMessage();

  // جلب البيانات عند التحميل
  useEffect(() => {
    fetchExpenses(true);
  }, []);

  const searchParams = useSearchParams();
  const router = useRouter();

  const fetchExpenses = async (showLoading = false) => {
    if (showLoading) setLoading(true);
    const res = await getExpensesAction();
    if (res.success) {
      setData(res.data);
    } else {
      messageApi.error(res.error);
    }
    if (showLoading) setLoading(false);
  };

  useEffect(() => {
    if (searchParams.get("add") === "true") {
      handleAdd();
      router.replace("/expenses");
    }
  }, [searchParams]);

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

  const handleDelete = async (id) => {
    const res = await deleteExpenseAction(id);
    if (res.success) {
      setData(data.filter((item) => item.id !== id));
      messageApi.success("تم الحذف بنجاح");
    } else {
      messageApi.error(res.error);
    }
  };

  const onFinish = async (values) => {
    setIsSaving(true);
    let res;
    if (editingItem) {
      res = await updateExpenseAction(editingItem.id, values);
    } else {
      res = await createExpenseAction(values);
    }

    if (res.success) {
      messageApi.success(
        editingItem ? "تم التعديل بنجاح" : "تمت الإضافة بنجاح ✓",
      );
      setIsModalOpen(false);
      fetchExpenses();
    } else {
      messageApi.error(res.error);
    }
    setIsSaving(false);
  };

  const columns = [
    {
      title: "العنوان",
      dataIndex: "title",
      key: "title",
      render: (text) => (
        <Text strong style={{ color: "#1e293b" }}>
          {text}
        </Text>
      ),
    },
    {
      title: "المبلغ (د.ع)",
      dataIndex: "amount",
      key: "amount",
      render: (amount) => (
        <Tag
          color="red"
          style={{
            borderRadius: 6,
            fontWeight: 700,
            fontSize: 13,
            padding: "2px 10px",
          }}
        >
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
      ellipsis: true,
      render: (text) => <Text type="secondary">{text || "—"}</Text>,
    },
    {
      title: "الإجراءات",
      key: "actions",
      width: 120,
      render: (_, record) => (
        <Space>
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
            style={{ color: "#4f7df3" }}
          />
          <Popconfirm
            title="هل أنت متأكد من الحذف؟"
            onConfirm={() => handleDelete(record.id)}
            okText="نعم"
            cancelText="لا"
          >
            <Button type="text" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const totalExpenses = data.reduce((sum, item) => sum + item.amount, 0);

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto" }}>
      {contextHolder}

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 24,
          flexWrap: "wrap",
          gap: 16,
        }}
      >
        <div>
          <Title level={3} style={{ margin: 0, color: "#1e293b" }}>
            المصروفات
          </Title>
          <Text style={{ color: "#94a3b8" }}>
            سجل المصاريف اليومية والتشغيلية للملعب
          </Text>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleAdd}
          style={{
            height: 40,
            borderRadius: 10,
            background: "linear-gradient(135deg, #ef4444, #f59e0b)",
            border: "none",
            fontWeight: 600,
            boxShadow: "0 4px 12px rgba(239, 68, 68, 0.2)",
            width: "100%",
            maxWidth: 160,
          }}
        >
          إضافة مصروف
        </Button>
      </div>

      <Row gutter={[12, 12]} style={{ marginBottom: 24 }}>
        <Col xs={12} sm={12} md={8}>
          <Card
            bordered={false}
            style={{
              borderRadius: 16,
              boxShadow: "0 4px 12px rgba(0,0,0,0.03)",
              height: "100%",
            }}
          >
            {loading ? (
              <Skeleton
                active
                paragraph={{ rows: 1 }}
                title={{ width: "40%" }}
              />
            ) : (
              <Statistic
                title={<Text type="secondary">إجمالي المصروفات</Text>}
                value={totalExpenses}
                precision={0}
                suffix="د.ع"
                valueStyle={{
                  color: "#ef4444",
                  fontWeight: 800,
                  fontSize: "clamp(16px, 4vw, 24px)",
                }}
                prefix={<WalletOutlined style={{ marginLeft: 8 }} />}
              />
            )}
          </Card>
        </Col>
        <Col xs={12} sm={12} md={8}>
          <Card
            bordered={false}
            style={{
              borderRadius: 16,
              boxShadow: "0 4px 12px rgba(0,0,0,0.03)",
              height: "100%",
            }}
          >
            {loading ? (
              <Skeleton
                active
                paragraph={{ rows: 1 }}
                title={{ width: "40%" }}
              />
            ) : (
              <Statistic
                title={<Text type="secondary">عدد العمليات</Text>}
                value={data.length}
                suffix="عملية"
                valueStyle={{
                  color: "#1e293b",
                  fontWeight: 800,
                  fontSize: "clamp(16px, 4vw, 24px)",
                }}
                prefix={<ArrowDownOutlined style={{ marginLeft: 8 }} />}
              />
            )}
          </Card>
        </Col>
      </Row>

      <Card
        bordered={false}
        style={{ borderRadius: 16, boxShadow: "0 4px 20px rgba(0,0,0,0.04)" }}
      >
        <Table
          columns={columns}
          dataSource={data}
          rowKey="id"
          loading={loading}
          scroll={{ x: 'max-content' }}
          pagination={{ pageSize: 8 }}
          locale={{ emptyText: "لا توجد سجلات مصروفات" }}
        />
      </Card>

      <Modal
        title={editingItem ? "تعديل مصروف" : "إضافة مصروف جديد"}
        open={isModalOpen}
        onOk={() => form.submit()}
        onCancel={() => setIsModalOpen(false)}
        confirmLoading={isSaving}
        okText="حفظ"
        cancelText="إلغاء"
        centered
        width={450}
        okButtonProps={{
          style: {
            borderRadius: 8,
            height: 38,
            background: "#ef4444",
            border: "none",
          },
        }}
        cancelButtonProps={{ style: { borderRadius: 8, height: 38 } }}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          style={{ marginTop: 20 }}
        >
          <Form.Item
            name="title"
            label={<Text strong>اسم المصروف</Text>}
            rules={[{ required: true, message: "يرجى إدخال العنوان" }]}
          >
            <Input
              placeholder="مثال: فاتورة كهرباء"
              style={{ borderRadius: 8 }}
            />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="amount"
                label={<Text strong>المبلغ (د.ع)</Text>}
                rules={[{ required: true, message: "يرجى إدخال المبلغ" }]}
              >
                <InputNumber
                  style={{ width: "100%", borderRadius: 8 }}
                  min={0}
                  placeholder="0"
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="date"
                label={<Text strong>التاريخ</Text>}
                rules={[{ required: true }]}
              >
                <DatePicker
                  style={{ width: "100%", borderRadius: 8 }}
                  format="YYYY-MM-DD"
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="description"
            label={<Text strong>ملاحظات (اختياري)</Text>}
          >
            <Input.TextArea
              placeholder="أضف تفاصيل أخرى..."
              rows={3}
              style={{ borderRadius: 8 }}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
