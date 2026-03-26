"use client";

import { useState, useEffect } from "react";
import Login from "./login/page";

import {
  DashboardOutlined,
  CalendarOutlined,
  TeamOutlined,
  TrophyOutlined,
  SettingOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  BellOutlined,
  UserOutlined,
  CloseOutlined,
  DollarOutlined,
  FallOutlined,
  ShopOutlined,
  LogoutOutlined,
  ExclamationCircleOutlined,
  LoadingOutlined,
  EllipsisOutlined,
} from "@ant-design/icons";
import Link from "next/link";

import { usePathname, useRouter } from "next/navigation";
import { getOwnerAction, logoutAction } from "./settings/action";
import {
  Spin,
  Modal,
  Button,
  message,
  Typography,
  Layout,
  Menu,
  Avatar,
  Badge,
  Drawer,
} from "antd";

const { Header, Content } = Layout;
const { Text, Title } = Typography;

const SIDEBAR_FULL = 240;
const SIDEBAR_COLLAPSED = 72;

const navItems = [
  { key: "/", icon: <DashboardOutlined />, label: "لوحة التحكم", href: "/" },
  {
    key: "/revenues",
    icon: <DollarOutlined />,
    label: "الإيرادات",
    href: "/revenues",
  },
  {
    key: "/booking",
    icon: <CalendarOutlined />,
    label: "الحجوزات",
    href: "/booking",
  },
  {
    key: "/expenses",
    icon: <FallOutlined />,
    label: "المصروفات",
    href: "/expenses",
  },

  { key: "/teams", icon: <TeamOutlined />, label: "الفرق", href: "/teams" },
  {
    key: "/players",
    icon: <UserOutlined />,
    label: "اللاعبين",
    href: "/players",
  },
  {
    key: "/tournament",
    icon: <TrophyOutlined />,
    label: "البطولات",
    href: "/tournament",
  },
  {
    key: "/settings",
    icon: <SettingOutlined />,
    label: "الإعدادات",
    href: "/settings",
  },
];

// ── محتوى السايدبار ───────────────────────────────────────────
function SidebarContent({ pathname, collapsed, onClose, owner, onLogout }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {/* اللوجو */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: collapsed ? "center" : "flex-start",
          gap: 12,
          padding: collapsed ? "20px 0" : "20px 20px 16px",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
          transition: "all 0.25s",
        }}
      >
        <img
          src="/image/logo.jpg"
          alt="Logo"
          style={{
            width: 38,
            height: 38,
            borderRadius: 10,
            flexShrink: 0,
            objectFit: "cover",
            background: "#fff",
            boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
          }}
        />
        {!collapsed && (
          <div style={{ overflow: "hidden" }}>
            <Text
              style={{
                display: "block",
                color: "#fff",
                fontWeight: 700,
                fontSize: 16,
                lineHeight: 1.2,
                whiteSpace: "nowrap",
              }}
            >
              {owner?.courtName || "تارتان"}
            </Text>
            <Text
              style={{
                color: "rgba(255,255,255,0.45)",
                fontSize: 11,
                whiteSpace: "nowrap",
              }}
            >
              إدارة الملاعب
            </Text>
          </div>
        )}
      </div>

      {/* القائمة */}
      <div style={{ flex: 1, paddingTop: 8 }}>
        <Menu
          mode="inline"
          inlineCollapsed={collapsed}
          selectedKeys={[pathname]}
          theme="dark"
          style={{
            background: "transparent",
            border: "none",
            padding: "0 8px",
          }}
          items={navItems.map((item) => ({
            key: item.key,
            icon: item.icon,
            label: (
              <Link href={item.href} onClick={onClose}>
                {item.label}
              </Link>
            ),
          }))}
        />
      </div>

      {/* معلومات المستخدم */}
      {!collapsed && (
        <div
          style={{
            padding: "16px 20px",
            borderTop: "1px solid rgba(255,255,255,0.08)",
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <Avatar
            size={36}
            style={{
              background: "linear-gradient(135deg,#4f7df3,#7c5cbf)",
              flexShrink: 0,
            }}
            icon={<UserOutlined />}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <Text
              style={{
                color: "#fff",
                fontSize: 13,
                fontWeight: 600,
                display: "block",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {owner?.name || "المدير العام"}
            </Text>
            <Text style={{ color: "rgba(255,255,255,0.4)", fontSize: 11 }}>
              {owner?.courtName || "إدارة الملاعب"}
            </Text>
          </div>

          <button
            onClick={onLogout}
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "none",
              width: 32,
              height: 32,
              borderRadius: 8,
              color: "#ef4444",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <LogoutOutlined style={{ fontSize: 16 }} />
          </button>
        </div>
      )}
    </div>
  );
}

// ── Layout الرئيسي ────────────────────────────────────────────
export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [logoutModal, setLogoutModal] = useState(false);
  const [isMoreModalOpen, setIsMoreModalOpen] = useState(false);

  const [owner, setOwner] = useState(null);

  useEffect(() => {
    setDrawerOpen(false);
    checkAuth();
  }, [pathname]);

  const handleLogout = async () => {
    const res = await logoutAction();
    console.log("logout res", res);
    if (res.success) {
      setLogoutModal(false);
      message.success("تم تسجيل الخروج بنجاح");
      router.push("/login");
    }
  };

  const checkAuth = async () => {
    // لا نحتاج للتحقق إذا كان المسار هو /login
    if (pathname === "/login") {
      setLoading(false);
      return;
    }

    const res = await getOwnerAction();
    if (res.success && res.data) {
      setOwner(res.data);
      setLoading(false);
    } else {
      // إذا فشل جلب المستخدم، نوجهه لتسجيل الدخول
      router.push("/login");
    }
  };

  const siderW = collapsed ? SIDEBAR_COLLAPSED : SIDEBAR_FULL;

  if (pathname === "/login") {
    return <Login />;
  }

  // واجهة التحميل أثناء التحقق من الجلسة
  if (loading) {
    return (
      <div
        style={{
          height: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#f0f2f7",
        }}
      >
        <Spin indicator={<LoadingOutlined style={{ fontSize: 40 }} spin />} />
        <Text style={{ marginTop: 20, color: "#4f7df3", fontWeight: 600 }}>
          جاري التحقق من الجلسة...
        </Text>
      </div>
    );
  }
  return (
    <>
      <style>{`
        /* ── السايدبار — Desktop ── */
        .desktop-sider {
          position: fixed;
          top: 0; bottom: 0;
          inset-inline-start: 0;
          background: linear-gradient(180deg,#0f1729 0%,#1a2744 100%);
          box-shadow: 2px 0 12px rgba(0,0,0,.25);
          z-index: 100;
          transition: width 0.25s cubic-bezier(.4,0,.2,1);
        }

        /* ── المحتوى الرئيسي ── */
        .main-layout {
          height: 100vh;
          overflow-y: auto;
          overflow-x: hidden;
          background: #f0f2f7;
          display: flex;
          flex-direction: column;
          transition: margin 0.25s cubic-bezier(.4,0,.2,1);
        }

        /* ── الهيدر ── */
        .top-header {
          position: sticky; top: 0; z-index: 99;
          background: #fff;
          box-shadow: 0 1px 8px rgba(0,0,0,.08);
          display: flex; align-items: center;
          justify-content: space-between;
          padding: 0 20px; min-height: 64px; height: 64px;
        }

        /* ── المحتوى ── */
        .page-content { flex: 1; padding: 20px; }

        /* ── Bottom Nav — موبايل ── */
        .bottom-nav {
          display: none;
          position: fixed;
          bottom: 0; left: 0; right: 0; height: 64px;
          background: #fff;
          border-top: 1px solid #e8eaf0;
          box-shadow: 0 -4px 16px rgba(0,0,0,.08);
          z-index: 200; direction: rtl;
        }
        .bottom-nav-inner { display: flex; height: 100%; }
        .bnav-item {
          flex: 1; display: flex; flex-direction: column;
          align-items: center; justify-content: center;
          gap: 3px; cursor: pointer; border: none;
          background: transparent; text-decoration: none;
          color: #94a3b8; transition: color .2s;
          font-family: var(--font-noto-kufi), sans-serif;
          padding: 0;
        }
        .bnav-item.active { color: #4f7df3; }
        .bnav-item .bnav-icon  { font-size: 20px; line-height: 1; }
        .bnav-item .bnav-label { font-size: 10px; }

        /* ── Responsive ── */
        @media (max-width: 767px) {
          .desktop-sider { display: none !important; }
          .main-layout   { margin-inline-start: 0 !important; }
          .bottom-nav    { display: block; }
          .page-content  { padding: 12px 12px 80px; }
          .top-header    { padding: 0 12px; height: 56px; }
          .collapse-btn  { display: none !important; }
        }

        /* ── Drawer ── */
        .ant-drawer-body { padding: 0 !important; }

        .ant-menu-item {
          border-radius: 12px !important;
          margin-bottom: 6px !important;
          height: 44px !important;
          line-height: 44px !important;
          color: #94a3b8 !important;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;   
          }
         .ant-menu-item:hover {
            color: #fff !important;
          }
        /* ── Menu ── */
        .ant-menu-dark .ant-menu-item-selected {
          background: linear-gradient(90deg, #6366f1 0%, #818cf8 100%) !important;
          color: #fff !important;
          box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3) !important;
        }
        
        body {
          overflow: hidden !important;
          height: 100vh;
        }
      `}</style>

      <div style={{ direction: "rtl" }}>
        {/* ─── السايدبار Desktop ─── */}
        <div className="desktop-sider" style={{ width: siderW }}>
          <SidebarContent
            pathname={pathname}
            collapsed={collapsed}
            onClose={() => {}}
            owner={owner}
            onLogout={() => setLogoutModal(true)}
          />
        </div>

        {/* ─── Drawer موبايل ─── */}
        <Drawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          placement="right"
          width={260}
          closeIcon={null}
          styles={{
            body: { padding: 0 },
            wrapper: { background: "linear-gradient(180deg,#0f1729,#1a2744)" },
          }}
          style={{ background: "linear-gradient(180deg,#0f1729,#1a2744)" }}
        >
          <button
            onClick={() => setDrawerOpen(false)}
            style={{
              position: "absolute",
              top: 14,
              left: 14,
              width: 32,
              height: 32,
              borderRadius: 8,
              background: "rgba(255,255,255,0.1)",
              border: "none",
              color: "#fff",
              cursor: "pointer",
              zIndex: 10,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 14,
            }}
          >
            <CloseOutlined />
          </button>
          <SidebarContent
            pathname={pathname}
            collapsed={false}
            onClose={() => setDrawerOpen(false)}
            owner={owner}
            onLogout={() => setLogoutModal(true)}
          />
        </Drawer>

        {/* ─── المحتوى الرئيسي ─── */}
        <div className="main-layout" style={{ marginInlineStart: siderW }}>
          {/* الهيدر */}
          <div className="top-header">
            {/* زر تقليص السايدبار — Desktop فقط */}
            <button
              className="collapse-btn"
              onClick={() => setCollapsed((c) => !c)}
              style={{
                width: 36,
                height: 36,
                borderRadius: 8,
                border: "1px solid #e8eaf0",
                background: "#f5f6fa",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 16,
                color: "#4f7df3",
                transition: "all 0.2s",
              }}
            >
              {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            </button>

            {/* أيقونات الجانب */}
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-end",
                }}
              >
                <Text
                  strong
                  style={{ fontSize: 13, color: "#1e293b", lineHeight: 1 }}
                >
                  {owner?.courtName}
                </Text>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                    marginTop: 4,
                  }}
                >
                  <div
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: "50%",
                      background: "#10b981",
                    }}
                  />
                  <Text style={{ fontSize: 11, color: "#64748b" }}>
                    نظام الإدارة متصل
                  </Text>
                </div>
              </div>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  background: "#f8fafc",
                  border: "1px solid #e2e8f0",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#4f7df3",
                }}
              >
                <img
                  src="/image/football.png"
                  alt="Logo"
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 10,
                    flexShrink: 0,
                    objectFit: "cover",
                    background: "#fff",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                  }}
                />
              </div>
            </div>
          </div>

          {/* المحتوى */}
          <div className="page-content">{children}</div>
        </div>

        {/* ─── Bottom Navigation — موبايل ─── */}
        <nav className="bottom-nav">
          <div className="bottom-nav-inner">
            {[
              navItems.find((item) => item.key === "/"),
              navItems.find((item) => item.key === "/booking"),
              navItems.find((item) => item.key === "/tournament"),
            ]
              .filter(Boolean)
              .map((item) => (
                <Link
                  key={item.key}
                  href={item.href}
                  className={`bnav-item${pathname === item.key ? " active" : ""}`}
                >
                  <span className="bnav-icon">{item.icon}</span>
                  <span className="bnav-label">{item.label}</span>
                </Link>
              ))}

            <button
              className={`bnav-item${["/revenues", "/expenses", "/teams", "/players", "/settings"].includes(pathname) ? " active" : ""}`}
              onClick={() => setIsMoreModalOpen(true)}
            >
              <span className="bnav-icon">
                <EllipsisOutlined />
              </span>
              <span className="bnav-label">المزيد</span>
            </button>
          </div>
        </nav>

        {/* ─── موديل المزيد (الموبايل) ─── */}
        <Modal
          title={null}
          open={isMoreModalOpen}
          onCancel={() => setIsMoreModalOpen(false)}
          footer={null}
          centered
          width={340}
          styles={{ body: { padding: "24px 16px" } }}
          style={{ direction: "rtl" }}
        >
          <div style={{ textAlign: "center", marginBottom: 20 }}>
            <Title level={5} style={{ margin: 0 }}>
              القائمة الإضافية
            </Title>
            <Text type="secondary" style={{ fontSize: 12 }}>
              اختر الوجهة التي تريد الذهاب إليها
            </Text>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 12,
            }}
          >
            {[
              navItems.find((item) => item.key === "/revenues"),
              navItems.find((item) => item.key === "/expenses"),
              navItems.find((item) => item.key === "/teams"),
              navItems.find((item) => item.key === "/players"),
              navItems.find((item) => item.key === "/settings"),
            ]
              .filter(Boolean)
              .map((item) => (
                <Link
                  key={item.key}
                  href={item.href}
                  onClick={() => setIsMoreModalOpen(false)}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    padding: "16px 8px",
                    background: pathname === item.key ? "#eef2ff" : "#f8fafc",
                    borderRadius: 12,
                    border: `1px solid ${pathname === item.key ? "#4f7df3" : "#f1f5f9"}`,
                    textDecoration: "none",
                    transition: "all .2s",
                  }}
                >
                  <div
                    style={{
                      fontSize: 22,
                      color: pathname === item.key ? "#4f7df3" : "#64748b",
                    }}
                  >
                    {item.icon}
                  </div>
                  <Text
                    strong
                    style={{
                      fontSize: 11,
                      color: pathname === item.key ? "#4f7df3" : "#1e293b",
                    }}
                  >
                    {item.label}
                  </Text>
                </Link>
              ))}

            <button
              onClick={() => {
                setIsMoreModalOpen(false);
                setLogoutModal(true);
              }}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                padding: "16px 8px",
                background: "#fef2f2",
                borderRadius: 12,
                border: "1px solid #fee2e2",
                cursor: "pointer",
                transition: "all .2s",
              }}
            >
              <div style={{ fontSize: 22, color: "#ef4444" }}>
                <LogoutOutlined />
              </div>
              <Text strong style={{ fontSize: 11, color: "#ef4444" }}>
                خروج
              </Text>
            </button>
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
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: "50%",
                background: "#fef2f2",
                color: "#ef4444",
                fontSize: 24,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 20px",
              }}
            >
              <ExclamationCircleOutlined />
            </div>
            <Title level={4} style={{ marginBottom: 8, color: "#1e293b" }}>
              تسجيل الخروج
            </Title>
            <Text style={{ color: "#64748b", fontSize: 14 }}>
              هل أنت متأكد من رغبتك في تسجيل الخروج؟ ستفقد الجلسة الحالية وتحتاج
              لتسجيل الدخول مرة أخرى.
            </Text>

            <div style={{ display: "flex", gap: 12, marginTop: 32 }}>
              <Button
                block
                onClick={() => setLogoutModal(false)}
                style={{
                  height: 44,
                  borderRadius: 10,
                  fontWeight: 600,
                  border: "1.5px solid #e2e8f0",
                }}
              >
                إلغاء
              </Button>
              <Button
                block
                danger
                type="primary"
                onClick={handleLogout}
                style={{
                  height: 44,
                  borderRadius: 10,
                  fontWeight: 700,
                  background: "#ef4444",
                  border: "none",
                }}
              >
                نعم، تسجيل الخروج
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </>
  );
}
