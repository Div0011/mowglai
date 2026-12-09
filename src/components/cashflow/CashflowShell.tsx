"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
    BarChart3,
    CalendarCheck,
    Globe,
    LogOut,
    Moon,
    Smartphone,
    Sun,
    UserCog,
    Users,
} from "lucide-react";
import { COPY, CashflowLang, CashflowSession, CashflowTheme } from "@/lib/cashflow/i18n";
import {
    CashflowState,
    flushOfflineSync,
    loadCashflowState,
    subscribeCashflowSync,
} from "@/lib/cashflow/store";

interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

interface CashflowShellProps {
    session: CashflowSession;
    onUpdateSession: (patch: Partial<CashflowSession>) => void;
    activeTab?: "daily" | "customers" | "loans" | "agents" | "reports";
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

    const [netStatus, setNetStatus] = useState<"online" | "low" | "offline">("online");
    const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
    const [liveState, setLiveState] = useState<CashflowState | null>(null);

    useEffect(() => {
        if (typeof document !== "undefined") {
            document.body.style.backgroundColor = isDark ? "#111214" : "#f4f6f9";
        }
    }, [isDark]);

    useEffect(() => {
        setLiveState(loadCashflowState());

        // Ensure browser PWA manifest & favicon always point to standalone CashFlow
        if (typeof document !== "undefined") {
            document.title = "CashFlow — Daily Cash & Lending Register";
            const manifestLink = document.querySelector('link[rel="manifest"]');
            if (manifestLink) {
                manifestLink.setAttribute("href", "/cashflow-manifest.webmanifest");
            }
            const iconLinks = document.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"]');
            iconLinks.forEach((el) => el.setAttribute("href", "/cashflow-icon.svg"));
        }

        // Ask for notification permission immediately on page open (and on first tap if browser requires gesture)
        const askNotifPermission = () => {
            if (typeof window !== "undefined" && "Notification" in window) {
                if (Notification.permission === "default") {
                    Notification.requestPermission().catch(() => {});
                }
            }
        };
        askNotifPermission();
        window.addEventListener("pointerdown", askNotifPermission, { once: true });

        const checkNetwork = () => {
            if (!navigator.onLine) {
                setNetStatus("offline");
                return;
            }
            const nav = navigator as Navigator & {
                connection?: { effectiveType?: string };
            };
            const eff = nav.connection?.effectiveType;
            if (eff === "slow-2g" || eff === "2g") {
                setNetStatus("low");
            } else {
                setNetStatus("online");
                const current = loadCashflowState();
                if (current.pendingSyncCount > 0) {
                    setLiveState(flushOfflineSync(current));
                }
            }
        };

        checkNetwork();
        window.addEventListener("online", checkNetwork);
        window.addEventListener("offline", checkNetwork);

        const onInstallPrompt = (e: Event) => {
            e.preventDefault();
            setInstallPrompt(e as BeforeInstallPromptEvent);
        };
        window.addEventListener("beforeinstallprompt", onInstallPrompt);
        const unsubSync = subscribeCashflowSync((updated) => setLiveState(updated));

        return () => {
            window.removeEventListener("pointerdown", askNotifPermission);
            window.removeEventListener("online", checkNetwork);
            window.removeEventListener("offline", checkNetwork);
            window.removeEventListener("beforeinstallprompt", onInstallPrompt);
            unsubSync();
        };
    }, []);

    const toggleLang = () => {
        const next: CashflowLang = session.lang === "en" ? "hi" : "en";
        onUpdateSession({ lang: next });
    };

    const toggleTheme = () => {
        const next: CashflowTheme = session.theme === "light" ? "dark" : "light";
        if (typeof document !== "undefined") {
            document.body.style.backgroundColor = next === "dark" ? "#111214" : "#f4f6f9";
        }
        onUpdateSession({ theme: next });
    };

    const handleInstall = async () => {
        if (!installPrompt) return;
        await installPrompt.prompt();
        await installPrompt.userChoice;
        setInstallPrompt(null);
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
            key: "agents" as const,
            href: "/automation/cashflow/agents",
            label: t.navAgents,
            icon: UserCog,
            roles: ["ADMIN", "SUB_ADMIN"],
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
            className={`min-h-screen w-full overflow-x-hidden transition-colors duration-300 ${
                isDark ? "bg-[#111214] text-[#e8eaed]" : "bg-[#f4f6f9] text-[#202124]"
            } ${showNav ? "pb-24 md:pb-10" : "pb-10"}`}
        >
            {/* Frosted Glass Top Header (Desktop Nav + Status Controls) */}
            <header
                className={`sticky top-0 z-30 border-b backdrop-blur-xl transition-colors ${
                    isDark
                        ? "border-white/10 bg-[#18191c]/80"
                        : "border-black/[0.08] bg-white/80"
                }`}
            >
                <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
                    {/* Brand + Role */}
                    <Link
                        href={showNav ? "/automation/cashflow/daily" : "/automation/cashflow"}
                        className="flex items-center gap-2.5"
                    >
                        <img
                            src="/cashflow-icon.svg"
                            alt="CashFlow"
                            className="h-9 w-9 rounded-xl shadow-sm"
                        />
                        <div className="flex items-center gap-2">
                            <span className="text-base font-semibold tracking-tight">
                                {t.appTitle}
                            </span>
                            {showNav && (
                                <span
                                    className={`hidden rounded-full px-2.5 py-0.5 text-[11px] font-medium sm:inline-block ${roleBadgeColors}`}
                                >
                                    {roleLabel}
                                </span>
                            )}
                        </div>
                    </Link>

                    {/* Desktop Glass Pill Menu (Laptop / Desktop Only) */}
                    {showNav && (
                        <nav
                            className={`hidden items-center gap-1 rounded-full border p-1 backdrop-blur-md md:flex ${
                                isDark
                                    ? "border-white/10 bg-white/[0.04]"
                                    : "border-black/[0.08] bg-black/[0.03]"
                            }`}
                        >
                            {navItems.map((item) => {
                                const Icon = item.icon;
                                const isActive = activeTab === item.key;
                                return (
                                    <Link
                                        key={item.key}
                                        href={item.href}
                                        className={`relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                                            isActive
                                                ? isDark
                                                    ? "text-[#121212]"
                                                    : "text-white"
                                                : isDark
                                                  ? "text-[#9aa0a6] hover:text-white"
                                                  : "text-[#5f6368] hover:text-[#202124]"
                                        }`}
                                    >
                                        {isActive && (
                                            <motion.span
                                                layoutId="desktopNavPill"
                                                transition={{
                                                    type: "spring",
                                                    stiffness: 420,
                                                    damping: 32,
                                                }}
                                                className={`absolute inset-0 rounded-full ${
                                                    isDark ? "bg-[#8ab4f8]" : "bg-[#1a73e8]"
                                                }`}
                                            />
                                        )}
                                        <Icon className="relative z-10 h-3.5 w-3.5" />
                                        <span className="relative z-10">{item.label}</span>
                                    </Link>
                                );
                            })}
                        </nav>
                    )}

                    {/* Right Utility Controls */}
                    <div className="flex items-center gap-1.5">
                        {/* PWA Install Button when available */}
                        {installPrompt && (
                            <button
                                type="button"
                                onClick={handleInstall}
                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-medium transition ${
                                    isDark
                                        ? "bg-[#8ab4f8]/20 text-[#8ab4f8] hover:bg-[#8ab4f8]/30"
                                        : "bg-[#e8f0fe] text-[#1a73e8] hover:bg-[#d2e3fc]"
                                }`}
                            >
                                <Smartphone className="h-3.5 w-3.5" />
                                <span className="hidden sm:inline">{t.installApp}</span>
                            </button>
                        )}

                        {/* EN / HI Toggle */}
                        <button
                            type="button"
                            onClick={toggleLang}
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-xs font-medium transition ${
                                isDark
                                    ? "border-white/10 bg-white/[0.05] hover:bg-white/[0.1]"
                                    : "border-black/10 bg-white hover:bg-black/[0.04]"
                            }`}
                        >
                            <Globe className="h-3.5 w-3.5" />
                            <span>{session.lang === "en" ? "हिन्दी" : "EN"}</span>
                        </button>

                        {/* Light / Dark Toggle */}
                        <button
                            type="button"
                            onClick={toggleTheme}
                            className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition ${
                                isDark
                                    ? "border-white/10 bg-white/[0.05] text-[#fdd663] hover:bg-white/[0.1]"
                                    : "border-black/10 bg-white text-[#5f6368] hover:bg-black/[0.04]"
                            }`}
                        >
                            <motion.span
                                key={session.theme}
                                initial={{ rotate: -45, opacity: 0, scale: 0.7 }}
                                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                                transition={{ duration: 0.2 }}
                            >
                                {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                            </motion.span>
                        </button>

                        {showNav && (
                            <Link
                                href="/automation/cashflow"
                                onClick={() => onUpdateSession({ loggedIn: false })}
                                className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition ${
                                    isDark
                                        ? "border-white/10 bg-white/[0.05] hover:bg-white/[0.1]"
                                        : "border-black/10 bg-white hover:bg-black/[0.04]"
                                }`}
                                title={t.signOut}
                            >
                                <LogOut className="h-3.5 w-3.5" />
                            </Link>
                        )}
                    </div>
                </div>
            </header>

            {netStatus === "offline" && (
                <div
                    className={`px-4 py-1.5 text-center text-xs font-medium ${
                        isDark ? "bg-[#f28b82]/15 text-[#f28b82]" : "bg-[#fce8e6] text-[#c5221f]"
                    }`}
                >
                    {t.offlineLabel}
                    {(liveState?.pendingSyncCount || 0) > 0
                        ? ` (${liveState?.pendingSyncCount} ${t.pendingSync})`
                        : ""}
                </div>
            )}

            {/* Smooth Animated Page Content */}
            <motion.main
                key={activeTab}
                initial={{ opacity: 0.9, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.14, ease: "easeOut" }}
                className="mx-auto max-w-5xl px-4 py-6 sm:px-6"
            >
                {children}
            </motion.main>

            {/* Mobile Frosted Glass Bottom Navigation Bar */}
            {showNav && (
                <nav
                    className={`fixed bottom-3 left-3 right-3 z-40 flex items-center justify-around rounded-2xl border p-1.5 shadow-xl backdrop-blur-xl md:hidden ${
                        isDark
                            ? "border-white/15 bg-[#18191c]/85"
                            : "border-black/10 bg-white/85"
                    }`}
                    style={{ paddingBottom: "max(0.375rem, env(safe-area-inset-bottom))" }}
                >
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = activeTab === item.key;
                        return (
                            <Link
                                key={item.key}
                                href={item.href}
                                className={`relative flex flex-1 flex-col items-center justify-center gap-0.5 rounded-xl py-2 text-[10px] font-medium transition-colors ${
                                    isActive
                                        ? isDark
                                            ? "text-[#8ab4f8]"
                                            : "text-[#1a73e8]"
                                        : isDark
                                          ? "text-[#9aa0a6]"
                                          : "text-[#5f6368]"
                                }`}
                            >
                                {isActive && (
                                    <motion.span
                                        layoutId="mobileNavPill"
                                        transition={{
                                            type: "spring",
                                            stiffness: 420,
                                            damping: 32,
                                        }}
                                        className={`absolute inset-0 rounded-xl ${
                                            isDark ? "bg-[#8ab4f8]/15" : "bg-[#e8f0fe]"
                                        }`}
                                    />
                                )}
                                <Icon className="relative z-10 h-4 w-4" />
                                <span className="relative z-10 truncate">{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>
            )}
        </div>
    );
}
