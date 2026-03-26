import { Noto_Kufi_Arabic } from "next/font/google";
import "./globals.css";
import AntdProvider from "./providers";

const notoKufi = Noto_Kufi_Arabic({
  variable: "--font-noto-kufi",
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
});

export const metadata = {
  title: "تارتان — لوحة التحكم",
  description: "لوحة تحكم إدارة ملاعب تارتان",
  icons: {
    icon: "/image/logo.jpg",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl" className={`${notoKufi.variable} h-full`}>
      <body className="min-h-full flex flex-col">
        <AntdProvider>{children}</AntdProvider>
      </body>
    </html>
  );
}
