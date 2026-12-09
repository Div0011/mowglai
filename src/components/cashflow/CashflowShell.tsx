"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
    BarChart3,
    Bell,
    BellRing,
    CalendarCheck,
    Globe,
    Landmark,
    LogOut,
    Moon,
    Smartphone,
    Sun,
    UserCog,
    Users,
    Wifi,
    WifiOff,
    X,
} from "lucide-react";
import { COPY, CashflowLang, CashflowSession, CashflowTheme } from "@/lib/cashflow/i18n";
import {
    CashflowState,
    flushOfflineSync,
    loadCashflowState,
    markNotificationsRead,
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
    const [notifOpen, setNotifOpen] = useState(false);
    const [liveState, setLiveState] = useState<CashflowState | null>(null);
    const [pushPerm, setPushPerm] = useState<NotificationPermission | "unsupported">("default");

    useEffect(() => {
        setLiveState(loadCashflowState());
        if (typeof window !== "undefined" && "Notification" in window) {
            setPushPerm(Notification.permission);
        } else {
            setPushPerm("unsupported");
        }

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
        onUpdateSession({ theme: next });
    };

    const handleInstall = async () => {
        if (!installPrompt) return;
        await installPrompt.prompt();
        await installPrompt.userChoice;
        setInstallPrompt(null);
    };

    const handleEnablePush = async () => {
        if (typeof window === "undefined" || !("Notification" in window)) return;
        const perm = await Notification.requestPermission();
        setPushPerm(perm);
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

    const rawNotifications = liveState?.notifications || [];
    const notifications =
        session.role === "SUB_ADMIN"
            ? rawNotifications.filter((n) => n.cellCode === session.cellCode)
            : rawNotifications;
    const unreadCount = notifications.filter((n) => !n.read).length;
    const canSeeOwnerBell = showNav && (session.role === "ADMIN" || session.role === "SUB_ADMIN");

    return (
        <div
            className={`min-h-screen transition-colors duration-300 ${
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
                        {/* Network Status Pill */}
                        <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                                netStatus === "offline"
                                    ? isDark
                                        ? "bg-[#f28b82]/15 text-[#f28b82]"
                                        : "bg-[#fce8e6] text-[#c5221f]"
                                    : netStatus === "low"
                                      ? isDark
                                          ? "bg-[#fdd663]/15 text-[#fdd663]"
                                          : "bg-[#fef7e0] text-[#b06000]"
                                      : isDark
                                        ? "bg-[#81c995]/15 text-[#81c995]"
                                        : "bg-[#e6f4ea] text-[#137333]"
                            }`}
                            title={
                                netStatus === "offline"
                                    ? t.offlineLabel
                                    : netStatus === "low"
                                      ? t.lowNetworkLabel
                                      : t.onlineLabel
                            }
                        >
                            {netStatus === "offline" ? (
                                <WifiOff className="h-3 w-3" />
                            ) : (
                                <Wifi className="h-3 w-3" />
                            )}
                            <span className="hidden sm:inline">
                                {netStatus === "offline"
                                    ? t.offlineLabel
                                    : netStatus === "low"
                                      ? t.lowNetworkLabel
                                      : t.onlineLabel}
                            </span>
                            {(liveState?.pendingSyncCount || 0) > 0 && (
                                <span className="ml-0.5 font-semibold">
                                    ({liveState?.pendingSyncCount})
                                </span>
                            )}
                        </span>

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

                        {/* Native Mobile/Desktop Push Alerts Enable Button */}
                        {showNav && pushPerm === "default" && (
                            <button
                                type="button"
                                onClick={handleEnablePush}
                                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-xs font-medium transition ${
                                    isDark
                                        ? "border-white/10 bg-white/[0.05] text-[#fdd663] hover:bg-white/[0.1]"
                                        : "border-black/10 bg-white text-[#b06000] hover:bg-black/[0.04]"
                                }`}
                                title={t.enableMobileAlerts}
                            >
                                <BellRing className="h-3.5 w-3.5" />
                                <span className="hidden lg:inline">{t.enableMobileAlerts}</span>
                            </button>
                        )}

                        {/* Owner / Sub-Admin Live Receipts Bell */}
                        {canSeeOwnerBell && (
                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => {
                                        const nextOpen = !notifOpen;
                                        setNotifOpen(nextOpen);
                                        const latest = loadCashflowState();
                                        setLiveState(latest);
                                    }}
                                    className={`relative inline-flex h-8 w-8 items-center justify-center rounded-full border transition ${
                                        isDark
                                            ? "border-white/10 bg-white/[0.05] hover:bg-white/[0.1]"
                                            : "border-black/10 bg-white hover:bg-black/[0.04]"
                                    }`}
                                    title={t.ownerReceipts}
                                >
                                    <Bell className="h-4 w-4" />
                                    {unreadCount > 0 && (
                                        <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#d93025] px-1 text-[10px] font-bold text-white">
                                            {unreadCount > 9 ? "9+" : unreadCount}
                                        </span>
                                    )}
                                </button>

                                <AnimatePresence>
                                    {notifOpen && (
                                        <>
                                            {/* Click-outside backdrop */}
                                            <motion.div
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                exit={{ opacity: 0 }}
                                                onClick={() => setNotifOpen(false)}
                                                className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] sm:bg-transparent sm:backdrop-blur-none"
                                            />
                                            <motion.div
                                                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                                                transition={{ duration: 0.16 }}
                                                className={`fixed inset-x-3 top-16 z-50 overflow-hidden rounded-2xl border shadow-2xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-96 ${
                                                    isDark
                                                        ? "border-white/15 bg-[#1a1b1e] text-[#e8eaed]"
                                                        : "border-black/10 bg-white text-[#202124]"
                                                }`}
                                            >
                                                <div
                                                    className={`flex items-center justify-between gap-2 border-b px-4 py-3 ${
                                                        isDark ? "border-white/10" : "border-black/10"
                                                    }`}
                                                >
                                                    <span className="text-xs font-semibold">
                                                        {t.ownerReceipts}
                                                    </span>
                                                    <div className="flex items-center gap-3">
                                                        {unreadCount > 0 && liveState && (
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setLiveState(
                                                                        markNotificationsRead(liveState)
                                                                    )
                                                                }
                                                                className={`text-[11px] font-medium ${
                                                                    isDark
                                                                        ? "text-[#8ab4f8]"
                                                                        : "text-[#1a73e8]"
                                                                }`}
                                                            >
                                                                {t.markAllRead}
                                                            </button>
                                                        )}
                                                        <button
                                                            type="button"
                                                            onClick={() => setNotifOpen(false)}
                                                            className="rounded-full p-1 opacity-70 hover:opacity-100"
                                                            aria-label="Close notifications"
                                                        >
                                                            <X className="h-3.5 w-3.5" />
                                                        </button>
                                                    </div>
                                                </div>
                                                <div className="max-h-[65vh] divide-y divide-inherit overflow-y-auto sm:max-h-80">
                                                    {notifications.length === 0 ? (
                                                        <p className="p-5 text-center text-xs opacity-60">
                                                            {t.noNotifications}
                                                        </p>
                                                    ) : (
                                                        notifications.slice(0, 15).map((n) => (
                                                            <Link
                                                                key={n.id}
                                                                href={
                                                                    n.customerId
                                                                        ? `/automation/cashflow/profile?id=${encodeURIComponent(n.customerId)}`
                                                                        : "/automation/cashflow/daily"
                                                                }
                                                                onClick={() => setNotifOpen(false)}
                                                                className={`block px-4 py-3 text-xs transition ${
                                                                    isDark
                                                                        ? "hover:bg-white/[0.06]"
                                                                        : "hover:bg-black/[0.03]"
                                                                }`}
                                                            >
                                                                <div className="flex items-start justify-between gap-2">
                                                                    <p className="font-medium leading-snug">
                                                                        {n.title}
                                                                    </p>
                                                                    {!n.read && (
                                                                        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#1a73e8]" />
                                                                    )}
                                                                </div>
                                                                <p className="mt-1 text-[11px] leading-relaxed opacity-75">
                                                                    {n.detail}
                                                                </p>
                                                                <p className="mt-1 text-[10px] opacity-50">
                                                                    {new Date(n.createdAt).toLocaleString(
                                                                        "en-IN",
                                                                        {
                                                                            day: "2-digit",
                                                                            month: "short",
                                                                            hour: "2-digit",
                                                                            minute: "2-digit",
                                                                        }
                                                                    )}
                                                                </p>
                                                            </Link>
                                                        ))
                                                    )}
                                                </div>
                                            </motion.div>
                                        </>
                                    )}
                                </AnimatePresence>
                            </div>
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

                        {showNav ? (
                            <Link
                                href="/automation/cashflow"
                                className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition ${
                                    isDark
                                        ? "border-white/10 bg-white/[0.05] hover:bg-white/[0.1]"
                                        : "border-black/10 bg-white hover:bg-black/[0.04]"
                                }`}
                                title={t.signOut}
                            >
                                <LogOut className="h-3.5 w-3.5" />
                            </Link>
                        ) : (
                            <Link
                                href="/automation"
                                className={`inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                                    isDark
                                        ? "border-white/10 bg-white/[0.05] hover:bg-white/[0.1]"
                                        : "border-black/10 bg-white hover:bg-black/[0.04]"
                                }`}
                            >
                                {t.backToHub}
                            </Link>
                        )}
                    </div>
                </div>
            </header>

            {/* Smooth Animated Page Content */}
            <motion.main
                key={activeTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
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
