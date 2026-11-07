import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import { NextIntlClientProvider, useLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Providers } from "./providers";
import { AppShell } from "@/components/layout/AppShell";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  display: "swap",
  variable: "--font-be-vietnam-pro",
});

export async function generateMetadata(): Promise<Metadata> {
  const translate = await getTranslations("ui");
  return {
    title: translate("regiveCircularGivingCharityPlatform_283"),
    description: translate("regiveConnectsDonorsVolunteersAndBeneficiariesThroughATransparent_284"),
  };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = useLocale();

  return (
    <html lang={locale} className={`${beVietnamPro.variable} h-full antialiased`}>
      <head><style>{'@layer theme, base, antd, components, utilities;'}</style></head>
      <body className="min-h-dvh flex flex-col bg-bg-main text-n-s800">
        <AntdRegistry>
          <NextIntlClientProvider>
            <Providers>
              <AppShell>{children}</AppShell>
            </Providers>
          </NextIntlClientProvider>
        </AntdRegistry>
      </body>
    </html>
  );
}
