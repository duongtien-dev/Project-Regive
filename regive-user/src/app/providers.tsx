"use client";

import { App, ConfigProvider, theme } from "antd";
import { StyleProvider } from "@ant-design/cssinjs";
import enUS from "antd/locale/en_US";
import viVN from "antd/locale/vi_VN";
import { useLocale } from "next-intl";
import dayjs from "dayjs";
import "dayjs/locale/vi";
import { useEffect, type ReactNode } from "react";

type ProvidersProps = {
  children: ReactNode;
};

export function Providers({ children }: ProvidersProps) {
  const locale = useLocale();
  useEffect(() => {
    dayjs.locale(locale);
  }, [locale]);

  return (
    <StyleProvider layer>
      <ConfigProvider
        locale={locale === "vi" ? viVN : enUS}
        theme={{
          algorithm: theme.defaultAlgorithm,
          token: {
            colorPrimary: "#024870",
            colorInfo: "#024870",
            colorLink: "#024870",
            colorLinkHover: "#013a5c",
            colorText: "#1e293b",
            colorTextSecondary: "#475569",
            colorBorder: "#94a3b8",
            fontSize: 16,
            controlHeight: 44,
            borderRadius: 10,
            fontFamily: "var(--font-be-vietnam-pro), -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
          },
          components: {
            Button: {
              controlHeight: 44,
              primaryShadow: "none",
              defaultShadow: "none",
              borderRadius: 10,
            },
            Card: {
              borderRadiusLG: 16,
            },
            Input: {
              controlHeight: 44,
              borderRadius: 10,
            },
            Select: {
              controlHeight: 44,
              borderRadius: 10,
            },
          },
        }}
      >
        <App>{children}</App>
      </ConfigProvider>
    </StyleProvider>
  );
}
