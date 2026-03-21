"use client";

import { ConfigProvider } from "antd";
import arEG from "antd/locale/ar_EG";

export default function AntdProvider({ children }) {
  return (
    <ConfigProvider
      locale={arEG}
      direction="rtl"
      theme={{
        token: {
          colorPrimary: "#4f7df3",
          borderRadius: 8,
          fontFamily:
            'var(--font-noto-kufi), "Noto Kufi Arabic", "Segoe UI", Tahoma, sans-serif',
        },
        components: {
          Menu: {
            darkItemBg: "transparent",
            darkSubMenuItemBg: "transparent",
            darkItemSelectedBg: "rgba(79,125,243,0.18)",
            darkItemHoverBg: "rgba(255,255,255,0.06)",
            itemBorderRadius: 8,
          },
          Card: {
            headerBg: "transparent",
          },
          Table: {
            headerBg: "#f8fafc",
            headerColor: "#64748b",
          },
        },
      }}
    >
      {children}
    </ConfigProvider>
  );
}
