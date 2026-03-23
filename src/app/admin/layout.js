"use client";

import { useState, useEffect } from "react";
import { Layout,Button, Menu, Avatar, Typography, Modal, Spin, Badge } from "antd";
import {
  DashboardOutlined,
  ShopOutlined,
  SettingOutlined,
  LogoutOutlined,
  BarChartOutlined,
  MenuUnfoldOutlined,
  MenuFoldOutlined,
  SafetyOutlined,
  UserOutlined,
  LoadingOutlined,
  GlobalOutlined,
  BellOutlined
} from "@ant-design/icons";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { adminLogoutAction, getAuthAdminAction } from "./login/action";

const { Header, Content, Sider } = Layout;
const { Text, Title } = Typography;

const adminNavItems = [
  { key: "/admin", icon: <DashboardOutlined />, label: "نظرة عامة", href: "/admin" },
  { key: "/admin/courts", icon: <ShopOutlined />, label: "إدارة الملاعب", href: "/admin/courts" },
  // { key: "/admin/stats", icon: <BarChartOutlined />, label: "إحصائيات النظام", href: "/admin/stats" },
  { key: "/admin/settings", icon: <SettingOutlined />, label: "إعدادات المسؤول", href: "/admin/settings" },
];

export default function AdminDashboardLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [logoutModal, setLogoutModal] = useState(false);

  useEffect(() => {
    checkAdminAuth();
  }, [pathname]);

  const checkAdminAuth = async () => {
    const res = await getAuthAdminAction();
    if (res.success && res.data) {
      setAdmin(res.data);
      setLoading(false);
    } else {
      setLoading(false);
      router.push("/admin/login");
    }
  };

  const handleLogout = async () => {
    setLogoutModal(false);
    const res = await adminLogoutAction();
    if (res.success) {
      router.push("/admin/login");
    }
  };

  if (pathname === "/admin/login") {
    return children;
  }

  if (loading) {
    return (
      <div style={{ height: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#0f172a" }}>
        <Spin indicator={<LoadingOutlined style={{ fontSize: 40, color: "#6366f1" }} spin />} />
        <Text style={{ marginTop: 20, color: "#94a3b8", fontWeight: 600 }}>جاري التحقق من دخول المسؤول...</Text>
      </div>
    );
  }

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <style jsx global>{`
        .admin-sider {
          background: #0f172a !important;
          border-left: 1px solid #1e293b !important;
        }
        .admin-sider .ant-menu {
          background: transparent !important;
          border: none !important;
          padding: 10px 12px !important;
        }
        .admin-sider .ant-menu-item {
          border-radius: 12px !important;
          margin-bottom: 6px !important;
          height: 44px !important;
          line-height: 44px !important;
          color: #94a3b8 !important;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
        }
        .admin-sider .ant-menu-item:not(.ant-menu-item-selected):hover {
          color: #fff !important;
          background: rgba(255, 255, 255, 0.05) !important;
        }
        .admin-sider .ant-menu-item-selected {
          background: linear-gradient(90deg, #6366f1 0%, #818cf8 100%) !important;
          color: #fff !important;
          box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3) !important;
        }
        .admin-sider .ant-menu-item-selected a {
          color: #fff !important;
          font-weight: 700 !important;
        }
        .admin-header {
          background: rgba(255, 255, 255, 0.8) !important;
          backdrop-filter: blur(8px);
          padding: 0 24px !important;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid #f1f5f9;
          height: 64px;
        }
      `}</style>
      
      {/* ─── السايدبار ─── */}
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        width={250}
        className="admin-sider"
        trigger={null}
      >
        <div style={{ padding: "24px 20px", display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 40, height: 40, borderRadius: 10, background: "linear-gradient(135deg, #6366f1, #a855f7)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 20 }}>
            <SafetyOutlined />
          </div>
          {!collapsed && (
            <div>
              <Text strong style={{ color: "#fff", display: "block", fontSize: 16 }}>تارتان برو</Text>
              <Text style={{ color: "#64748b", fontSize: 11 }}>نظام السوبر أدمن</Text>
            </div>
          )}
        </div>

        <Menu
          mode="inline"
          selectedKeys={[adminNavItems.find(item => pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href)))?.key || "/admin"]}
          items={adminNavItems.map(item => ({
            key: item.key,
            icon: item.icon,
            label: <Link href={item.href}>{item.label}</Link>
          }))}
          style={{ border: "none" }}
        />

        <div style={{ position: "absolute", bottom: 0, width: "100%", padding: "16px 20px", borderTop: "1px solid #334155" }}>
            {!collapsed && (
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                    <Avatar size="small" icon={<UserOutlined />} style={{ background: "#6366f1" }} />
                    <div style={{ overflow: "hidden" }}>
                        <Text strong style={{ color: "#fff", fontSize: 13, display: "block" }}>{admin?.name}</Text>
                        <Text style={{ color: "#64748b", fontSize: 11 }}>Super Admin</Text>
                    </div>
                </div>
            )}
            <button 
                onClick={() => setLogoutModal(true)}
                style={{
                  width: "100%",
                  height: 38,
                  borderRadius: 10,
                  background: "rgba(239, 68, 68, 0.1)",
                  border: "none",
                  color: "#ef4444",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: collapsed ? "center" : "flex-start",
                  gap: 10,
                  padding: collapsed ? 0 : "0 10px",
                  cursor: "pointer",
                  transition: "all 0.2s"
                }}
            >
                <LogoutOutlined />
                {!collapsed && <span style={{ fontWeight: 600 }}>تسجيل الخروج</span>}
            </button>
        </div>
      </Sider>

      <Layout>
        <Header className="admin-header">
           <div style={{ display: "flex", alignItems: "center", gap: 15 }}>
              <button 
                onClick={() => setCollapsed(!collapsed)}
                style={{ border: "none", background: "none", fontSize: 20, color: "#64748b", cursor: "pointer" }}
              >
                {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              </button>
              <Title level={5} style={{ margin: 0, color: "#1e293b" }}>لوحة تحكم السوبر أدمن</Title>
           </div>

           <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              {/* <Badge dot color="#6366f1">
                <BellOutlined style={{ fontSize: 20, color: "#64748b" }} />
              </Badge> */}
              <div style={{ width: 1, height: 24, background: "#e2e8f0" }} />
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ textAlign: "right", lineHeight: 1 }}>
                  <Text strong style={{ fontSize: 13, display: "block" }}>{admin?.name}</Text>
                  <Text style={{ fontSize: 11, color: "#94a3b8" }}>admin@system</Text>
                </div>
                <Avatar icon={<UserOutlined />} style={{ background: "#f1f5f9", color: "#6366f1", border: "1px solid #e2e8f0" }} />
              </div>
           </div>
        </Header>

        <Content style={{ padding: 24 }}>
          {children}
        </Content>
      </Layout>

      {/* ─── موديل تسجيل الخروج ─── */}
      <Modal
          title={null}
          open={logoutModal}
          onCancel={() => setLogoutModal(false)}
          footer={null}
          centered
          width={380}
          styles={{ body: { padding: 0 } }}
        >
          <div style={{ padding: "32px 24px", textAlign: "center" }}>
            <Title level={4} style={{ marginBottom: 8, color: "#1e293b" }}>تأكيد الخروج</Title>
            <Text style={{ color: "#64748b" }}>هل أنت متأكد من رغبتك في تسجيل الخروج من نظام الإشراف؟</Text>
            <div style={{ display: "flex", gap: 12, marginTop: 32 }}>
              <Button block onClick={() => setLogoutModal(false)} style={{ height: 44, borderRadius: 10 }}>إلغاء</Button>
              <Button block type="primary" danger onClick={handleLogout} style={{ height: 44, borderRadius: 10, background: "#ef4444", border: "none" }}>تأكيد الخروج</Button>
            </div>
          </div>
        </Modal>
    </Layout>
  );
}
