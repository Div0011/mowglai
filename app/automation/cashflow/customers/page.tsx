"use client";

import Link from "next/link";
import { ChevronRight, Plus, ShieldAlert } from "lucide-react";
import { CashflowShell } from "@/components/cashflow/CashflowShell";
import { COPY } from "@/lib/cashflow/i18n";
import { computeLoanBalanceStatus, formatInrFromPaise } from "@/lib/cashflow/math";
import { useCashflowApp } from "@/lib/cashflow/useCashflowApp";

export default function CashflowCustomersPage() {
    const { state, session, updateSession, ready } = useCashflowApp();

    const t = COPY[session.lang];
    const isDark = session.theme === "dark";

    if (!ready || !state) {
        return (
            <CashflowShell session={session} onUpdateSession={updateSession} activeTab="customers">
                <div className="min-h-[60vh]" />
            </CashflowShell>
        );
    }

    const visibleCustomers = state.customers.filter((c) => {
        if (session.role === "AGENT") return c.allocatedAgentId === session.agentId;
        if (session.role === "SUB_ADMIN") return c.cellCode === session.cellCode;
        return true;
    });

    const cardCls = isDark
        ? "border-white/10 bg-[#18191c]/85 backdrop-blur-xl"
        : "border-black/[0.08] bg-white/90 backdrop-blur-xl";
    const mutedCls = isDark ? "text-[#9aa0a6]" : "text-[#5f6368]";

    return (
        <CashflowShell session={session} onUpdateSession={updateSession} activeTab="customers">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-xl font-semibold sm:text-2xl">{t.customersTitle}</h1>
                    <p className={`mt-0.5 text-sm ${mutedCls}`}>{t.customersSubtitle}</p>
                </div>

                {session.role !== "AGENT" && (
                    <Link
                        href="/automation/cashflow/customers/new"
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#1a73e8] px-4 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-[#1765cc]"
                    >
                        <Plus className="h-4 w-4" />
                        {t.addCustomer}
                    </Link>
                )}
            </div>

            <div className={`overflow-hidden rounded-2xl border ${cardCls}`}>
                <div
                    className={`flex items-center justify-between border-b px-5 py-3.5 ${
                        isDark ? "border-white/10" : "border-black/[0.08]"
                    }`}
                >
                    <h2 className="text-base font-semibold">
                        {t.customerList} ({visibleCustomers.length})
                    </h2>
                </div>

                <div className="divide-y divide-inherit">
                    {visibleCustomers.length === 0 && (
                        <p className={`p-8 text-center text-sm ${mutedCls}`}>{t.noLogsYet}</p>
                    )}
                    {visibleCustomers.map((c) => {
                        const voided = c.clientStatus === "SUPERSEDED";
                        const custLoans = state.loans.filter((l) => l.customerId === c.customerId);
                        const activeLoan =
                            custLoans.find((l) => l.status !== "CLOSED") || custLoans[0];
                        const totalTaken = custLoans.reduce((s, l) => s + l.principalPaise, 0);
                        const totalPaid = custLoans.reduce((s, l) => s + l.collectedPaise, 0);
                        const bal = activeLoan
                            ? computeLoanBalanceStatus(activeLoan, state.transactions)
                            : null;
                        const assignedAgent = state.agents.find((a) => a.id === c.allocatedAgentId);

                        return (
                            <div
                                key={c.customerId}
                                className={`flex flex-wrap items-center justify-between gap-4 px-5 py-4 transition ${
                                    voided
                                        ? "opacity-50"
                                        : isDark
                                          ? "hover:bg-white/[0.03]"
                                          : "hover:bg-black/[0.02]"
                                }`}
                            >
                                <Link
                                    href={`/automation/cashflow/profile?id=${encodeURIComponent(c.customerId)}`}
                                    className="flex min-w-[220px] flex-1 items-center gap-3.5"
                                >
                                    {c.facePhotoDataUrl ? (
                                        <img
                                            src={c.facePhotoDataUrl}
                                            alt={c.fullName}
                                            className="h-11 w-11 shrink-0 rounded-full object-cover border border-black/10"
                                        />
                                    ) : (
                                        <div
                                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                                                isDark
                                                    ? "bg-[#8ab4f8]/15 text-[#8ab4f8]"
                                                    : "bg-[#e8f0fe] text-[#1a73e8]"
                                            }`}
                                        >
                                            {c.fullName.slice(0, 1).toUpperCase()}
                                        </div>
                                    )}
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-semibold">
                                            {c.fullName}{" "}
                                            <span
                                                className={`ml-1 font-mono text-xs font-normal ${
                                                    isDark ? "text-[#8ab4f8]" : "text-[#1a73e8]"
                                                }`}
                                            >
                                                {c.customerId}
                                            </span>
                                        </p>
                                        <p className={`truncate text-xs ${mutedCls}`}>
                                            {c.city ? `${c.city}, ${c.stateName || ""}` : c.address} •{" "}
                                            {assignedAgent?.name || c.cellCode}
                                        </p>
                                    </div>
                                </Link>

                                <div className="flex flex-wrap items-center gap-4 text-xs">
                                    <div>
                                        <p className={mutedCls}>{t.tookAmount}</p>
                                        <p className="font-semibold">
                                            {formatInrFromPaise(totalTaken)}
                                        </p>
                                    </div>
                                    <div>
                                        <p className={mutedCls}>{t.paidAmount}</p>
                                        <p
                                            className={`font-semibold ${
                                                isDark ? "text-[#81c995]" : "text-[#1e8e3e]"
                                            }`}
                                        >
                                            {formatInrFromPaise(totalPaid)}
                                        </p>
                                    </div>
                                    {bal && (
                                        <div>
                                            <p className={mutedCls}>{t.currentDebt}</p>
                                            <p className="font-semibold">
                                                {formatInrFromPaise(bal.remainingDebtPaise)}
                                            </p>
                                        </div>
                                    )}

                                    <div className="flex items-center gap-2">
                                        {!voided && (
                                            <Link
                                                href={`/automation/cashflow/customers/new?void=${encodeURIComponent(c.customerId)}`}
                                                className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium ${
                                                    isDark
                                                        ? "border-[#fdd663]/40 text-[#fdd663]"
                                                        : "border-[#f9ab00] text-[#b06000]"
                                                }`}
                                            >
                                                <ShieldAlert className="h-3 w-3" />
                                                {t.voidReissue}
                                            </Link>
                                        )}
                                        <Link
                                            href={`/automation/cashflow/profile?id=${encodeURIComponent(c.customerId)}`}
                                            className={`inline-flex h-8 w-8 items-center justify-center rounded-full border ${
                                                isDark ? "border-white/10" : "border-black/10"
                                            }`}
                                        >
                                            <ChevronRight className="h-4 w-4" />
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {session.role === "AGENT" && (
                <Link
                    href="/automation/cashflow/customers/new"
                    className="fixed bottom-24 right-4 z-30 inline-flex items-center gap-2 rounded-full bg-[#1a73e8] px-4 py-3 text-xs font-semibold text-white shadow-lg transition hover:bg-[#1765cc] md:bottom-8 md:right-8"
                >
                    <Plus className="h-4 w-4" />
                    {t.addCustomer}
                </Link>
            )}
        </CashflowShell>
    );
}
