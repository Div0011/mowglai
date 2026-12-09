"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Copy, KeyRound, Shield, UserPlus } from "lucide-react";
import { CashflowSelect } from "@/components/cashflow/CashflowSelect";
import { CashflowShell } from "@/components/cashflow/CashflowShell";
import { COPY } from "@/lib/cashflow/i18n";
import {
    changeUserPassword,
    createAgentOrSubAdminAccount,
    toggleAccountActive,
} from "@/lib/cashflow/store";
import { useCashflowApp } from "@/lib/cashflow/useCashflowApp";

export default function CashflowAgentsPage() {
    const { state, setState, session, updateSession, ready } = useCashflowApp();
    const [fullName, setFullName] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [accountRole, setAccountRole] = useState<"AGENT" | "SUB_ADMIN">("AGENT");
    const [cellCode, setCellCode] = useState(session.cellCode || "NCR-01");
    const [selectedCustomers, setSelectedCustomers] = useState<string[]>([]);
    const [createdCreds, setCreatedCreds] = useState<{ username: string; password: string } | null>(
        null
    );
    const [curPass, setCurPass] = useState("");
    const [newPass, setNewPass] = useState("");
    const [passMsg, setPassMsg] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const t = COPY[session.lang];
    const isDark = session.theme === "dark";

    if (!ready || !state) {
        return (
            <CashflowShell session={session} onUpdateSession={updateSession} activeTab="agents">
                <div className="min-h-[60vh]" />
            </CashflowShell>
        );
    }

    const isAllowed = session.role === "ADMIN" || session.role === "SUB_ADMIN";

    const cardCls = isDark
        ? "border-white/10 bg-[#18191c]/85 backdrop-blur-xl"
        : "border-black/[0.08] bg-white/90 backdrop-blur-xl";
    const inputCls = isDark
        ? "border-white/10 bg-white/[0.05] text-[#e8eaed]"
        : "border-black/10 bg-white text-[#202124]";
    const mutedCls = isDark ? "text-[#9aa0a6]" : "text-[#5f6368]";

    if (!isAllowed) {
        return (
            <CashflowShell session={session} onUpdateSession={updateSession} activeTab="agents">
                <div className={`mx-auto max-w-md rounded-2xl border p-8 text-center ${cardCls}`}>
                    <Shield className={`mx-auto mb-3 h-8 w-8 ${mutedCls}`} />
                    <h1 className="text-lg font-semibold">Admin / Sub-Admin Only</h1>
                    <p className={`mt-1 text-sm ${mutedCls}`}>
                        Only Admin or Sub-Admin can create collection agent logins.
                    </p>
                </div>
            </CashflowShell>
        );
    }

    const activeCustomers = state.customers.filter(
        (c) =>
            c.clientStatus !== "SUPERSEDED" &&
            (session.role === "ADMIN" || c.cellCode === session.cellCode)
    );

    const toggleCustomerPick = (id: string) => {
        setSelectedCustomers((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
        );
    };

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        const targetRole = session.role === "ADMIN" ? accountRole : "AGENT";
        const targetCell = session.role === "ADMIN" ? cellCode : session.cellCode;

        const res = createAgentOrSubAdminAccount(state, {
            fullName,
            username,
            password,
            role: targetRole,
            cellCode: targetCell,
            rmName: session.userName,
            createdBy: session.userName,
            assignCustomerIds: selectedCustomers,
        });
        if (!res.ok) {
            setError(res.error);
            return;
        }
        setState(res.state);
        setCreatedCreds({ username: res.account.username, password });
        setFullName("");
        setUsername("");
        setPassword("");
        setSelectedCustomers([]);
    };

    const handleChangePassword = (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setPassMsg(null);
        const res = changeUserPassword(state, session.username || "admin", curPass, newPass);
        if (!res.ok) {
            setError(res.error);
            return;
        }
        setState(res.state);
        setCurPass("");
        setNewPass("");
        setPassMsg("Password updated.");
        setTimeout(() => setPassMsg(null), 3000);
    };

    const visibleUsers =
        session.role === "ADMIN"
            ? state.users
            : state.users.filter((u) => u.role === "AGENT" && u.cellCode === session.cellCode);

    return (
        <CashflowShell session={session} onUpdateSession={updateSession} activeTab="agents">
            <div className="mb-6">
                <h1 className="text-xl font-semibold sm:text-2xl">{t.agentsTitle}</h1>
                <p className={`mt-0.5 text-sm ${mutedCls}`}>{t.agentsSubtitle}</p>
            </div>

            {error && (
                <div
                    className={`mb-5 flex items-center gap-2 rounded-xl px-4 py-3 text-xs font-medium ${
                        isDark ? "bg-[#f28b82]/15 text-[#f28b82]" : "bg-[#fce8e6] text-[#c5221f]"
                    }`}
                >
                    <AlertCircle className="h-4 w-4" />
                    <span>{error}</span>
                </div>
            )}

            {createdCreds && (
                <div
                    className={`mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 ${
                        isDark
                            ? "border-[#81c995]/30 bg-[#81c995]/10 text-[#81c995]"
                            : "border-[#1e8e3e]/30 bg-[#e6f4ea] text-[#137333]"
                    }`}
                >
                    <div className="flex items-center gap-2 text-xs font-medium">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>
                            Login ID: <strong>{createdCreds.username}</strong> • Password:{" "}
                            <strong>{createdCreds.password}</strong>
                        </span>
                    </div>
                    <button
                        type="button"
                        onClick={() => {
                            navigator.clipboard?.writeText(
                                `Login ID: ${createdCreds.username}\nPassword: ${createdCreds.password}`
                            );
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-current/25 px-2.5 py-1 text-xs font-semibold"
                    >
                        <Copy className="h-3.5 w-3.5" />
                        Copy
                    </button>
                </div>
            )}

            <div className="grid gap-6 lg:grid-cols-12">
                {/* Create New Agent / Sub-Admin Form */}
                <form
                    onSubmit={handleCreate}
                    className={`space-y-3.5 rounded-2xl border p-5 lg:col-span-5 ${cardCls}`}
                >
                    <div className="flex items-center gap-2">
                        <UserPlus className={`h-5 w-5 ${isDark ? "text-[#8ab4f8]" : "text-[#1a73e8]"}`} />
                        <h2 className="text-base font-semibold">{t.createAgentTitle}</h2>
                    </div>

                    <input
                        type="text"
                        placeholder={t.fullName}
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className={`w-full rounded-xl border px-3.5 py-2.5 text-sm ${inputCls}`}
                        required
                    />

                    <div className="grid grid-cols-2 gap-3">
                        <input
                            type="text"
                            placeholder={t.loginUsername}
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className={`w-full rounded-xl border px-3.5 py-2.5 text-sm ${inputCls}`}
                            required
                        />
                        <input
                            type="text"
                            placeholder={t.setPassword}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className={`w-full rounded-xl border px-3.5 py-2.5 text-sm ${inputCls}`}
                            required
                        />
                    </div>

                    {session.role === "ADMIN" && (
                        <div className="grid grid-cols-2 gap-3">
                            <CashflowSelect
                                value={accountRole}
                                onChange={(v) => setAccountRole(v as "AGENT" | "SUB_ADMIN")}
                                isDark={isDark}
                                options={[
                                    { value: "AGENT", label: t.roleAgent },
                                    { value: "SUB_ADMIN", label: t.roleSubAdmin },
                                ]}
                            />
                            <CashflowSelect
                                value={cellCode}
                                onChange={setCellCode}
                                isDark={isDark}
                                options={state.cells.map((c) => ({
                                    value: c.code,
                                    label: c.code,
                                    sublabel: c.name,
                                }))}
                            />
                        </div>
                    )}

                    {/* Assign Customers directly */}
                    {accountRole === "AGENT" && activeCustomers.length > 0 && (
                        <div>
                            <p className={`mb-2 text-xs font-medium ${mutedCls}`}>
                                {t.assignCustomers}
                            </p>
                            <div className="max-h-40 space-y-1.5 overflow-y-auto pr-1">
                                {activeCustomers.map((c) => {
                                    const checked = selectedCustomers.includes(c.customerId);
                                    return (
                                        <button
                                            key={c.customerId}
                                            type="button"
                                            onClick={() => toggleCustomerPick(c.customerId)}
                                            className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition ${
                                                checked
                                                    ? isDark
                                                        ? "border-[#8ab4f8] bg-[#8ab4f8]/15"
                                                        : "border-[#1a73e8] bg-[#e8f0fe]"
                                                    : isDark
                                                      ? "border-white/10 bg-white/[0.03]"
                                                      : "border-black/10 bg-black/[0.02]"
                                            }`}
                                        >
                                            <span className="font-medium">{c.fullName}</span>
                                            <span className={mutedCls}>{c.customerId}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    <button
                        type="submit"
                        className={`w-full rounded-xl px-4 py-3 text-sm font-medium transition ${
                            isDark
                                ? "bg-[#8ab4f8] text-[#121212] hover:bg-[#aecbfa]"
                                : "bg-[#1a73e8] text-white hover:bg-[#1765cc]"
                        }`}
                    >
                        {t.createAccountBtn}
                    </button>
                </form>

                {/* Active Team Accounts */}
                <div className={`overflow-hidden rounded-2xl border lg:col-span-7 ${cardCls}`}>
                    <div
                        className={`border-b px-5 py-3.5 ${
                            isDark ? "border-white/10" : "border-black/[0.08]"
                        }`}
                    >
                        <h2 className="text-base font-semibold">{t.activeAccounts}</h2>
                    </div>

                    <div className="divide-y divide-inherit">
                        {visibleUsers.map((u) => (
                            <div
                                key={u.id}
                                className={`flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 ${
                                    !u.active ? "opacity-55" : ""
                                }`}
                            >
                                <div>
                                    <p className="text-sm font-medium">
                                        {u.fullName}{" "}
                                        <span className={`font-mono text-xs ${mutedCls}`}>
                                            (@{u.username})
                                        </span>
                                    </p>
                                    <p className={`text-xs ${mutedCls}`}>
                                        {u.role} • {u.cellCode}
                                    </p>
                                </div>

                                <div className="flex items-center gap-2">
                                    <span
                                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                                            u.active
                                                ? isDark
                                                    ? "bg-[#81c995]/15 text-[#81c995]"
                                                    : "bg-[#e6f4ea] text-[#137333]"
                                                : isDark
                                                  ? "bg-[#f28b82]/15 text-[#f28b82]"
                                                  : "bg-[#fce8e6] text-[#c5221f]"
                                        }`}
                                    >
                                        {u.active ? t.activeBadge : t.disabledBadge}
                                    </span>

                                    {u.role !== "ADMIN" &&
                                        (session.role === "ADMIN" || u.role === "AGENT") && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setState(
                                                        toggleAccountActive(
                                                            state,
                                                            u.id,
                                                            session.role,
                                                            session.cellCode
                                                        )
                                                    )
                                                }
                                                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                                                    u.active
                                                        ? isDark
                                                            ? "border-[#f28b82]/40 text-[#f28b82] hover:bg-[#f28b82]/10"
                                                            : "border-[#d93025]/40 text-[#c5221f] hover:bg-[#fce8e6]"
                                                        : isDark
                                                          ? "border-[#81c995]/40 text-[#81c995] hover:bg-[#81c995]/10"
                                                          : "border-[#1e8e3e]/40 text-[#137333] hover:bg-[#e6f4ea]"
                                                }`}
                                            >
                                                {u.active ? t.disableAccount : t.enableAccount}
                                            </button>
                                        )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Change My Password Card */}
            <form
                onSubmit={handleChangePassword}
                className={`mt-6 max-w-md space-y-3 rounded-2xl border p-5 ${cardCls}`}
            >
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <KeyRound className={`h-4 w-4 ${isDark ? "text-[#8ab4f8]" : "text-[#1a73e8]"}`} />
                        <h2 className="text-sm font-semibold">Change My Password ({session.username})</h2>
                    </div>
                    {passMsg && (
                        <span className="text-xs font-medium text-[#1e8e3e]">{passMsg}</span>
                    )}
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2">
                    <input
                        type="password"
                        placeholder="Current Password"
                        value={curPass}
                        onChange={(e) => setCurPass(e.target.value)}
                        className={`w-full rounded-xl border px-3 py-2 text-xs ${inputCls}`}
                        required
                    />
                    <input
                        type="password"
                        placeholder="New Password"
                        value={newPass}
                        onChange={(e) => setNewPass(e.target.value)}
                        className={`w-full rounded-xl border px-3 py-2 text-xs ${inputCls}`}
                        required
                    />
                </div>
                <button
                    type="submit"
                    className={`rounded-xl px-4 py-2 text-xs font-medium transition ${
                        isDark
                            ? "bg-white/10 text-white hover:bg-white/15"
                            : "bg-black/5 text-[#202124] hover:bg-black/10"
                    }`}
                >
                    Update Password
                </button>
            </form>
        </CashflowShell>
    );
}
