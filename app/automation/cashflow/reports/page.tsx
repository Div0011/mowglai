"use client";

import { useMemo, useState } from "react";
import { BarChart3, Building2, Download, Lock, Plus, Users } from "lucide-react";
import { CashflowCharts } from "@/components/cashflow/CashflowCharts";
import { CashflowShell } from "@/components/cashflow/CashflowShell";
import { COPY } from "@/lib/cashflow/i18n";
import { formatInrFromPaise } from "@/lib/cashflow/math";
import {
    exportCashflowBackupJson,
    exportCashflowExcelCsv,
    saveCashflowState,
} from "@/lib/cashflow/store";
import { useCashflowApp } from "@/lib/cashflow/useCashflowApp";

export default function CashflowReportsPage() {
    const { state, setState, session, updateSession, ready } = useCashflowApp();
    const [cellCode, setCellCode] = useState("");
    const [cellName, setCellName] = useState("");
    const [subAdminName, setSubAdminName] = useState("");

    const t = COPY[session.lang];
    const isDark = session.theme === "dark";

    const analytics = useMemo(() => {
        if (!state) return { cells: [], rms: [], maxBar: 1 };
        const scopedCells =
            session.role === "SUB_ADMIN"
                ? state.cells.filter((c) => c.code === session.cellCode)
                : state.cells;
        const cells = scopedCells.map((cell) => {
            const custIds = new Set(
                state.customers.filter((c) => c.cellCode === cell.code).map((c) => c.customerId)
            );
            const loans = state.loans.filter((l) => custIds.has(l.customerId));
            const disbursed = loans.reduce((s, l) => s + l.principalPaise, 0);
            const payable = loans.reduce((s, l) => s + l.totalPayablePaise, 0);
            const collected = loans.reduce((s, l) => s + l.collectedPaise, 0);
            const pct = payable > 0 ? Math.round((collected / payable) * 1000) / 10 : 0;
            return { ...cell, disbursed, collected, pct };
        });

        const rmMap = new Map<string, { clients: number; disbursed: number; payable: number; collected: number }>();
        for (const c of state.customers) {
            if (c.clientStatus === "SUPERSEDED") continue;
            if (session.role === "SUB_ADMIN" && c.cellCode !== session.cellCode) continue;
            const entry = rmMap.get(c.rmName) || { clients: 0, disbursed: 0, payable: 0, collected: 0 };
            entry.clients += 1;
            const loans = state.loans.filter((l) => l.customerId === c.customerId);
            entry.disbursed += loans.reduce((s, l) => s + l.principalPaise, 0);
            entry.payable += loans.reduce((s, l) => s + l.totalPayablePaise, 0);
            entry.collected += loans.reduce((s, l) => s + l.collectedPaise, 0);
            rmMap.set(c.rmName, entry);
        }
        const rms = Array.from(rmMap.entries()).map(([name, v]) => ({
            name,
            clients: v.clients,
            disbursed: v.disbursed,
            collected: v.collected,
            pct: v.payable > 0 ? Math.round((v.collected / v.payable) * 1000) / 10 : 0,
        }));

        const maxBar = Math.max(1, ...cells.map((c) => Math.max(c.disbursed, c.collected)));
        return { cells, rms, maxBar };
    }, [state, session.role, session.cellCode]);

    if (!ready || !state) {
        return (
            <CashflowShell session={session} onUpdateSession={updateSession} activeTab="reports">
                <div className="min-h-[60vh]" />
            </CashflowShell>
        );
    }

    if (session.role === "AGENT") {
        return (
            <CashflowShell session={session} onUpdateSession={updateSession} activeTab="reports">
                <div
                    className={`mx-auto mt-10 max-w-md rounded-2xl border p-8 text-center ${
                        isDark ? "border-white/10 bg-[#18191c]" : "border-black/10 bg-white"
                    }`}
                >
                    <Lock className="mx-auto mb-3 h-7 w-7 opacity-60" />
                    <p className="text-sm font-medium">Admin / Sub-Admin Only</p>
                </div>
            </CashflowShell>
        );
    }

    const handleAddCell = (e: React.FormEvent) => {
        e.preventDefault();
        const code = cellCode.trim().toUpperCase();
        if (!code || !cellName.trim() || !subAdminName.trim()) return;
        if (state.cells.some((c) => c.code === code)) return;

        const next = {
            ...state,
            cells: [
                ...state.cells,
                {
                    id: `cell-${Date.now()}`,
                    code,
                    name: cellName.trim(),
                    subAdminName: subAdminName.trim(),
                },
            ],
        };
        saveCashflowState(next);
        setState(next);
        setCellCode("");
        setCellName("");
        setSubAdminName("");
    };

    const cardCls = isDark ? "border-[#2d2e30] bg-[#1e1e1e]" : "border-[#dadce0] bg-white";
    const inputCls = isDark
        ? "border-[#3c4043] bg-[#292a2d] text-[#e8eaed]"
        : "border-[#dadce0] bg-white text-[#202124]";
    const mutedCls = isDark ? "text-[#9aa0a6]" : "text-[#5f6368]";

    return (
        <CashflowShell session={session} onUpdateSession={updateSession} activeTab="reports">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-xl font-semibold sm:text-2xl">{t.reportsTitle}</h1>
                    <p className={`mt-0.5 text-sm ${mutedCls}`}>{t.reportsSubtitle}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    {session.role === "ADMIN" && (
                        <button
                            type="button"
                            onClick={() => exportCashflowBackupJson(state)}
                            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition ${
                                isDark
                                    ? "border-[#3c4043] bg-[#292a2d] text-[#e8eaed]"
                                    : "border-[#dadce0] bg-white text-[#202124]"
                            }`}
                        >
                            <Download className="h-4 w-4" />
                            {t.backupDb}
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={() => exportCashflowExcelCsv(state)}
                        className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition ${
                            isDark
                                ? "border-[#3c4043] bg-[#292a2d] text-[#e8eaed]"
                                : "border-[#dadce0] bg-white text-[#202124]"
                        }`}
                    >
                        <Download className="h-4 w-4" />
                        {t.exportCsv}
                    </button>
                </div>
            </div>

            <div className="mb-6">
                <CashflowCharts
                    transactions={
                        session.role === "SUB_ADMIN"
                            ? state.transactions.filter((tx) => tx.cellCode === session.cellCode)
                            : state.transactions
                    }
                    loans={
                        session.role === "SUB_ADMIN"
                            ? state.loans.filter((l) => {
                                  const cust = state.customers.find(
                                      (c) => c.customerId === l.customerId
                                  );
                                  return cust?.cellCode === session.cellCode;
                              })
                            : state.loans
                    }
                    isDark={isDark}
                    lang={session.lang}
                    scopeLabel={session.role === "SUB_ADMIN" ? session.cellCode : undefined}
                />
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
                {/* Branch Disbursed vs Collected Chart */}
                <div className={`rounded-2xl border p-5 lg:col-span-7 ${cardCls}`}>
                    <div className="mb-4 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <BarChart3 className={`h-5 w-5 ${isDark ? "text-[#8ab4f8]" : "text-[#1a73e8]"}`} />
                            <h2 className="text-base font-semibold">{t.chartTitle}</h2>
                        </div>
                        <div className={`flex items-center gap-3 text-xs ${mutedCls}`}>
                            <span>{t.disbursed}</span>
                            <span>•</span>
                            <span>{t.collected}</span>
                        </div>
                    </div>

                    <div className="space-y-4">
                        {analytics.cells.map((cell) => (
                            <div key={cell.code} className="space-y-1.5">
                                <div className="flex items-center justify-between text-xs">
                                    <span className="font-medium">
                                        {cell.code} — {cell.name}
                                    </span>
                                    <span className={mutedCls}>{cell.pct}%</span>
                                </div>
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        <div
                                            className={`h-2.5 rounded-r ${
                                                isDark ? "bg-[#8ab4f8]" : "bg-[#1a73e8]"
                                            }`}
                                            style={{
                                                width: `${Math.max(4, Math.round((cell.disbursed / analytics.maxBar) * 100))}%`,
                                            }}
                                        />
                                        <span className={`text-xs ${mutedCls}`}>
                                            {formatInrFromPaise(cell.disbursed)}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div
                                            className={`h-2.5 rounded-r ${
                                                isDark ? "bg-[#81c995]" : "bg-[#1e8e3e]"
                                            }`}
                                            style={{
                                                width: `${Math.max(4, Math.round((cell.collected / analytics.maxBar) * 100))}%`,
                                            }}
                                        />
                                        <span className="text-xs font-medium">
                                            {formatInrFromPaise(cell.collected)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Monthly RM Report + Add Branch */}
                <div className="space-y-6 lg:col-span-5">
                    <div className={`rounded-2xl border p-5 ${cardCls}`}>
                        <h2 className="mb-3 text-base font-semibold">{t.monthlyReport}</h2>
                        <div className="space-y-2.5">
                            {analytics.rms.map((rm) => (
                                <div
                                    key={rm.name}
                                    className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 ${
                                        isDark ? "bg-[#292a2d]" : "bg-[#f8f9fa]"
                                    }`}
                                >
                                    <div>
                                        <p className="text-sm font-medium">{rm.name}</p>
                                        <p className={`text-xs ${mutedCls}`}>
                                            {rm.clients} • {formatInrFromPaise(rm.disbursed)}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm font-semibold">{rm.pct}%</p>
                                        <p className={`text-xs ${mutedCls}`}>
                                            {formatInrFromPaise(rm.collected)}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {session.role === "ADMIN" && (
                        <form onSubmit={handleAddCell} className={`space-y-3 rounded-2xl border p-5 ${cardCls}`}>
                            <div className="flex items-center gap-2">
                                <Building2 className={`h-4 w-4 ${isDark ? "text-[#8ab4f8]" : "text-[#1a73e8]"}`} />
                                <h3 className="text-sm font-semibold">{t.addCellTitle}</h3>
                            </div>
                            <input
                                type="text"
                                placeholder={t.cellCode}
                                value={cellCode}
                                onChange={(e) => setCellCode(e.target.value)}
                                className={`w-full rounded-xl border px-3 py-2 text-xs ${inputCls}`}
                            />
                            <input
                                type="text"
                                placeholder={t.cellName}
                                value={cellName}
                                onChange={(e) => setCellName(e.target.value)}
                                className={`w-full rounded-xl border px-3 py-2 text-xs ${inputCls}`}
                            />
                            <input
                                type="text"
                                placeholder={t.subAdminName}
                                value={subAdminName}
                                onChange={(e) => setSubAdminName(e.target.value)}
                                className={`w-full rounded-xl border px-3 py-2 text-xs ${inputCls}`}
                            />
                            <button
                                type="submit"
                                className={`inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-medium ${
                                    isDark
                                        ? "bg-[#8ab4f8] text-[#202124]"
                                        : "bg-[#1a73e8] text-white"
                                }`}
                            >
                                <Plus className="h-3.5 w-3.5" />
                                {t.addCellBtn}
                            </button>
                        </form>
                    )}
                </div>
            </div>

            {/* Agent Summary */}
            <section className={`mt-6 rounded-2xl border p-5 ${cardCls}`}>
                <div className="mb-4 flex items-center gap-2">
                    <Users className={`h-5 w-5 ${isDark ? "text-[#81c995]" : "text-[#1e8e3e]"}`} />
                    <h2 className="text-base font-semibold">{t.agentSummary}</h2>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {state.agents
                        .filter((a) => session.role === "ADMIN" || a.cellCode === session.cellCode)
                        .map((agent) => {
                        const txs = state.transactions.filter((tx) => tx.agentId === agent.id);
                        const collected = txs
                            .filter((tx) => tx.txType === "COLLECTION")
                            .reduce((s, tx) => s + tx.amountPaise, 0);
                        const disbursed = txs
                            .filter((tx) => tx.txType === "DISBURSEMENT")
                            .reduce((s, tx) => s + tx.amountPaise, 0);
                        return (
                            <div
                                key={agent.id}
                                className={`rounded-xl border p-4 ${
                                    isDark ? "border-[#3c4043]" : "border-[#dadce0]"
                                }`}
                            >
                                <div className="flex items-center justify-between">
                                    <p className="text-sm font-medium">{agent.name}</p>
                                    <span className={`text-xs ${mutedCls}`}>{agent.cellCode}</span>
                                </div>
                                <div className="mt-3 flex justify-between text-xs">
                                    <span className={mutedCls}>
                                        {t.collected}: <strong>{formatInrFromPaise(collected)}</strong>
                                    </span>
                                    <span className={mutedCls}>
                                        {t.disbursed}: <strong>{formatInrFromPaise(disbursed)}</strong>
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>
        </CashflowShell>
    );
}
