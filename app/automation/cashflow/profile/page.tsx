"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
    AlertCircle,
    ArrowLeft,
    Calendar,
    CheckCircle2,
    Clock,
    CreditCard,
    Lock,
    TrendingDown,
    Wallet,
} from "lucide-react";
import { CashflowShell } from "@/components/cashflow/CashflowShell";
import { COPY } from "@/lib/cashflow/i18n";
import {
    computeLoanBalanceStatus,
    formatInrFromPaise,
    previewPaymentImpact,
} from "@/lib/cashflow/math";
import { recordCashCollection } from "@/lib/cashflow/store";
import { useCashflowApp } from "@/lib/cashflow/useCashflowApp";

function CustomerProfileContent() {
    const searchParams = useSearchParams();
    const { state, setState, session, updateSession, ready } = useCashflowApp();
    const [payAmount, setPayAmount] = useState("");
    const [payNote, setPayNote] = useState("");
    const [savedMsg, setSavedMsg] = useState<string | null>(null);

    const t = COPY[session.lang];
    const isDark = session.theme === "dark";

    const requestedId = searchParams.get("id");

    const customer = useMemo(() => {
        if (!state) return null;
        if (requestedId) {
            const found = state.customers.find((c) => c.customerId === requestedId);
            if (found) return found;
        }
        return state.customers[0] || null;
    }, [state, requestedId]);

    const customerLoans = useMemo(() => {
        if (!state || !customer) return [];
        return state.loans.filter((l) => l.customerId === customer.customerId);
    }, [state, customer]);

    const primaryLoan = useMemo(() => {
        return customerLoans.find((l) => l.status !== "CLOSED") || customerLoans[0] || null;
    }, [customerLoans]);

    const primaryBalance = useMemo(() => {
        if (!state || !primaryLoan) return null;
        return computeLoanBalanceStatus(primaryLoan, state.transactions);
    }, [state, primaryLoan]);

    const totals = useMemo(() => {
        if (!state || customerLoans.length === 0) {
            return {
                totalDebt: 0,
                totalAdvance: 0,
                totalDueShortfall: 0,
                nextDue: 0,
                totalPaid: 0,
                totalPayable: 0,
                allLogs: [] as ReturnType<typeof computeLoanBalanceStatus>["ledger"],
            };
        }

        let totalDebt = 0;
        let totalAdvance = 0;
        let totalDueShortfall = 0;
        let nextDue = 0;
        let totalPaid = 0;
        let totalPayable = 0;
        const allLogs: ReturnType<typeof computeLoanBalanceStatus>["ledger"] = [];

        for (const loan of customerLoans) {
            const st = computeLoanBalanceStatus(loan, state.transactions);
            totalDebt += st.remainingDebtPaise;
            totalAdvance += st.advancePaise;
            totalDueShortfall += st.carryForwardDuePaise;
            if (loan.status !== "CLOSED") {
                nextDue += st.nextInstallmentDuePaise;
            }
            totalPaid += loan.collectedPaise;
            totalPayable += loan.totalPayablePaise;
            allLogs.push(...st.ledger);
        }

        allLogs.sort((a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime());

        return {
            totalDebt,
            totalAdvance,
            totalDueShortfall,
            nextDue,
            totalPaid,
            totalPayable,
            allLogs,
        };
    }, [state, customerLoans]);

    useEffect(() => {
        if (primaryLoan && primaryBalance && !payAmount) {
            const suggested =
                primaryBalance.nextInstallmentDuePaise > 0
                    ? primaryBalance.nextInstallmentDuePaise
                    : primaryLoan.installmentPaise;
            setPayAmount((suggested / 100).toFixed(2));
        }
    }, [primaryLoan, primaryBalance, payAmount]);

    const livePreview = useMemo(() => {
        if (!primaryLoan || !primaryBalance) return null;
        const amt = Number(payAmount);
        if (!Number.isFinite(amt) || amt <= 0) return null;
        return previewPaymentImpact(primaryLoan, primaryBalance, amt);
    }, [primaryLoan, primaryBalance, payAmount]);

    if (!ready || !state || !customer) {
        return (
            <CashflowShell session={session} onUpdateSession={updateSession} activeTab="customers">
                <div className="min-h-[60vh]" />
            </CashflowShell>
        );
    }

    // Strict Isolation: Agent sees only assigned; Sub-Admin sees only their branch
    const isUnauthorized =
        (session.role === "AGENT" && customer.allocatedAgentId !== session.agentId) ||
        (session.role === "SUB_ADMIN" && customer.cellCode !== session.cellCode);

    if (isUnauthorized) {
        return (
            <CashflowShell session={session} onUpdateSession={updateSession} activeTab="customers">
                <div
                    className={`mx-auto mt-10 max-w-md rounded-2xl border p-8 text-center ${
                        isDark ? "border-white/10 bg-[#18191c]" : "border-black/10 bg-white"
                    }`}
                >
                    <Lock className="mx-auto mb-3 h-7 w-7 opacity-60" />
                    <p className="text-sm font-medium">{t.notAssignedError}</p>
                    <Link
                        href="/automation/cashflow/customers"
                        className="mt-4 inline-block rounded-full bg-[#1a73e8] px-4 py-2 text-xs font-medium text-white"
                    >
                        {t.backToDaily}
                    </Link>
                </div>
            </CashflowShell>
        );
    }

    const assignedAgent = state.agents.find((a) => a.id === customer.allocatedAgentId);

    const handleRecordPayment = (e: React.FormEvent) => {
        e.preventDefault();
        if (!primaryLoan) return;
        const amt = Number(payAmount);
        if (!Number.isFinite(amt) || amt <= 0) return;

        let autoNote = payNote.trim();
        if (!autoNote && livePreview) {
            if (livePreview.kind === "ADVANCE") {
                autoNote = `Extra paid (+${formatInrFromPaise(livePreview.diffPaise)} advance)`;
            } else if (livePreview.kind === "PARTIAL") {
                autoNote = `Partial payment (${formatInrFromPaise(livePreview.diffPaise)} due carried forward)`;
            } else if (livePreview.kind === "SETTLED") {
                autoNote = "Final settlement payment";
            } else {
                autoNote = "Full installment paid";
            }
        }

        const next = recordCashCollection(state, {
            loanId: primaryLoan.id,
            amountInr: amt,
            agentId: session.agentId,
            note: autoNote,
        });
        setState(next);
        setPayNote("");
        setSavedMsg(`+ ₹${amt.toFixed(2)}`);
        setTimeout(() => setSavedMsg(null), 3000);
    };

    const cardCls = isDark ? "border-[#2d2e30] bg-[#1e1e1e]" : "border-[#dadce0] bg-white";
    const inputCls = isDark
        ? "border-[#3c4043] bg-[#292a2d] text-[#e8eaed]"
        : "border-[#dadce0] bg-white text-[#202124]";
    const mutedCls = isDark ? "text-[#9aa0a6]" : "text-[#5f6368]";

    return (
        <CashflowShell session={session} onUpdateSession={updateSession} activeTab="customers">
            {/* Back + Header */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <Link
                        href="/automation/cashflow/daily"
                        className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition ${
                            isDark
                                ? "border-[#3c4043] bg-[#292a2d] hover:bg-[#35363a]"
                                : "border-[#dadce0] bg-white hover:bg-[#f1f3f4]"
                        }`}
                    >
                        <ArrowLeft className="h-4 w-4" />
                    </Link>
                    <div className="flex items-center gap-3">
                        {customer.facePhotoDataUrl && (
                            <img
                                src={customer.facePhotoDataUrl}
                                alt={customer.fullName}
                                className="h-12 w-12 rounded-2xl object-cover border border-black/10"
                            />
                        )}
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="text-xl font-semibold sm:text-2xl">{customer.fullName}</h1>
                                <span
                                    className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-medium ${
                                        isDark
                                            ? "bg-[#8ab4f8]/15 text-[#8ab4f8]"
                                            : "bg-[#e8f0fe] text-[#1a73e8]"
                                    }`}
                                >
                                    {customer.customerId}
                                </span>
                            </div>
                            <p className={`text-xs ${mutedCls}`}>
                                {customer.cellCode} • RM: {customer.rmName} • {assignedAgent?.name || ""}
                            </p>
                        </div>
                    </div>
                </div>

                <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                        customer.clientStatus === "OVERDUE"
                            ? isDark
                                ? "bg-[#f28b82]/15 text-[#f28b82]"
                                : "bg-[#fce8e6] text-[#c5221f]"
                            : isDark
                              ? "bg-[#81c995]/15 text-[#81c995]"
                              : "bg-[#e6f4ea] text-[#137333]"
                    }`}
                >
                    {customer.clientStatus}
                </span>
            </div>

            {/* 4 Clear Money Status Cards */}
            <section className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className={`rounded-2xl border p-4 ${cardCls}`}>
                    <div className="flex items-center justify-between">
                        <span className={`text-xs ${mutedCls}`}>{t.currentDebt}</span>
                        <TrendingDown className={`h-4 w-4 ${isDark ? "text-[#8ab4f8]" : "text-[#1a73e8]"}`} />
                    </div>
                    <p className="mt-2 text-2xl font-semibold">
                        {formatInrFromPaise(totals.totalDebt)}
                    </p>
                    <p className={`mt-1 text-[11px] ${mutedCls}`}>
                        {t.totalPaid}: {formatInrFromPaise(totals.totalPaid)} /{" "}
                        {formatInrFromPaise(totals.totalPayable)}
                    </p>
                </div>

                <div className={`rounded-2xl border p-4 ${cardCls}`}>
                    <div className="flex items-center justify-between">
                        <span className={`text-xs ${mutedCls}`}>{t.advanceCredit}</span>
                        <Wallet className={`h-4 w-4 ${isDark ? "text-[#81c995]" : "text-[#1e8e3e]"}`} />
                    </div>
                    <p
                        className={`mt-2 text-2xl font-semibold ${
                            totals.totalAdvance > 0
                                ? isDark
                                    ? "text-[#81c995]"
                                    : "text-[#1e8e3e]"
                                : ""
                        }`}
                    >
                        {formatInrFromPaise(totals.totalAdvance)}
                    </p>
                </div>

                <div className={`rounded-2xl border p-4 ${cardCls}`}>
                    <div className="flex items-center justify-between">
                        <span className={`text-xs ${mutedCls}`}>{t.carryForwardDue}</span>
                        <AlertCircle className={`h-4 w-4 ${isDark ? "text-[#f28b82]" : "text-[#d93025]"}`} />
                    </div>
                    <p
                        className={`mt-2 text-2xl font-semibold ${
                            totals.totalDueShortfall > 0
                                ? isDark
                                    ? "text-[#f28b82]"
                                    : "text-[#d93025]"
                                : ""
                        }`}
                    >
                        {formatInrFromPaise(totals.totalDueShortfall)}
                    </p>
                </div>

                <div className={`rounded-2xl border p-4 ${cardCls}`}>
                    <div className="flex items-center justify-between">
                        <span className={`text-xs ${mutedCls}`}>{t.nextDueAmount}</span>
                        <Calendar className={`h-4 w-4 ${isDark ? "text-[#fdd663]" : "text-[#e37400]"}`} />
                    </div>
                    <p className="mt-2 text-2xl font-semibold">
                        {formatInrFromPaise(totals.nextDue)}
                    </p>
                    {primaryLoan && (
                        <p className={`mt-1 text-[11px] ${mutedCls}`}>
                            {t.regularEmi}: {formatInrFromPaise(primaryLoan.installmentPaise)} (
                            {primaryLoan.frequency})
                        </p>
                    )}
                </div>
            </section>

            {/* Quick Collect + Immutable KYC Details */}
            <section className="mb-6 grid gap-6 lg:grid-cols-12">
                {primaryLoan && primaryLoan.status !== "CLOSED" && (
                    <form
                        onSubmit={handleRecordPayment}
                        className={`space-y-4 rounded-2xl border p-5 lg:col-span-7 ${cardCls}`}
                    >
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <CreditCard className={`h-4 w-4 ${isDark ? "text-[#81c995]" : "text-[#1e8e3e]"}`} />
                                <h2 className="text-base font-semibold">{t.quickCollectTitle}</h2>
                            </div>
                            {savedMsg && (
                                <span
                                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                        isDark
                                            ? "bg-[#81c995]/15 text-[#81c995]"
                                            : "bg-[#e6f4ea] text-[#137333]"
                                    }`}
                                >
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                    {savedMsg}
                                </span>
                            )}
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <label className={`mb-1 block text-xs ${mutedCls}`}>
                                    {t.amountInr}
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="1"
                                    value={payAmount}
                                    onChange={(e) => setPayAmount(e.target.value)}
                                    className={`w-full rounded-xl border px-3.5 py-2.5 text-base font-semibold ${inputCls}`}
                                    required
                                />
                            </div>
                            <div>
                                <label className={`mb-1 block text-xs ${mutedCls}`}>
                                    {t.noteOptional}
                                </label>
                                <input
                                    type="text"
                                    value={payNote}
                                    onChange={(e) => setPayNote(e.target.value)}
                                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm ${inputCls}`}
                                />
                            </div>
                        </div>

                        {/* Live Extra-Advance / Partial-Due Calculation Preview */}
                        {livePreview && (
                            <div
                                className={`rounded-xl px-3.5 py-2.5 text-xs font-medium ${
                                    livePreview.kind === "ADVANCE" || livePreview.kind === "SETTLED"
                                        ? isDark
                                            ? "bg-[#81c995]/15 text-[#81c995]"
                                            : "bg-[#e6f4ea] text-[#137333]"
                                        : livePreview.kind === "PARTIAL"
                                          ? isDark
                                              ? "bg-[#fdd663]/15 text-[#fdd663]"
                                              : "bg-[#fef7e0] text-[#b06000]"
                                          : isDark
                                            ? "bg-[#292a2d] text-[#e8eaed]"
                                            : "bg-[#f8f9fa] text-[#3c4043]"
                                }`}
                            >
                                {livePreview.kind === "ADVANCE" && (
                                    <span>
                                        {t.extraAdvanceTag}: +{formatInrFromPaise(livePreview.diffPaise)}{" "}
                                        • {t.nextDueAmount}:{" "}
                                        {formatInrFromPaise(livePreview.nextDueAfterPaise)}
                                    </span>
                                )}
                                {livePreview.kind === "PARTIAL" && (
                                    <span>
                                        {t.partialDueTag}: +{formatInrFromPaise(livePreview.diffPaise)} •{" "}
                                        {t.nextDueAmount}:{" "}
                                        {formatInrFromPaise(livePreview.nextDueAfterPaise)}
                                    </span>
                                )}
                                {livePreview.kind === "EXACT" && (
                                    <span>
                                        {t.fullEmiTag} • {t.debtAfter}:{" "}
                                        {formatInrFromPaise(livePreview.remainingDebtAfterPaise)}
                                    </span>
                                )}
                                {livePreview.kind === "SETTLED" && <span>{t.settledTag}</span>}
                            </div>
                        )}

                        <button
                            type="submit"
                            className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-medium transition ${
                                isDark
                                    ? "bg-[#81c995] text-[#121212] hover:bg-[#a8dab5]"
                                    : "bg-[#1e8e3e] text-white hover:bg-[#188038]"
                            }`}
                        >
                            <CheckCircle2 className="h-4 w-4" />
                            {t.collectBtn}
                        </button>
                    </form>
                )}

                {/* Immutable KYC Details */}
                <div
                    className={`rounded-2xl border p-5 ${
                        primaryLoan && primaryLoan.status !== "CLOSED"
                            ? "lg:col-span-5"
                            : "lg:col-span-12"
                    } ${cardCls}`}
                >
                    <div className="mb-3 flex items-center justify-between">
                        <h2 className="text-base font-semibold">{t.kycDetails}</h2>
                        <Lock className={`h-4 w-4 ${mutedCls}`} />
                    </div>
                    <dl className="space-y-2.5 text-sm">
                        <div className="flex justify-between gap-4">
                            <dt className={mutedCls}>{t.aadhaar}</dt>
                            <dd className="font-mono font-medium">{customer.aadhaarMasked}</dd>
                        </div>
                        <div className="flex justify-between gap-4">
                            <dt className={mutedCls}>{t.email}</dt>
                            <dd className="font-medium">{customer.email}</dd>
                        </div>
                        <div className="flex justify-between gap-4">
                            <dt className={mutedCls}>{t.address}</dt>
                            <dd className="text-right font-medium">{customer.address}</dd>
                        </div>
                        <div className="flex justify-between gap-4">
                            <dt className={mutedCls}>{t.branchCell}</dt>
                            <dd className="font-medium">{customer.cellCode}</dd>
                        </div>
                        <div className="flex justify-between gap-4">
                            <dt className={mutedCls}>{t.assignedAgent}</dt>
                            <dd className="font-medium">{assignedAgent?.name || "—"}</dd>
                        </div>
                    </dl>
                    {(customer.facePhotoDataUrl || customer.idPhotoDataUrl) && (
                        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-inherit pt-4">
                            {customer.facePhotoDataUrl && (
                                <div>
                                    <p className={`mb-1 text-[11px] ${mutedCls}`}>{t.customerFacePhoto}</p>
                                    <img
                                        src={customer.facePhotoDataUrl}
                                        alt={t.customerFacePhoto}
                                        className="h-24 w-full rounded-xl object-cover border border-black/10"
                                    />
                                </div>
                            )}
                            {customer.idPhotoDataUrl && (
                                <div>
                                    <p className={`mb-1 text-[11px] ${mutedCls}`}>{t.aadhaarIdPhoto}</p>
                                    <img
                                        src={customer.idPhotoDataUrl}
                                        alt={t.aadhaarIdPhoto}
                                        className="h-24 w-full rounded-xl object-cover border border-black/10"
                                    />
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </section>

            {/* Full Payment & Disbursement Logs */}
            <section className={`overflow-hidden rounded-2xl border ${cardCls}`}>
                <div
                    className={`flex items-center justify-between border-b px-5 py-3.5 ${
                        isDark ? "border-[#2d2e30]" : "border-[#e8eaed]"
                    }`}
                >
                    <div className="flex items-center gap-2">
                        <Clock className={`h-4 w-4 ${mutedCls}`} />
                        <h2 className="text-base font-semibold">{t.paymentLogs}</h2>
                    </div>
                    <span className={`text-xs ${mutedCls}`}>{totals.allLogs.length}</span>
                </div>

                {totals.allLogs.length === 0 ? (
                    <p className={`p-6 text-center text-sm ${mutedCls}`}>{t.noLogsYet}</p>
                ) : (
                    <div className="divide-y divide-inherit">
                        {totals.allLogs.map((log) => (
                            <div
                                key={log.id}
                                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
                            >
                                <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="text-sm font-semibold">
                                            {log.txType === "COLLECTION" ? "+" : "-"}
                                            {formatInrFromPaise(log.amountPaise)}
                                        </span>
                                        {log.txType === "COLLECTION" && log.variancePaise > 0 && (
                                            <span
                                                className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                                                    isDark
                                                        ? "bg-[#81c995]/15 text-[#81c995]"
                                                        : "bg-[#e6f4ea] text-[#137333]"
                                                }`}
                                            >
                                                {t.extraAdvanceTag} (+
                                                {formatInrFromPaise(log.variancePaise)})
                                            </span>
                                        )}
                                        {log.txType === "COLLECTION" && log.variancePaise < 0 && (
                                            <span
                                                className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                                                    isDark
                                                        ? "bg-[#fdd663]/15 text-[#fdd663]"
                                                        : "bg-[#fef7e0] text-[#b06000]"
                                                }`}
                                            >
                                                {t.partialDueTag} (
                                                {formatInrFromPaise(Math.abs(log.variancePaise))})
                                            </span>
                                        )}
                                        {log.txType === "COLLECTION" && log.variancePaise === 0 && (
                                            <span
                                                className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                                                    isDark
                                                        ? "bg-[#292a2d] text-[#9aa0a6]"
                                                        : "bg-[#f1f3f4] text-[#5f6368]"
                                                }`}
                                            >
                                                {t.fullEmiTag}
                                            </span>
                                        )}
                                        {log.txType === "DISBURSEMENT" && (
                                            <span
                                                className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                                                    isDark
                                                        ? "bg-[#8ab4f8]/15 text-[#8ab4f8]"
                                                        : "bg-[#e8f0fe] text-[#1a73e8]"
                                                }`}
                                            >
                                                DISBURSEMENT
                                            </span>
                                        )}
                                    </div>
                                    <p className={`mt-0.5 text-xs ${mutedCls}`}>
                                        {new Date(log.recordedAt).toLocaleString("en-IN", {
                                            day: "2-digit",
                                            month: "short",
                                            year: "numeric",
                                            hour: "2-digit",
                                            minute: "2-digit",
                                        })}{" "}
                                        • {log.agentName} • {log.note}
                                    </p>
                                </div>

                                <div className="text-right text-xs">
                                    <p className="font-medium">
                                        {t.debtAfter}: {formatInrFromPaise(log.remainingDebtAfterPaise)}
                                    </p>
                                    {log.runningAdvanceAfterPaise > 0 && (
                                        <p className={isDark ? "text-[#81c995]" : "text-[#1e8e3e]"}>
                                            {t.advanceCredit}:{" "}
                                            {formatInrFromPaise(log.runningAdvanceAfterPaise)}
                                        </p>
                                    )}
                                    {log.runningDueAfterPaise > 0 && (
                                        <p className={isDark ? "text-[#f28b82]" : "text-[#d93025]"}>
                                            {t.carryForwardDue}:{" "}
                                            {formatInrFromPaise(log.runningDueAfterPaise)}
                                        </p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </CashflowShell>
    );
}

export default function CashflowCustomerProfilePage() {
    return (
        <Suspense fallback={null}>
            <CustomerProfileContent />
        </Suspense>
    );
}
