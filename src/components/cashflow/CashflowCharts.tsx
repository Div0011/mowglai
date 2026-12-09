"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { BarChart3, PieChart } from "lucide-react";
import { CashflowLang } from "@/lib/cashflow/i18n";
import { formatInrFromPaise } from "@/lib/cashflow/math";
import { CashflowLoan, CashTransaction } from "@/lib/cashflow/store";

interface CashflowChartsProps {
    transactions: CashTransaction[];
    loans: CashflowLoan[];
    isDark: boolean;
    lang: CashflowLang;
    scopeLabel?: string;
}

export function CashflowCharts({
    transactions,
    loans,
    isDark,
    lang,
    scopeLabel,
}: CashflowChartsProps) {
    const isHi = lang === "hi";

    const chartData = useMemo(() => {
        const days: Array<{
            key: string;
            label: string;
            collected: number;
            disbursed: number;
        }> = [];
        const now = new Date();
        for (let i = 6; i >= 0; i--) {
            const d = new Date(now);
            d.setDate(now.getDate() - i);
            const key = d.toISOString().slice(0, 10);
            const label = d.toLocaleDateString(isHi ? "hi-IN" : "en-IN", {
                day: "2-digit",
                month: "short",
            });
            days.push({ key, label, collected: 0, disbursed: 0 });
        }

        const dayMap = new Map(days.map((d) => [d.key, d]));
        for (const tx of transactions) {
            const k = tx.recordedAt.slice(0, 10);
            const bucket = dayMap.get(k);
            if (!bucket) continue;
            if (tx.txType === "COLLECTION") bucket.collected += tx.amountPaise;
            else bucket.disbursed += tx.amountPaise;
        }

        const maxVal = Math.max(
            1,
            ...days.map((d) => Math.max(d.collected, d.disbursed))
        );

        const totalPayable = loans.reduce((s, l) => s + l.totalPayablePaise, 0);
        const totalCollected = loans.reduce((s, l) => s + l.collectedPaise, 0);
        const totalDue = Math.max(0, totalPayable - totalCollected);
        const recoveryPct =
            totalPayable > 0 ? Math.min(100, Math.round((totalCollected / totalPayable) * 1000) / 10) : 0;

        return { days, maxVal, totalPayable, totalCollected, totalDue, recoveryPct };
    }, [transactions, loans, isHi]);

    const cardCls = isDark
        ? "border-white/10 bg-[#18191c]/85 backdrop-blur-xl"
        : "border-black/[0.08] bg-white/90 backdrop-blur-xl";
    const mutedCls = isDark ? "text-[#9aa0a6]" : "text-[#5f6368]";

    // SVG Donut Ring geometry
    const radius = 44;
    const circumference = 2 * Math.PI * radius;
    const dashOffset = circumference - (chartData.recoveryPct / 100) * circumference;

    return (
        <div className="grid gap-4 lg:grid-cols-12">
            {/* 7-Day Disbursed vs Collected Bar Chart */}
            <div className={`rounded-2xl border p-5 lg:col-span-8 ${cardCls}`}>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                        <BarChart3
                            className={`h-4 w-4 ${isDark ? "text-[#8ab4f8]" : "text-[#1a73e8]"}`}
                        />
                        <h3 className="text-sm font-semibold">
                            {isHi ? "पिछले 7 दिनों का कैशफ़्लो" : "7-Day Cash Flow"}
                            {scopeLabel ? ` • ${scopeLabel}` : ""}
                        </h3>
                    </div>
                    <div className={`flex items-center gap-3 text-[11px] ${mutedCls}`}>
                        <span className="inline-flex items-center gap-1.5">
                            <span
                                className={`h-2.5 w-2.5 rounded-sm ${
                                    isDark ? "bg-[#8ab4f8]" : "bg-[#1a73e8]"
                                }`}
                            />
                            {isHi ? "वितरण" : "Disbursed"}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <span
                                className={`h-2.5 w-2.5 rounded-sm ${
                                    isDark ? "bg-[#81c995]" : "bg-[#1e8e3e]"
                                }`}
                            />
                            {isHi ? "वसूली" : "Collected"}
                        </span>
                    </div>
                </div>

                <div className="grid h-44 grid-cols-7 items-end gap-2 pt-2">
                    {chartData.days.map((d) => {
                        const dPct =
                            d.disbursed > 0
                                ? Math.max(8, Math.round((d.disbursed / chartData.maxVal) * 100))
                                : 0;
                        const cPct =
                            d.collected > 0
                                ? Math.max(8, Math.round((d.collected / chartData.maxVal) * 100))
                                : 0;
                        return (
                            <div key={d.key} className="flex h-full flex-col items-center justify-end gap-1.5">
                                <div className="flex h-32 w-full items-end justify-center gap-1">
                                    <motion.div
                                        initial={{ height: 0 }}
                                        animate={{ height: `${dPct}%` }}
                                        transition={{ duration: 0.45, ease: "easeOut" }}
                                        title={`${d.label} Disbursed: ${formatInrFromPaise(d.disbursed)}`}
                                        className={`w-2.5 rounded-t-md sm:w-3.5 ${
                                            isDark ? "bg-[#8ab4f8]/85" : "bg-[#1a73e8]/85"
                                        }`}
                                    />
                                    <motion.div
                                        initial={{ height: 0 }}
                                        animate={{ height: `${cPct}%` }}
                                        transition={{ duration: 0.45, delay: 0.05, ease: "easeOut" }}
                                        title={`${d.label} Collected: ${formatInrFromPaise(d.collected)}`}
                                        className={`w-2.5 rounded-t-md sm:w-3.5 ${
                                            isDark ? "bg-[#81c995]" : "bg-[#1e8e3e]"
                                        }`}
                                    />
                                </div>
                                <span className={`whitespace-nowrap text-[9px] sm:text-[10px] ${mutedCls}`}>
                                    {d.label}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Recovery Donut Ring */}
            <div className={`flex flex-col justify-between rounded-2xl border p-5 lg:col-span-4 ${cardCls}`}>
                <div className="flex items-center gap-2">
                    <PieChart
                        className={`h-4 w-4 ${isDark ? "text-[#81c995]" : "text-[#1e8e3e]"}`}
                    />
                    <h3 className="text-sm font-semibold">
                        {isHi ? "वसूली अनुपात" : "Recovery Split"}
                    </h3>
                </div>

                <div className="my-3 flex items-center justify-center">
                    <div className="relative flex h-28 w-28 items-center justify-center">
                        <svg className="h-28 w-28 -rotate-90" viewBox="0 0 112 112">
                            <circle
                                cx="56"
                                cy="56"
                                r={radius}
                                fill="none"
                                stroke={isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)"}
                                strokeWidth="10"
                            />
                            <motion.circle
                                cx="56"
                                cy="56"
                                r={radius}
                                fill="none"
                                stroke={isDark ? "#81c995" : "#1e8e3e"}
                                strokeWidth="10"
                                strokeLinecap="round"
                                strokeDasharray={circumference}
                                initial={{ strokeDashoffset: circumference }}
                                animate={{ strokeDashoffset: dashOffset }}
                                transition={{ duration: 0.65, ease: "easeOut" }}
                            />
                        </svg>
                        <div className="absolute text-center">
                            <p className="text-lg font-bold">{chartData.recoveryPct}%</p>
                            <p className={`text-[10px] ${mutedCls}`}>
                                {isHi ? "प्राप्त" : "Recovered"}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-2 border-t border-inherit pt-3 text-xs">
                    <div>
                        <p className={mutedCls}>{isHi ? "कुल वसूली" : "Collected"}</p>
                        <p className={`font-semibold ${isDark ? "text-[#81c995]" : "text-[#1e8e3e]"}`}>
                            {formatInrFromPaise(chartData.totalCollected)}
                        </p>
                    </div>
                    <div className="text-right">
                        <p className={mutedCls}>{isHi ? "कुल बकाया" : "Remaining"}</p>
                        <p className="font-semibold">{formatInrFromPaise(chartData.totalDue)}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
