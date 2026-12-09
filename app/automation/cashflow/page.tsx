"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, Eye, EyeOff, KeyRound, Lock } from "lucide-react";
import { CashflowShell } from "@/components/cashflow/CashflowShell";
import { COPY } from "@/lib/cashflow/i18n";
import { authenticateAccount } from "@/lib/cashflow/store";
import { useCashflowApp } from "@/lib/cashflow/useCashflowApp";

export default function CashflowSignInPage() {
    const router = useRouter();
    const { state, session, updateSession, ready } = useCashflowApp();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPass, setShowPass] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showDemo, setShowDemo] = useState(false);

    const t = COPY[session.lang];
    const isDark = session.theme === "dark";

    if (!ready || !state) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        const res = authenticateAccount(state, username, password);
        if (!res.ok) {
            setError(res.error);
            return;
        }
        const acc = res.account;
        updateSession({
            role: acc.role,
            username: acc.username,
            userName: acc.fullName,
            agentId: acc.agentId || state.agents[0]?.id || "agent-1",
            cellCode: acc.cellCode,
            loggedIn: true,
        });
        router.push("/automation/cashflow/daily");
    };

    const fillDemo = (u: string, p: string) => {
        setUsername(u);
        setPassword(p);
        setError(null);
    };

    const cardCls = isDark
        ? "border-white/10 bg-[#18191c]/85 backdrop-blur-xl"
        : "border-black/[0.08] bg-white/90 backdrop-blur-xl";
    const inputCls = isDark
        ? "border-white/10 bg-white/[0.05] text-[#e8eaed] placeholder:text-[#9aa0a6]"
        : "border-black/10 bg-white text-[#202124] placeholder:text-[#5f6368]";
    const mutedCls = isDark ? "text-[#9aa0a6]" : "text-[#5f6368]";

    return (
        <CashflowShell session={session} onUpdateSession={updateSession} showNav={false}>
            <div className="mx-auto mt-8 max-w-md sm:mt-14">
                <form
                    onSubmit={handleSubmit}
                    className={`rounded-3xl border p-6 shadow-sm sm:p-8 ${cardCls}`}
                >
                    <div className="mb-6 text-center">
                        <div
                            className={`mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl ${
                                isDark
                                    ? "bg-[#8ab4f8]/15 text-[#8ab4f8]"
                                    : "bg-[#e8f0fe] text-[#1a73e8]"
                            }`}
                        >
                            <Lock className="h-5 w-5" />
                        </div>
                        <h1 className="text-xl font-semibold tracking-tight">{t.loginTitle}</h1>
                        <p className={`mt-1 text-xs ${mutedCls}`}>{t.appSubtitle}</p>
                    </div>

                    {error && (
                        <div
                            className={`mb-4 flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-medium ${
                                isDark
                                    ? "bg-[#f28b82]/15 text-[#f28b82]"
                                    : "bg-[#fce8e6] text-[#c5221f]"
                            }`}
                        >
                            <AlertCircle className="h-4 w-4 shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    <div className="space-y-4">
                        <div>
                            <label className={`mb-1.5 block text-xs font-medium ${mutedCls}`}>
                                {t.usernameLabel}
                            </label>
                            <input
                                type="text"
                                autoComplete="username"
                                placeholder="admin / subadmin / vikram"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className={`w-full rounded-xl border px-3.5 py-3 text-sm outline-none transition focus:border-[#1a73e8] ${inputCls}`}
                                required
                            />
                        </div>

                        <div>
                            <label className={`mb-1.5 block text-xs font-medium ${mutedCls}`}>
                                {t.passwordLabel}
                            </label>
                            <div className="relative">
                                <input
                                    type={showPass ? "text" : "password"}
                                    autoComplete="current-password"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className={`w-full rounded-xl border px-3.5 py-3 pr-10 text-sm outline-none transition focus:border-[#1a73e8] ${inputCls}`}
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPass((p) => !p)}
                                    className={`absolute right-3 top-3 ${mutedCls}`}
                                >
                                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className={`mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-medium transition ${
                                isDark
                                    ? "bg-[#8ab4f8] text-[#121212] hover:bg-[#aecbfa]"
                                    : "bg-[#1a73e8] text-white hover:bg-[#1765cc]"
                            }`}
                        >
                            {t.signInNow}
                            <ArrowRight className="h-4 w-4" />
                        </button>
                    </div>

                    {/* Discreet Demo Credentials Helper */}
                    <div
                        className={`mt-6 border-t pt-4 ${
                            isDark ? "border-white/10" : "border-black/[0.08]"
                        }`}
                    >
                        <button
                            type="button"
                            onClick={() => setShowDemo((p) => !p)}
                            className={`flex w-full items-center justify-center gap-1.5 text-xs font-medium ${mutedCls} hover:opacity-80`}
                        >
                            <KeyRound className="h-3.5 w-3.5" />
                            {t.demoAccounts}
                        </button>

                        {showDemo && (
                            <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[11px]">
                                <button
                                    type="button"
                                    onClick={() => fillDemo("admin", "admin123")}
                                    className={`rounded-xl border p-2 transition ${
                                        isDark
                                            ? "border-white/10 bg-white/[0.04] hover:bg-white/[0.08]"
                                            : "border-black/10 bg-black/[0.02] hover:bg-black/[0.05]"
                                    }`}
                                >
                                    <p className="font-semibold">{t.roleAdmin}</p>
                                    <p className={mutedCls}>admin</p>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => fillDemo("subadmin", "sub123")}
                                    className={`rounded-xl border p-2 transition ${
                                        isDark
                                            ? "border-white/10 bg-white/[0.04] hover:bg-white/[0.08]"
                                            : "border-black/10 bg-black/[0.02] hover:bg-black/[0.05]"
                                    }`}
                                >
                                    <p className="font-semibold">{t.roleSubAdmin}</p>
                                    <p className={mutedCls}>subadmin</p>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => fillDemo("vikram", "agent123")}
                                    className={`rounded-xl border p-2 transition ${
                                        isDark
                                            ? "border-white/10 bg-white/[0.04] hover:bg-white/[0.08]"
                                            : "border-black/10 bg-black/[0.02] hover:bg-black/[0.05]"
                                    }`}
                                >
                                    <p className="font-semibold">{t.roleAgent}</p>
                                    <p className={mutedCls}>vikram</p>
                                </button>
                            </div>
                        )}
                    </div>
                </form>
            </div>
        </CashflowShell>
    );
}
