"use client";

import Link from "next/link";
import {
    BarChart3,
    Calculator,
    CalendarCheck,
    Globe,
    Landmark,
    LogOut,
    Moon,
    Sun,
    Users,
} from "lucide-react";
import { COPY, CashflowLang, CashflowSession, CashflowTheme } from "@/lib/cashflow/i18n";

interface CashflowShellProps {
    session: CashflowSession;
    onUpdateSession: (patch: Partial<CashflowSession>) => void;
    activeTab?: "daily" | "customers" | "loans" | "reports";
    showNav?: boolean;
    children: React.ReactNode;
}

export function CashflowShell({
    session,
    onUpdateSession,
    activeTab = "daily",
    showNav = true,
    children,
}: CashflowShellProps) {
    const t = COPY[session.lang];
    const isDark = session.theme === "dark";

    const toggleLang = () => {
        const next: CashflowLang = session.lang === "en" ? "hi" : "en";
        onUpdateSession({ lang: next });
    };

    const toggleTheme = () => {
        const next: CashflowTheme = session.theme === "light" ? "dark" : "light";
        onUpdateSession({ theme: next });
    };

    const roleLabel =
        session.role === "ADMIN"
            ? t.roleAdmin
            : session.role === "SUB_ADMIN"
              ? t.roleSubAdmin
              : t.roleAgent;

    const roleBadgeColors =
        session.role === "ADMIN"
            ? isDark
                ? "bg-[#8ab4f8]/15 text-[#8ab4f8]"
                : "bg-[#e8f0fe] text-[#1a73e8]"
            : session.role === "SUB_ADMIN"
              ? isDark
                  ? "bg-[#fdd663]/15 text-[#fdd663]"
                  : "bg-[#fef7e0] text-[#b06000]"
              : isDark
                ? "bg-[#81c995]/15 text-[#81c995]"
                : "bg-[#e6f4ea] text-[#137333]";

    const allNavItems = [
        {
            key: "daily" as const,
            href: "/automation/cashflow/daily",
            label: t.navDaily,
            icon: CalendarCheck,
            roles: ["ADMIN", "SUB_ADMIN", "AGENT"],
        },
        {
            key: "customers" as const,
            href: "/automation/cashflow/customers",
            label: t.navCustomers,
            icon: Users,
            roles: ["ADMIN", "SUB_ADMIN", "AGENT"],
        },
        {
            key: "loans" as const,
            href: "/automation/cashflow/loans",
            label: t.navLoans,
            icon: Calculator,
            roles: ["ADMIN", "AGENT"],
        },
        {
            key: "reports" as const,
            href: "/automation/cashflow/reports",
            label: t.navReports,
            icon: BarChart3,
            roles: ["ADMIN", "SUB_ADMIN"],
        },
    ];

    const navItems = allNavItems.filter((item) => item.roles.includes(session.role));

    return (
        <div
            className={`min-h-screen transition-colors ${
                isDark ? "bg-[#121212] text-[#e8eaed]" : "bg-[#f8f9fa] text-[#202124]"
            }`}
        >
            <header
                className={`sticky top-0 z-30 border-b ${
                    isDark ? "border-[#2d2e30] bg-[#1e1e1e]" : "border-[#dadce0] bg-white"
                }`}
            >
                <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
                    <Link
                        href={showNav ? "/automation/cashflow/daily" : "/automation"}
                        className="flex items-center gap-2.5"
                    >
                        <div
                            className={`flex h-9 w-9 items-center justify-center rounded-xl ${roleBadgeColors}`}
                        >
                            <Landmark className="h-5 w-5" />
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-base font-semibold tracking-tight">
                                {t.appTitle}
                            </span>
                            {showNav && (
                                <span
                                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${roleBadgeColors}`}
                                >
                                    {roleLabel}
                                </span>
                            )}
                        </div>
                    </Link>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={toggleLang}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                                isDark
                                    ? "border-[#3c4043] bg-[#292a2d] text-[#e8eaed] hover:bg-[#35363a]"
                                    : "border-[#dadce0] bg-white text-[#3c4043] hover:bg-[#f1f3f4]"
                            }`}
                        >
                            <Globe className="h-3.5 w-3.5" />
                            {session.lang === "en" ? "हिन्दी" : "English"}
                        </button>

                        <button
                            type="button"
                            onClick={toggleTheme}
                            className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition ${
                                isDark
                                    ? "border-[#3c4043] bg-[#292a2d] text-[#fdd663] hover:bg-[#35363a]"
                                    : "border-[#dadce0] bg-white text-[#5f6368] hover:bg-[#f1f3f4]"
                            }`}
                            title={isDark ? "Light Mode" : "Dark Mode"}
                        >
                            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                        </button>

                        {showNav ? (
                            <Link
                                href="/automation/cashflow"
                                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                                    isDark
                                        ? "border-[#3c4043] bg-[#292a2d] text-[#e8eaed] hover:bg-[#35363a]"
                                        : "border-[#dadce0] bg-white text-[#3c4043] hover:bg-[#f1f3f4]"
                                }`}
                            >
                                <span className="hidden sm:inline">{session.userName}</span>
                                <LogOut className="h-3.5 w-3.5" />
                            </Link>
                        ) : (
                            <Link
                                href="/automation"
                                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                                    isDark
                                        ? "border-[#3c4043] bg-[#292a2d] text-[#e8eaed] hover:bg-[#35363a]"
                                        : "border-[#dadce0] bg-white text-[#3c4043] hover:bg-[#f1f3f4]"
                                }`}
                            >
                                {t.backToHub}
                            </Link>
                        )}
                    </div>
                </div>

                {showNav && (
                    <div
                        className={`border-t ${
                            isDark ? "border-[#2d2e30]" : "border-[#e8eaed]"
                        }`}
                    >
                        <nav className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-4 sm:px-6">
                            {navItems.map((item) => {
                                const Icon = item.icon;
                                const isActive = activeTab === item.key;
                                return (
                                    <Link
                                        key={item.key}
                                        href={item.href}
                                        className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-medium transition sm:text-sm ${
                                            isActive
                                                ? isDark
                                                    ? "border-[#8ab4f8] text-[#8ab4f8]"
                                                    : "border-[#1a73e8] text-[#1a73e8]"
                                                : isDark
                                                  ? "border-transparent text-[#9aa0a6] hover:text-[#e8eaed]"
                                                  : "border-transparent text-[#5f6368] hover:text-[#202124]"
                                        }`}
                                    >
                                        <Icon className="h-4 w-4" />
                                        {item.label}
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>
                )}
            </header>

            <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6">{children}</main>
        </div>
    );
}
