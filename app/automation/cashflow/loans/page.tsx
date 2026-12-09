"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Calculator, CheckCircle2 } from "lucide-react";
import { CashflowSelect } from "@/components/cashflow/CashflowSelect";
import { CashflowShell } from "@/components/cashflow/CashflowShell";
import { COPY } from "@/lib/cashflow/i18n";
import {
    InterestModel,
    RepaymentFrequency,
    calculateLoanSchedule,
    formatInrFromPaise,
} from "@/lib/cashflow/math";
import { createLoanAndDisburse } from "@/lib/cashflow/store";
import { useCashflowApp } from "@/lib/cashflow/useCashflowApp";

export default function CashflowLoansPage() {
    const { state, setState, session, updateSession, ready } = useCashflowApp();
    const [principal, setPrincipal] = useState(5000);
    const [rate, setRate] = useState(24);
    const [tenure, setTenure] = useState(365);
    const [freq, setFreq] = useState<RepaymentFrequency>("DAILY");
    const [model, setModel] = useState<InterestModel>("FLAT");
    const [customerId, setCustomerId] = useState("");
    const [savedMsg, setSavedMsg] = useState<string | null>(null);

    const t = COPY[session.lang];
    const isDark = session.theme === "dark";

    const activeCustomers = useMemo(() => {
        if (!state) return [];
        return state.customers.filter((c) => {
            if (c.clientStatus === "SUPERSEDED") return false;
            if (session.role === "AGENT") return c.allocatedAgentId === session.agentId;
            if (session.role === "SUB_ADMIN") return c.cellCode === session.cellCode;
            return true;
        });
    }, [state, session.role, session.agentId, session.cellCode]);

    const visibleLoans = useMemo(() => {
        if (!state) return [];
        const allowedIds = new Set(activeCustomers.map((c) => c.customerId));
        return state.loans.filter((l) => allowedIds.has(l.customerId));
    }, [state, activeCustomers]);

    useEffect(() => {
        if (activeCustomers.length > 0 && !customerId) {
            setCustomerId(activeCustomers[0].customerId);
        }
    }, [activeCustomers, customerId]);

    const schedule = useMemo(() => {
        return calculateLoanSchedule({
            principalInr: Number.isFinite(principal) ? principal : 0,
            annualRatePct: Number.isFinite(rate) ? rate : 0,
            tenureCount: Number.isFinite(tenure) ? tenure : 1,
            frequency: freq,
            model,
        });
    }, [principal, rate, tenure, freq, model]);

    if (!ready || !state) {
        return (
            <CashflowShell session={session} onUpdateSession={updateSession} activeTab="loans">
                <div className="min-h-[60vh]" />
            </CashflowShell>
        );
    }

    const handleDisburse = (e: React.FormEvent) => {
        e.preventDefault();
        if (!customerId || principal <= 0 || tenure <= 0) return;
        const next = createLoanAndDisburse(state, {
            customerId,
            principalInr: principal,
            annualRatePct: rate,
            tenureCount: tenure,
            frequency: freq,
            model,
            agentId: session.agentId,
        });
        setState(next);
        setSavedMsg(`${customerId} • ₹${principal}`);
        setTimeout(() => setSavedMsg(null), 3500);
    };

    const cardCls = isDark ? "border-[#2d2e30] bg-[#1e1e1e]" : "border-[#dadce0] bg-white";
    const inputCls = isDark
        ? "border-[#3c4043] bg-[#292a2d] text-[#e8eaed]"
        : "border-[#dadce0] bg-white text-[#202124]";
    const mutedCls = isDark ? "text-[#9aa0a6]" : "text-[#5f6368]";

    return (
        <CashflowShell session={session} onUpdateSession={updateSession} activeTab="loans">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-xl font-semibold sm:text-2xl">{t.loansTitle}</h1>
                    <p className={`mt-0.5 text-sm ${mutedCls}`}>{t.loansSubtitle}</p>
                </div>
                <button
                    type="button"
                    onClick={() => {
                        setPrincipal(5000);
                        setRate(24);
                        setTenure(365);
                        setFreq("DAILY");
                        setModel("FLAT");
                    }}
                    className={`rounded-full border px-4 py-2 text-xs font-medium transition ${
                        isDark
                            ? "border-[#3c4043] bg-[#292a2d] text-[#8ab4f8]"
                            : "border-[#dadce0] bg-white text-[#1a73e8]"
                    }`}
                >
                    {t.presetBtn}
                </button>
            </div>

            {savedMsg && (
                <div
                    className={`mb-5 flex items-center gap-2 rounded-xl px-4 py-3 text-xs font-medium ${
                        isDark ? "bg-[#81c995]/15 text-[#81c995]" : "bg-[#e6f4ea] text-[#137333]"
                    }`}
                >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>{savedMsg}</span>
                </div>
            )}

            <div className="grid gap-6 lg:grid-cols-12">
                {/* Calculator + Disburse */}
                <form
                    onSubmit={handleDisburse}
                    className={`space-y-4 rounded-2xl border p-5 lg:col-span-6 ${cardCls}`}
                >
                    <div className="flex items-center gap-2">
                        <Calculator className={`h-5 w-5 ${isDark ? "text-[#8ab4f8]" : "text-[#1a73e8]"}`} />
                        <h2 className="text-base font-semibold">{t.navLoans}</h2>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                            <label className={`mb-1 block text-xs ${mutedCls}`}>{t.principal}</label>
                            <input
                                type="number"
                                min="100"
                                value={principal}
                                onChange={(e) => setPrincipal(Number(e.target.value))}
                                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm ${inputCls}`}
                            />
                        </div>
                        <div>
                            <label className={`mb-1 block text-xs ${mutedCls}`}>{t.interestRate}</label>
                            <input
                                type="number"
                                min="0"
                                step="0.5"
                                value={rate}
                                onChange={(e) => setRate(Number(e.target.value))}
                                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm ${inputCls}`}
                            />
                        </div>
                        <div>
                            <label className={`mb-1 block text-xs ${mutedCls}`}>{t.frequency}</label>
                            <CashflowSelect
                                value={freq}
                                isDark={isDark}
                                onChange={(val) => {
                                    const f = val as RepaymentFrequency;
                                    setFreq(f);
                                    if (f === "DAILY") setTenure(365);
                                    if (f === "WEEKLY") setTenure(52);
                                    if (f === "MONTHLY") setTenure(12);
                                }}
                                options={[
                                    { value: "DAILY", label: t.freqDaily },
                                    { value: "WEEKLY", label: t.freqWeekly },
                                    { value: "MONTHLY", label: t.freqMonthly },
                                ]}
                            />
                        </div>
                        <div>
                            <label className={`mb-1 block text-xs ${mutedCls}`}>
                                {t.installmentsCount}
                            </label>
                            <input
                                type="number"
                                min="1"
                                value={tenure}
                                onChange={(e) => setTenure(Number(e.target.value))}
                                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm ${inputCls}`}
                            />
                        </div>
                    </div>

                    <div className="flex gap-2">
                        {(["FLAT", "REDUCING"] as InterestModel[]).map((m) => (
                            <button
                                key={m}
                                type="button"
                                onClick={() => setModel(m)}
                                className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                                    model === m
                                        ? isDark
                                            ? "border-[#8ab4f8] bg-[#8ab4f8]/15 text-[#8ab4f8]"
                                            : "border-[#1a73e8] bg-[#e8f0fe] text-[#1a73e8]"
                                        : isDark
                                          ? "border-[#3c4043] text-[#9aa0a6]"
                                          : "border-[#dadce0] text-[#5f6368]"
                                }`}
                            >
                                {m === "FLAT" ? t.flat : t.reducing}
                            </button>
                        ))}
                    </div>

                    {/* Simple Output Summary */}
                    <div
                        className={`grid grid-cols-2 gap-3 rounded-xl p-4 sm:grid-cols-4 ${
                            isDark ? "bg-[#292a2d]" : "bg-[#f8f9fa]"
                        }`}
                    >
                        <div>
                            <p className={`text-[11px] ${mutedCls}`}>{t.emiPerPeriod}</p>
                            <p className="mt-0.5 text-base font-semibold">
                                {formatInrFromPaise(schedule.installmentPaise)}
                            </p>
                        </div>
                        <div>
                            <p className={`text-[11px] ${mutedCls}`}>{t.totalInterest}</p>
                            <p className="mt-0.5 text-base font-semibold">
                                {formatInrFromPaise(schedule.totalInterestPaise)}
                            </p>
                        </div>
                        <div>
                            <p className={`text-[11px] ${mutedCls}`}>{t.totalPayable}</p>
                            <p className="mt-0.5 text-base font-semibold">
                                {formatInrFromPaise(schedule.totalPayablePaise)}
                            </p>
                        </div>
                        <div>
                            <p className={`text-[11px] ${mutedCls}`}>{t.finalInstallment}</p>
                            <p className="mt-0.5 text-base font-semibold">
                                {formatInrFromPaise(schedule.finalInstallmentPaise)}
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        <CashflowSelect
                            value={customerId}
                            onChange={setCustomerId}
                            isDark={isDark}
                            className="min-w-[200px] flex-1"
                            options={activeCustomers.map((c) => ({
                                value: c.customerId,
                                label: c.fullName,
                                sublabel: `${c.customerId} • ${c.cellCode}`,
                            }))}
                        />
                        <button
                            type="submit"
                            className={`rounded-xl px-5 py-2.5 text-sm font-medium transition ${
                                isDark
                                    ? "bg-[#8ab4f8] text-[#202124] hover:bg-[#aecbfa]"
                                    : "bg-[#1a73e8] text-white hover:bg-[#1765cc]"
                            }`}
                        >
                            {t.disburseBtn}
                        </button>
                    </div>
                </form>

                {/* Active Loans List */}
                <div className={`overflow-hidden rounded-2xl border lg:col-span-6 ${cardCls}`}>
                    <div
                        className={`border-b px-5 py-3.5 ${
                            isDark ? "border-[#2d2e30]" : "border-[#e8eaed]"
                        }`}
                    >
                        <h2 className="text-base font-semibold">
                            {t.activeLoans} ({visibleLoans.length})
                        </h2>
                    </div>

                    <div className="divide-y divide-inherit">
                        {visibleLoans.map((l) => {
                            const cust = state.customers.find((c) => c.customerId === l.customerId);
                            const pct =
                                l.totalPayablePaise > 0
                                    ? Math.min(100, Math.round((l.collectedPaise / l.totalPayablePaise) * 100))
                                    : 0;
                            return (
                                <div key={l.id} className="px-5 py-3.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <Link
                                            href={`/automation/cashflow/profile?id=${encodeURIComponent(l.customerId)}`}
                                            className="hover:underline"
                                        >
                                            <p className="text-sm font-medium">
                                                {cust?.fullName || l.customerId}
                                            </p>
                                            <p className={`text-xs ${mutedCls}`}>
                                                {l.frequency} • {l.totalInstallments} ×{" "}
                                                {formatInrFromPaise(l.installmentPaise)}
                                            </p>
                                        </Link>
                                        <div className="text-right">
                                            <p className="text-sm font-medium">
                                                {formatInrFromPaise(l.collectedPaise)} /{" "}
                                                {formatInrFromPaise(l.totalPayablePaise)}
                                            </p>
                                            <p className={`text-xs ${mutedCls}`}>{pct}%</p>
                                        </div>
                                    </div>
                                    <div
                                        className={`mt-2 h-1.5 w-full overflow-hidden rounded-full ${
                                            isDark ? "bg-[#292a2d]" : "bg-[#e8eaed]"
                                        }`}
                                    >
                                        <div
                                            className={`h-full rounded-full ${
                                                isDark ? "bg-[#81c995]" : "bg-[#1e8e3e]"
                                            }`}
                                            style={{ width: `${pct}%` }}
                                        />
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
