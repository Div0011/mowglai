"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, Lock, ShieldAlert, UserPlus } from "lucide-react";
import { CashflowShell } from "@/components/cashflow/CashflowShell";
import { COPY } from "@/lib/cashflow/i18n";
import {
    CashflowCustomer,
    ClientStatus,
    createImmutableCustomer,
    saveCashflowState,
} from "@/lib/cashflow/store";
import { useCashflowApp } from "@/lib/cashflow/useCashflowApp";

export default function CashflowCustomersPage() {
    const { state, setState, session, updateSession, ready } = useCashflowApp();
    const [fullName, setFullName] = useState("");
    const [aadhaarRaw, setAadhaarRaw] = useState("");
    const [email, setEmail] = useState("");
    const [address, setAddress] = useState("");
    const [cellCode, setCellCode] = useState("NCR-01");
    const [rmName, setRmName] = useState("Aarav Mehta");
    const [agentId, setAgentId] = useState("agent-1");
    const [supersedeId, setSupersedeId] = useState<string | undefined>(undefined);
    const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

    const t = COPY[session.lang];
    const isDark = session.theme === "dark";

    if (!ready || !state) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const res = createImmutableCustomer(state, {
            fullName,
            aadhaarRaw,
            email,
            address,
            cellCode,
            rmName,
            allocatedAgentId: agentId,
            parentCustomerId: supersedeId,
        });
        if (!res.ok) {
            setNotice({ ok: false, text: res.error });
            return;
        }
        setState(res.state);
        setNotice({ ok: true, text: res.customer.customerId });
        setFullName("");
        setAadhaarRaw("");
        setEmail("");
        setAddress("");
        setSupersedeId(undefined);
    };

    const handleStartVoid = (c: CashflowCustomer) => {
        setSupersedeId(c.customerId);
        setFullName(c.fullName);
        setEmail(c.email);
        setAddress(c.address);
        setCellCode(c.cellCode);
        setRmName(c.rmName);
        setAgentId(c.allocatedAgentId);
        setAadhaarRaw("");
    };

    const handleStatusChange = (customerId: string, status: ClientStatus) => {
        const next = {
            ...state,
            customers: state.customers.map((c) =>
                c.customerId === customerId ? { ...c, clientStatus: status } : c
            ),
        };
        saveCashflowState(next);
        setState(next);
    };

    const cardCls = isDark ? "border-[#2d2e30] bg-[#1e1e1e]" : "border-[#dadce0] bg-white";
    const inputCls = isDark
        ? "border-[#3c4043] bg-[#292a2d] text-[#e8eaed]"
        : "border-[#dadce0] bg-white text-[#202124]";
    const mutedCls = isDark ? "text-[#9aa0a6]" : "text-[#5f6368]";

    return (
        <CashflowShell session={session} onUpdateSession={updateSession} activeTab="customers">
            <div className="mb-6">
                <h1 className="text-xl font-semibold sm:text-2xl">{t.customersTitle}</h1>
                <p className={`mt-0.5 text-sm ${mutedCls}`}>{t.customersSubtitle}</p>
            </div>

            {notice && (
                <div
                    className={`mb-5 flex items-center gap-2 rounded-xl px-4 py-3 text-xs font-medium ${
                        notice.ok
                            ? isDark
                                ? "bg-[#81c995]/15 text-[#81c995]"
                                : "bg-[#e6f4ea] text-[#137333]"
                            : isDark
                              ? "bg-[#f28b82]/15 text-[#f28b82]"
                              : "bg-[#fce8e6] text-[#c5221f]"
                    }`}
                >
                    {notice.ok ? <CheckCircle2 className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
                    <span>{notice.text}</span>
                </div>
            )}

            <div className="grid gap-6 lg:grid-cols-12">
                {/* Onboarding Form */}
                <form
                    onSubmit={handleSubmit}
                    className={`space-y-3 rounded-2xl border p-5 lg:col-span-5 ${cardCls}`}
                >
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <UserPlus className={`h-5 w-5 ${isDark ? "text-[#8ab4f8]" : "text-[#1a73e8]"}`} />
                            <h2 className="text-base font-semibold">{t.addCustomer}</h2>
                        </div>
                        <Lock className={`h-4 w-4 ${mutedCls}`} />
                    </div>

                    {supersedeId && (
                        <div
                            className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs ${
                                isDark
                                    ? "bg-[#fdd663]/15 text-[#fdd663]"
                                    : "bg-[#fef7e0] text-[#b06000]"
                            }`}
                        >
                            <span>{supersedeId}</span>
                            <button
                                type="button"
                                onClick={() => setSupersedeId(undefined)}
                                className="underline"
                            >
                                ×
                            </button>
                        </div>
                    )}

                    <input
                        type="text"
                        placeholder={t.fullName}
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className={`w-full rounded-xl border px-3.5 py-2.5 text-sm ${inputCls}`}
                        required
                    />
                    <input
                        type="text"
                        placeholder={t.aadhaar}
                        maxLength={14}
                        value={aadhaarRaw}
                        onChange={(e) => setAadhaarRaw(e.target.value)}
                        className={`w-full rounded-xl border px-3.5 py-2.5 text-sm ${inputCls}`}
                        required
                    />
                    <input
                        type="email"
                        placeholder={t.email}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className={`w-full rounded-xl border px-3.5 py-2.5 text-sm ${inputCls}`}
                        required
                    />
                    <input
                        type="text"
                        placeholder={t.address}
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className={`w-full rounded-xl border px-3.5 py-2.5 text-sm ${inputCls}`}
                        required
                    />
                    <div className="grid grid-cols-2 gap-3">
                        <select
                            value={cellCode}
                            onChange={(e) => setCellCode(e.target.value)}
                            className={`rounded-xl border px-3 py-2.5 text-xs ${inputCls}`}
                        >
                            {state.cells.map((c) => (
                                <option key={c.id} value={c.code}>
                                    {c.code}
                                </option>
                            ))}
                        </select>
                        <select
                            value={agentId}
                            onChange={(e) => setAgentId(e.target.value)}
                            className={`rounded-xl border px-3 py-2.5 text-xs ${inputCls}`}
                        >
                            {state.agents.map((a) => (
                                <option key={a.id} value={a.id}>
                                    {a.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <input
                        type="text"
                        placeholder={t.rmName}
                        value={rmName}
                        onChange={(e) => setRmName(e.target.value)}
                        className={`w-full rounded-xl border px-3.5 py-2.5 text-sm ${inputCls}`}
                    />

                    <button
                        type="submit"
                        className={`w-full rounded-xl px-4 py-3 text-sm font-medium transition ${
                            isDark
                                ? "bg-[#8ab4f8] text-[#202124] hover:bg-[#aecbfa]"
                                : "bg-[#1a73e8] text-white hover:bg-[#1765cc]"
                        }`}
                    >
                        {supersedeId ? t.reissueIdBtn : t.createIdBtn}
                    </button>
                </form>

                {/* Customer Directory */}
                <div className={`overflow-hidden rounded-2xl border lg:col-span-7 ${cardCls}`}>
                    <div
                        className={`border-b px-5 py-3.5 ${
                            isDark ? "border-[#2d2e30]" : "border-[#e8eaed]"
                        }`}
                    >
                        <h2 className="text-base font-semibold">{t.customerList}</h2>
                    </div>

                    <div className="divide-y divide-inherit">
                        {state.customers.map((c) => {
                            const voided = c.clientStatus === "SUPERSEDED";
                            return (
                                <div
                                    key={c.customerId}
                                    className={`flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 ${
                                        voided ? "opacity-50" : ""
                                    }`}
                                >
                                    <Link
                                        href={`/automation/cashflow/profile?id=${encodeURIComponent(c.customerId)}`}
                                        className="hover:underline"
                                    >
                                        <p className="text-sm font-medium">
                                            {c.fullName}{" "}
                                            <span
                                                className={`ml-1 font-mono text-xs ${
                                                    isDark ? "text-[#8ab4f8]" : "text-[#1a73e8]"
                                                }`}
                                            >
                                                {c.customerId}
                                            </span>
                                        </p>
                                        <p className={`text-xs ${mutedCls}`}>
                                            {c.aadhaarMasked} • {c.email} • {c.cellCode}
                                        </p>
                                        <p className={`text-xs ${mutedCls}`}>{c.address}</p>
                                    </Link>

                                    <div className="flex items-center gap-2">
                                        {!voided ? (
                                            <>
                                                <select
                                                    value={c.clientStatus}
                                                    onChange={(e) =>
                                                        handleStatusChange(
                                                            c.customerId,
                                                            e.target.value as ClientStatus
                                                        )
                                                    }
                                                    className={`rounded-lg border px-2.5 py-1 text-xs ${inputCls}`}
                                                >
                                                    <option value="ACTIVE">ACTIVE</option>
                                                    <option value="OVERDUE">OVERDUE</option>
                                                    <option value="SETTLED">SETTLED</option>
                                                </select>
                                                <button
                                                    type="button"
                                                    onClick={() => handleStartVoid(c)}
                                                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium ${
                                                        isDark
                                                            ? "border-[#fdd663]/40 text-[#fdd663]"
                                                            : "border-[#f9ab00] text-[#b06000]"
                                                    }`}
                                                >
                                                    <ShieldAlert className="h-3.5 w-3.5" />
                                                    {t.voidReissue}
                                                </button>
                                            </>
                                        ) : (
                                            <span className={`text-xs ${mutedCls}`}>{t.superseded}</span>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </CashflowShell>
    );
}
