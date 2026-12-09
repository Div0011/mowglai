import type { Metadata, Viewport } from "next";
import { CashflowThemeBackdrop } from "@/components/cashflow/CashflowThemeBackdrop";

export const metadata: Metadata = {
    title: {
        default: "CashFlow — Daily Cash & Lending Register",
        template: "%s | CashFlow",
    },
    description:
        "Standalone CashFlow app for daily cash collections, customer KYC with photo verification, EMI calculation, and live branch oversight.",
    manifest: "/cashflow-manifest.webmanifest",
    applicationName: "CashFlow",
    appleWebApp: {
        capable: true,
        title: "CashFlow",
        statusBarStyle: "default",
    },
    icons: {
        icon: [{ url: "/cashflow-icon.svg", type: "image/svg+xml" }],
        apple: [{ url: "/cashflow-icon.svg", type: "image/svg+xml" }],
    },
    alternates: {
        canonical: "https://mowglai.com/automation/cashflow/",
    },
};

export const viewport: Viewport = {
    themeColor: [
        { media: "(prefers-color-scheme: light)", color: "#1a73e8" },
        { media: "(prefers-color-scheme: dark)", color: "#111214" },
    ],
};

export default function CashflowLayout({ children }: { children: React.ReactNode }) {
    return <CashflowThemeBackdrop>{children}</CashflowThemeBackdrop>;
}
