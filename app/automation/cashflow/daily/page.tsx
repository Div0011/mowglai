"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    ArrowRight,
    BarChart3,
    Calculator,
    CheckCircle2,
    Download,
    IndianRupee,
    TrendingUp,
    Users,
    Wallet,
} from "lucide-react";
import { CashflowShell } from "@/components/cashflow/CashflowShell";
import { COPY } from "@/lib/cashflow/i18n";
import { formatInrFromPaise } from "@/lib/cashflow/math";
import { exportCashflowExcelCsv, recordCashCollection } from "@/lib/cashflow/store";
import { useCashflowApp } from "@/lib/cashflow/useCashflowApp";

export default function CashflowDailyPage() {
    const { state, setState, session, updateSession, ready } = useCashflowApp();
    const [loanId, setLoanId] = useState("");
    const [amountInr, setAmountInr] = useState("");
    const [note, setNote] = useState("");
    const [savedMsg, setSavedMsg] = useState<string | null>(null);

    const t = COPY[session.lang];
    const isDark = session.theme === "dark";

    const activeLoans = useMemo(() => {
        if (!state) return [];
        return state.loans.filter((l) => l.status !== "CLOSED");
    }, [state]);

    useEffect(() => {
        if (activeLoans.length > 0 && !loanId) {
            setLoanId(activeLoans[0].id);
            setAmountInr((activeLoans[0].installmentPaise / 100).toFixed(2));
        }
    }, [activeLoans, loanId]);

    const summary = useMemo(() => {
        if (!state) {
            return {
                todayCollected: 0,
                todayDisbursed: 0,
                outstanding: 0,
                recoveryPct: 0,
            };
        }
        const todayStr = new Date().toISOString().slice(0, 10);
        const todayTxs = state.transactions.filter((tx) => tx.recordedAt.slice(0, 10) === todayStr);
        const todayCollected = todayTxs
            .filter((tx) => tx.txType === "COLLECTION")
            .reduce((s, tx) => s + tx.amountPaise, 0);
        const todayDisbursed = todayTxs
            .filter((tx) => tx.txType === "DISBURSEMENT")
            .reduce((s, tx) => s + tx.amountPaise, 0);

        const totalPayable = state.loans.reduce((s, l) => s + l.totalPayablePaise, 0);
        const totalCollected = state.loans.reduce((s, l) => s + l.collectedPaise, 0);
        const outstanding = Math.max(0, totalPayable - totalCollected);
        const recoveryPct =
            totalPayable > 0 ? Math.round((totalCollected / totalPayable) * 1000) / 10 : 0;

        return { todayCollected, todayDisbursed, outstanding, recoveryPct };
    }, [state]);

    if (!ready || !state) return null;

    const handleCollect = (e: React.FormEvent) => {
        e.preventDefault();
        const amt = Number(amountInr);
        if (!loanId || !Number.isFinite(amt) || amt <= 0) return;

        const next = recordCashCollection(state, {
            loanId,
            amountInr: amt,
            agentId: session.agentId,
            note,
        });
        setState(next);
        setNote("");
        setSavedMsg(`₹${amt.toFixed(2)}`);
        setTimeout(() => setSavedMsg(null), 3000);
    };

    const cardCls = isDark
        ? "border-[#2d2e30] bg-[#1e1e1e]"
        : "border-[#dadce0] bg-white";
    const inputCls = isDark
        ? "border-[#3c4043] bg-[#292a2d] text-[#e8eaed]"
        : "border-[#dadce0] bg-white text-[#202124]";
    const mutedCls = isDark ? "text-[#9aa0a6]" : "text-[#5f6368]";

    return (
        <CashflowShell session={session} onUpdateSession={updateSession} activeTab="daily">
            {/* Simple Page Title */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-xl font-semibold sm:text-2xl">{t.dailyTitle}</h1>
                    <p className={`mt-0.5 text-sm ${mutedCls}`}>{t.dailySubtitle}</p>
                </div>
                <button
                    type="button"
                    onClick={() => exportCashflowExcelCsv(state)}
                    className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition ${
                        isDark
                            ? "border-[#3c4043] bg-[#292a2d] text-[#e8eaed] hover:bg-[#35363a]"
                            : "border-[#dadce0] bg-white text-[#202124] hover:bg-[#f1f3f4]"
                    }`}
                >
                    <Download className="h-4 w-4" />
                    {t.exportCsv}
                </button>
            </div>

            {/* 4 Clean KPI Cards */}
            <section className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className={`rounded-2xl border p-4 ${cardCls}`}>
                    <div className="flex items-center justify-between">
                        <span className={`text-xs font-medium ${mutedCls}`}>{t.todayCollected}</span>
                        <Wallet className={`h-4 w-4 ${isDark ? "text-[#81c995]" : "text-[#1e8e3e]"}`} />
                    </div>
                    <p className="mt-2 text-2xl font-semibold">
                        {formatInrFromPaise(summary.todayCollected)}
                    </p>
                </div>

                <div className={`rounded-2xl border p-4 ${cardCls}`}>
                    <div className="flex items-center justify-between">
                        <span className={`text-xs font-medium ${mutedCls}`}>{t.todayDisbursed}</span>
                        <IndianRupee className={`h-4 w-4 ${isDark ? "text-[#8ab4f8]" : "text-[#1a73e8]"}`} />
                    </div>
                    <p className="mt-2 text-2xl font-semibold">
                        {formatInrFromPaise(summary.todayDisbursed)}
                    </p>
                </div>

                <div className={`rounded-2xl border p-4 ${cardCls}`}>
                    <div className="flex items-center justify-between">
                        <span className={`text-xs font-medium ${mutedCls}`}>{t.totalOutstanding}</span>
                        <TrendingUp className={`h-4 w-4 ${isDark ? "text-[#fdd663]" : "text-[#f9ab00]"}`} />
                    </div>
                    <p className="mt-2 text-2xl font-semibold">
                        {formatInrFromPaise(summary.outstanding)}
                    </p>
                </div>

                <div className={`rounded-2xl border p-4 ${cardCls}`}>
                    <div className="flex items-center justify-between">
                        <span className={`text-xs font-medium ${mutedCls}`}>{t.recoveryRate}</span>
                        <BarChart3 className={`h-4 w-4 ${isDark ? "text-[#8ab4f8]" : "text-[#1a73e8]"}`} />
                    </div>
                    <p className="mt-2 text-2xl font-semibold">{summary.recoveryPct}%</p>
                </div>
            </section>

            {/* Primary Daily Collection + Secondary Tool Links */}
            <section className="mb-6 grid gap-6 lg:grid-cols-12">
                {/* Quick Cash Collection Card */}
                <div className={`rounded-2xl border p-5 lg:col-span-7 ${cardCls}`}>
                    <h2 className="mb-4 text-base font-semibold">{t.quickCollectTitle}</h2>

                    {savedMsg && (
                        <div
                            className={`mb-4 flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-medium ${
                                isDark
                                    ? "bg-[#81c995]/15 text-[#81c995]"
                                    : "bg-[#e6f4ea] text-[#137333]"
                            }`}
                        >
                            <CheckCircle2 className="h-4 w-4" />
                            <span>{savedMsg}</span>
                        </div>
                    )}

                    <form onSubmit={handleCollect} className="space-y-4">
                        <div>
                            <label className={`mb-1.5 block text-xs font-medium ${mutedCls}`}>
                                {t.selectLoan}
                            </label>
                            <select
                                value={loanId}
                                onChange={(e) => {
                                    const id = e.target.value;
                                    setLoanId(id);
                                    const found = state.loans.find((l) => l.id === id);
                                    if (found) setAmountInr((found.installmentPaise / 100).toFixed(2));
                                }}
                                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm ${inputCls}`}
                            >
                                {activeLoans.map((l) => {
                                    const cust = state.customers.find(
                                        (c) => c.customerId === l.customerId
                                    );
                                    return (
                                        <option key={l.id} value={l.id}>
                                            {cust?.fullName || l.customerId} ({l.customerId}) —{" "}
                                            {formatInrFromPaise(l.installmentPaise)}
                                        </option>
                                    );
                                })}
                            </select>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <label className={`mb-1.5 block text-xs font-medium ${mutedCls}`}>
                                    {t.amountInr}
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="1"
                                    value={amountInr}
                                    onChange={(e) => setAmountInr(e.target.value)}
                                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm ${inputCls}`}
                                    required
                                />
                            </div>
                            <div>
                                <label className={`mb-1.5 block text-xs font-medium ${mutedCls}`}>
                                    {t.noteOptional}
                                </label>
                                <input
                                    type="text"
                                    value={note}
                                    onChange={(e) => setNote(e.target.value)}
                                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm ${inputCls}`}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-medium transition ${
                                isDark
                                    ? "bg-[#8ab4f8] text-[#202124] hover:bg-[#aecbfa]"
                                    : "bg-[#1a73e8] text-white hover:bg-[#1765cc]"
                            }`}
                        >
                            <CheckCircle2 className="h-4 w-4" />
                            {t.collectBtn}
                        </button>
                    </form>
                </div>

                {/* Secondary Pages Quick Buttons */}
                <div className={`rounded-2xl border p-5 lg:col-span-5 ${cardCls}`}>
                    <h2 className="mb-4 text-base font-semibold">{t.quickActionsTitle}</h2>
                    <div className="space-y-2.5">
                        <Link
                            href="/automation/cashflow/customers"
                            className={`flex items-center justify-between rounded-xl border p-3.5 transition ${
                                isDark
                                    ? "border-[#3c4043] hover:bg-[#292a2d]"
                                    : "border-[#dadce0] hover:bg-[#f8f9fa]"
                            }`}
                        >
                            <div className="flex items-center gap-3">
                                <Users className={`h-5 w-5 ${isDark ? "text-[#8ab4f8]" : "text-[#1a73e8]"}`} />
                                <div>
                                    <p className="text-sm font-medium">{t.openCustomers}</p>
                                    <p className={`text-xs ${mutedCls}`}>{t.openCustomersDesc}</p>
                                </div>
                            </div>
                            <ArrowRight className={`h-4 w-4 ${mutedCls}`} />
                        </Link>

                        <Link
                            href="/automation/cashflow/loans"
                            className={`flex items-center justify-between rounded-xl border p-3.5 transition ${
                                isDark
                                    ? "border-[#3c4043] hover:bg-[#292a2d]"
                                    : "border-[#dadce0] hover:bg-[#f8f9fa]"
                            }`}
                        >
                            <div className="flex items-center gap-3">
                                <Calculator className={`h-5 w-5 ${isDark ? "text-[#81c995]" : "text-[#1e8e3e]"}`} />
                                <div>
                                    <p className="text-sm font-medium">{t.openLoans}</p>
                                    <p className={`text-xs ${mutedCls}`}>{t.openLoansDesc}</p>
                                </div>
                            </div>
                            <ArrowRight className={`h-4 w-4 ${mutedCls}`} />
                        </Link>

                        <Link
                            href="/automation/cashflow/reports"
                            className={`flex items-center justify-between rounded-xl border p-3.5 transition ${
                                isDark
                                    ? "border-[#3c4043] hover:bg-[#292a2d]"
                                    : "border-[#dadce0] hover:bg-[#f8f9fa]"
                            }`}
                        >
                            <div className="flex items-center gap-3">
                                <BarChart3 className={`h-5 w-5 ${isDark ? "text-[#fdd663]" : "text-[#e37400]"}`} />
                                <div>
                                    <p className="text-sm font-medium">{t.openReports}</p>
                                    <p className={`text-xs ${mutedCls}`}>{t.openReportsDesc}</p>
                                </div>
                            </div>
                            <ArrowRight className={`h-4 w-4 ${mutedCls}`} />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Daily Register Table */}
            <section className={`overflow-hidden rounded-2xl border ${cardCls}`}>
                <div
                    className={`flex items-center justify-between border-b px-5 py-3.5 ${
                        isDark ? "border-[#2d2e30]" : "border-[#e8eaed]"
                    }`}
                >
                    <h2 className="text-base font-semibold">{t.allRecentEntries}</h2>
                    <span className={`text-xs ${mutedCls}`}>{state.transactions.length}</span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead
                            className={`border-b text-xs ${
                                isDark
                                    ? "border-[#2d2e30] text-[#9aa0a6]"
                                    : "border-[#e8eaed] text-[#5f6368]"
                            }`}
                        >
                            <tr>
                                <th className="px-5 py-3 font-medium">{t.time}</th>
                                <th className="px-5 py-3 font-medium">{t.customer}</th>
                                <th className="px-5 py-3 font-medium">{t.type}</th>
                                <th className="px-5 py-3 font-medium">{t.amount}</th>
                                <th className="px-5 py-3 font-medium">{t.agent}</th>
                            </tr>
                        </thead>
                        <tbody className={`divide-y ${isDark ? "divide-[#2d2e30]" : "divide-[#e8eaed]"}`}>
                            {state.transactions.slice(0, 15).map((tx) => {
                                const cust = state.customers.find(
                                    (c) => c.customerId === tx.customerId
                                );
                                return (
                                    <tr key={tx.id}>
                                        <td className={`px-5 py-3 text-xs ${mutedCls}`}>
                                            {new Date(tx.recordedAt).toLocaleString("en-IN", {
                                                day: "2-digit",
                                                month: "short",
                                                hour: "2-digit",
                                                minute: "2-digit",
                                            })}
                                        </td>
                                        <td className="px-5 py-3">
                                            <p className="font-medium">{cust?.fullName || tx.customerId}</p>
                                            <p className={`text-xs ${mutedCls}`}>{tx.customerId}</p>
                                        </td>
                                        <td className="px-5 py-3">
                                            <span
                                                className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                                    tx.txType === "COLLECTION"
                                                        ? isDark
                                                            ? "bg-[#81c995]/15 text-[#81c995]"
                                                            : "bg-[#e6f4ea] text-[#137333]"
                                                        : isDark
                                                          ? "bg-[#8ab4f8]/15 text-[#8ab4f8]"
                                                          : "bg-[#e8f0fe] text-[#1967d2]"
                                                }`}
                                            >
                                                {tx.txType}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3 font-medium">
                                            {formatInrFromPaise(tx.amountPaise)}
                                        </td>
                                        <td className={`px-5 py-3 text-xs ${mutedCls}`}>{tx.agentName}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </section>
        </CashflowShell>
    );
}
