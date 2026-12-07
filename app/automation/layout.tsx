import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Automation Hub & Micro-Lending Cash Flow System",
    description:
        "Explore Mowglai's live AI automation tools: the Outreach Automation Dashboard and the bilingual (English/Hindi) Micro-Lending Cash Flow Register with Admin, Sub-Admin, and Field Agent dashboards.",
    alternates: {
        canonical: "https://mowglai.com/automation/",
    },
    openGraph: {
        title: "Mowglai Automation Hub & Micro-Lending Cash Flow System",
        description:
            "Live AI outreach automation and bilingual Micro-Lending Cash Flow Register built by Mowglai (mowglai.com).",
        url: "https://mowglai.com/automation/",
    },
};

export default function AutomationLayout({ children }: { children: React.ReactNode }) {
    return children;
}
