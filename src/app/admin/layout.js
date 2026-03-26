"use client";

import { useState, useEffect } from "react";
import {
  Layout,
  Button,
  Menu,
  Avatar,
  Typography,
  Modal,
  Spin,
  Badge,
  Drawer,
  Grid,
} from "antd";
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
  BellOutlined,
  EllipsisOutlined,
} from "@ant-design/icons";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { adminLogoutAction, getAuthAdminAction } from "./login/action";

const { Header, Content, Sider } = Layout;
const { Text, Title } = Typography;
const { useBreakpoint } = Grid;

// ── محتوى السايدبار الموحد ──────────────────────────────────────
function AdminSidebarContent({
  pathname,
  collapsed,
  owner,
  onLogout,
  onNavItemClick,
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        background: "#0f172a",
      }}
    >
      <div
        style={{
          padding: "24px 20px",
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <img
          src="/image/logo.jpg"
          alt="Logo"
          style={{
            width: 40,
            height: 40,
            borderRadius: 10,
            flexShrink: 0,
            objectFit: "cover",
            background: "#fff",
            boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
          }}
        />
        {(!collapsed || onNavItemClick) && (
          <div>
            <Text
              strong
              style={{ color: "#fff", display: "block", fontSize: 16 }}
            >
              تارتان برو
            </Text>
            <Text style={{ color: "#64748b", fontSize: 11 }}>
              نظام السوبر أدمن
            </Text>
          </div>
        )}
      </div>

      <Menu
        mode="inline"
        theme="dark"
        selectedKeys={[
          adminNavItems.find(
            (item) =>
              pathname === item.href ||
              (item.href !== "/admin" && pathname.startsWith(item.href)),
          )?.key || "/admin",
        ]}
        items={adminNavItems.map((item) => ({
          key: item.key,
          icon: item.icon,
          label: (
            <Link href={item.href} onClick={onNavItemClick}>
              {item.label}
            </Link>
          ),
        }))}
        style={{ border: "none", background: "transparent" }}
        className="admin-menu-custom"
      />

      <div
        style={{
          marginTop: "auto",
          padding: "16px 20px",
          borderTop: "1px solid #1e293b",
        }}
      >
        {(!collapsed || onNavItemClick) && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              marginBottom: 12,
            }}
          >
            <Avatar
              size="small"
              icon={<UserOutlined />}
              style={{ background: "#6366f1" }}
            />
            <div style={{ overflow: "hidden" }}>
              <Text
                strong
                style={{ color: "#fff", fontSize: 13, display: "block" }}
              >
                {owner?.name}
              </Text>
              <Text style={{ color: "#64748b", fontSize: 11 }}>
                Super Admin
              </Text>
            </div>
          </div>
        )}
        <button
          onClick={onLogout}
          style={{
            width: "100%",
            height: 38,
            borderRadius: 10,
            background: "rgba(239, 68, 68, 0.1)",
            border: "none",
            color: "#ef4444",
            display: "flex",
            alignItems: "center",
            justifyContent:
              collapsed && !onNavItemClick ? "center" : "flex-start",
            gap: 10,
            padding: collapsed && !onNavItemClick ? 0 : "0 10px",
            cursor: "pointer",
            transition: "all 0.2s",
          }}
        >
          <LogoutOutlined />
          {(!collapsed || onNavItemClick) && (
            <span style={{ fontWeight: 600 }}>تسجيل الخروج</span>
          )}
        </button>
      </div>
    </div>
  );
}

const adminNavItems = [
  {
    key: "/admin",
    icon: <DashboardOutlined />,
    label: "نظرة عامة",
    href: "/admin",
  },
  {
    key: "/admin/courts",
    icon: <ShopOutlined />,
    label: "إدارة الملاعب",
    href: "/admin/courts",
  },
  // { key: "/admin/stats", icon: <BarChartOutlined />, label: "إحصائيات النظام", href: "/admin/stats" },
  {
    key: "/admin/settings",
    icon: <SettingOutlined />,
    label: "إعدادات المسؤول",
    href: "/admin/settings",
  },
];

export default function AdminDashboardLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const screens = useBreakpoint();
  const isMobile = screens.xs || (screens.sm && !screens.md);

  const [collapsed, setCollapsed] = useState(false);
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [logoutModal, setLogoutModal] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isMoreModalOpen, setIsMoreModalOpen] = useState(false);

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
      <div
        style={{
          height: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#0f172a",
        }}
      >
        <Spin
          indicator={
            <LoadingOutlined style={{ fontSize: 40, color: "#6366f1" }} spin />
          }
        />
        <Text style={{ marginTop: 20, color: "#94a3b8", fontWeight: 600 }}>
          جاري التحقق من دخول المسؤول...
        </Text>
      </div>
    );
  }

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <style jsx global>{`
        .admin-sider {
          background: #0f172a !important;
          border-left: 1px solid #1e293b !important;
          display: ${isMobile ? "none" : "block"} !important;
        }
        .admin-menu-custom.ant-menu {
          background: transparent !important;
          padding: 10px 12px !important;
        }
        .admin-menu-custom .ant-menu-item {
          border-radius: 12px !important;
          margin-bottom: 6px !important;
          height: 44px !important;
          line-height: 44px !important;
          color: #94a3b8 !important;
        }
        .admin-menu-custom .ant-menu-item-selected {
          background: linear-gradient(
            90deg,
            #6366f1 0%,
            #818cf8 100%
          ) !important;
          color: #fff !important;
          box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3) !important;
        }
        .admin-header {
          background: rgba(255, 255, 255, 0.8) !important;
          backdrop-filter: blur(8px);
          padding: 0 ${isMobile ? "16px" : "24px"} !important;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid #f1f5f9;
          height: 64px;
          position: sticky;
          top: 0;
          z-index: 100;
        }
        .admin-content {
          padding: ${isMobile ? "16px" : "24px"} !important;
          padding-bottom: ${isMobile ? "80px" : "24px"} !important;
        }
        /* Bottom Nav */
        .admin-bottom-nav {
          display: ${isMobile ? "block" : "none"};
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(10px);
          border-top: 1px solid #f1f5f9;
          padding: 8px 0;
          z-index: 1000;
          box-shadow: 0 -4px 12px rgba(0, 0, 0, 0.05);
        }
        .admin-bnav-inner {
          display: flex;
          justify-content: space-around;
          align-items: center;
          max-width: 500px;
          margin: 0 auto;
        }
        .admin-bnav-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          color: #94a3b8;
          text-decoration: none;
          transition: all 0.2s;
          background: none;
          border: none;
          padding: 4px 12px;
          flex: 1;
        }
        .admin-bnav-item.active {
          color: #6366f1;
        }
        .admin-bnav-icon {
          font-size: 20px;
        }
        .admin-bnav-label {
          font-size: 10px;
          font-weight: 600;
        }
      `}</style>

      {/* ─── السايدبار (Desktop) ─── */}
      {!isMobile && (
        <Sider
          collapsible
          collapsed={collapsed}
          onCollapse={setCollapsed}
          width={250}
          className="admin-sider"
          trigger={null}
        >
          <AdminSidebarContent
            pathname={pathname}
            collapsed={collapsed}
            owner={admin}
            onLogout={() => setLogoutModal(true)}
          />
        </Sider>
      )}

      {/* ─── Drawer (Mobile) ─── */}
      <Drawer
        placement="right"
        onClose={() => setIsDrawerOpen(false)}
        open={isDrawerOpen}
        width={280}
        styles={{ body: { padding: 0 } }}
        closable={false}
      >
        <AdminSidebarContent
          pathname={pathname}
          collapsed={false}
          owner={admin}
          onLogout={() => {
            setIsDrawerOpen(false);
            setLogoutModal(true);
          }}
          onNavItemClick={() => setIsDrawerOpen(false)}
        />
      </Drawer>

      <Layout>
        <Header className="admin-header">
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {isMobile ? (
              <button
                onClick={() => setIsDrawerOpen(true)}
                style={{
                  border: "none",
                  background: "#f1f5f9",
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 20,
                  color: "#6366f1",
                  cursor: "pointer",
                }}
              >
                <MenuUnfoldOutlined />
              </button>
            ) : (
              <button
                onClick={() => setCollapsed(!collapsed)}
                style={{
                  border: "none",
                  background: "none",
                  fontSize: 20,
                  color: "#64748b",
                  cursor: "pointer",
                }}
              >
                {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              </button>
            )}
            <Title
              level={isMobile ? 5 : 4}
              style={{ margin: 0, color: "#1e293b" }}
            >
              {isMobile ? "تارتان برو" : "لوحة تحكم السوبر أدمن"}
            </Title>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {!isMobile && (
              <div style={{ textAlign: "right", lineHeight: 1 }}>
                <Text strong style={{ fontSize: 13, display: "block" }}>
                  {admin?.name}
                </Text>
                <Text style={{ fontSize: 11, color: "#94a3b8" }}>
                  admin@system
                </Text>
              </div>
            )}
            <Avatar
              icon={<UserOutlined />}
              style={{
                background: "#f1f5f9",
                color: "#6366f1",
                border: "1px solid #e2e8f0",
                cursor: "pointer",
              }}
              onClick={() => isMobile && setIsMoreModalOpen(true)}
            />
          </div>
        </Header>

        <Content className="admin-content">{children}</Content>

        {/* ─── Bottom Navigation (Mobile) ─── */}
        <nav className="admin-bottom-nav">
          <div className="admin-bnav-inner">
            <Link
              href="/admin"
              className={`admin-bnav-item${pathname === "/admin" ? " active" : ""}`}
            >
              <span className="admin-bnav-icon">
                <DashboardOutlined />
              </span>
              <span className="admin-bnav-label">الرئيسية</span>
            </Link>
            <Link
              href="/admin/courts"
              className={`admin-bnav-item${pathname === "/admin/courts" ? " active" : ""}`}
            >
              <span className="admin-bnav-icon">
                <ShopOutlined />
              </span>
              <span className="admin-bnav-label">الملاعب</span>
            </Link>
            <button
              className={`admin-bnav-item${["/admin/settings"].includes(pathname) ? " active" : ""}`}
              onClick={() => setIsMoreModalOpen(true)}
            >
              <span className="admin-bnav-icon">
                <EllipsisOutlined />
              </span>
              <span className="admin-bnav-label">المزيد</span>
            </button>
          </div>
        </nav>
      </Layout>

      {/* ─── موديل المزيد (Mobile) ─── */}
      <Modal
        open={isMoreModalOpen}
        onCancel={() => setIsMoreModalOpen(false)}
        footer={null}
        centered
        width={350}
        styles={{ body: { padding: "20px" } }}
      >
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <Avatar
            size={64}
            icon={<UserOutlined />}
            style={{
              background: "#f1f5f9",
              color: "#6366f1",
              marginBottom: 12,
              border: "2px solid #e2e8f0",
            }}
          />
          <Title level={4} style={{ margin: 0 }}>
            {admin?.name}
          </Title>
          <Text type="secondary">Super Admin</Text>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12 }}>
          <Link
            href="/admin/settings"
            onClick={() => setIsMoreModalOpen(false)}
            style={{ textDecoration: "none" }}
          >
            <Button
              block
              icon={<SettingOutlined />}
              style={{
                height: 48,
                borderRadius: 12,
                display: "flex",
                alignItems: "center",
                justifyContent: "right",
                flexDirection: "row-reverse",
                gap: 12,
              }}
            >
              إعدادات المسؤول
            </Button>
          </Link>
          <Button
            block
            danger
            icon={<LogoutOutlined />}
            onClick={() => {
              setIsMoreModalOpen(false);
              setLogoutModal(true);
            }}
            style={{
              height: 48,
              borderRadius: 12,
              display: "flex",
              alignItems: "center",
              justifyContent: "right",
              flexDirection: "row-reverse",
              gap: 12,
            }}
          >
            تسجيل الخروج
          </Button>
        </div>
      </Modal>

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
          <Title level={4} style={{ marginBottom: 8, color: "#1e293b" }}>
            تأكيد الخروج
          </Title>
          <Text style={{ color: "#64748b" }}>
            هل أنت متأكد من رغبتك في تسجيل الخروج من نظام الإشراف؟
          </Text>
          <div style={{ display: "flex", gap: 12, marginTop: 32 }}>
            <Button
              block
              onClick={() => setLogoutModal(false)}
              style={{ height: 44, borderRadius: 10 }}
            >
              إلغاء
            </Button>
            <Button
              block
              type="primary"
              danger
              onClick={handleLogout}
              style={{
                height: 44,
                borderRadius: 10,
                background: "#ef4444",
                border: "none",
              }}
            >
              تأكيد الخروج
            </Button>
          </div>
        </div>
      </Modal>
    </Layout>
  );
}
