"use client";

import { useState } from "react";
import Link from "next/link";
import {
    ArrowLeft,
    ArrowUpRight,
    Bot,
    CheckCircle2,
    ExternalLink,
    Landmark,
    Maximize2,
    Minimize2,
    RefreshCw,
    ShieldCheck,
    Sparkles,
    Users,
    Workflow,
} from "lucide-react";

const OUTREACH_URL = "https://outreach-dashboard-sandy.vercel.app/";

export default function AutomationHubPage() {
    const [iframeKey, setIframeKey] = useState(0);
    const [expanded, setExpanded] = useState(false);

    return (
        <main className="min-h-screen bg-[#060908] text-zinc-100 selection:bg-emerald-500/30 selection:text-emerald-200">
            {/* Ambient background glow */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-emerald-500/10 blur-[120px]" />
                <div className="absolute bottom-0 right-1/4 h-96 w-96 rounded-full bg-cyan-500/10 blur-[120px]" />
            </div>

            <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                {/* Top Navigation Bar */}
                <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
                    <div className="flex items-center gap-4">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-zinc-300 transition hover:border-emerald-400/40 hover:bg-emerald-500/10 hover:text-white"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" />
                            Back to Mowglai
                        </Link>
                        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold tracking-wide text-emerald-300">
                            <Workflow className="h-3.5 w-3.5" />
                            AUTOMATION SUITE
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <Link
                            href="/automation/cashflow"
                            className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-4 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-emerald-400"
                        >
                            <Landmark className="h-3.5 w-3.5" />
                            Launch Cash Flow Register
                            <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>
                </div>

                {/* Hero Header */}
                <div className="mb-10 grid gap-6 lg:grid-cols-12 lg:items-end">
                    <div className="lg:col-span-8">
                        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400">
                            Mowglai Operational Systems
                        </p>
                        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">
                            Automation &amp; Cash Flow Hub
                        </h1>
                        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
                            Unified command center combining our automated outreach intelligence workspace with the
                            real-time Micro-Lending Cash Flow Management System for field operations.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
                        <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
                            <p className="text-[11px] uppercase tracking-wider text-zinc-500">Active Modules</p>
                            <p className="mt-0.5 text-lg font-semibold text-white">2 Live Systems</p>
                        </div>
                        <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-3">
                            <p className="text-[11px] uppercase tracking-wider text-emerald-400/80">Sync Engine</p>
                            <p className="mt-0.5 text-lg font-semibold text-emerald-300">Real-Time</p>
                        </div>
                    </div>
                </div>

                {/* Module 1: Micro-Lending Cash Flow Management System Card */}
                <section className="mb-10 overflow-hidden rounded-3xl border border-emerald-500/25 bg-gradient-to-br from-emerald-950/40 via-zinc-950/90 to-zinc-950 p-6 sm:p-8">
                    <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
                        <div className="lg:col-span-7">
                            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
                                <Sparkles className="h-3.5 w-3.5" />
                                New System • Real-Time Multi-Role Ledger
                            </div>
                            <h2 className="text-2xl font-bold text-white sm:text-3xl">
                                Micro-Lending Cash Flow Management System
                            </h2>
                            <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                                Purpose-built cash register and lending engine for small-bank &amp; micro-finance
                                operations. Calculate daily, weekly, or monthly EMIs with paise-level precision,
                                enforce immutable Customer IDs with Aadhaar KYC, and sync field collections across
                                Admin, Sub-Admin, and Agent dashboards instantly.
                            </p>

                            <div className="mt-6 grid gap-3 sm:grid-cols-2">
                                <div className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] p-3">
                                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                                    <div>
                                        <p className="text-xs font-semibold text-white">EMI &amp; Interest Engine</p>
                                        <p className="text-[11px] text-zinc-400">
                                            Daily / Weekly / Monthly schedules (e.g., ₹5,000 over 365 days)
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] p-3">
                                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                                    <div>
                                        <p className="text-xs font-semibold text-white">Immutable Customer IDs</p>
                                        <p className="text-[11px] text-zinc-400">
                                            Aadhaar, email &amp; address locked; void &amp; reissue on entry error
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] p-3">
                                    <Users className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                                    <div>
                                        <p className="text-xs font-semibold text-white">3-Tier Dashboards</p>
                                        <p className="text-[11px] text-zinc-400">
                                            Admin, Sub-Admin &amp; mobile-first Field Agent cash register
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] p-3">
                                    <Landmark className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                                    <div>
                                        <p className="text-xs font-semibold text-white">Analytics &amp; Excel Export</p>
                                        <p className="text-[11px] text-zinc-400">
                                            Disbursed vs. Collected charts, RM/Cell % metrics &amp; monthly reports
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-black/50 p-6 lg:col-span-5">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                                    Instant Role Access
                                </p>
                                <div className="mt-3 space-y-2.5 text-xs text-zinc-300">
                                    <div className="flex items-center justify-between rounded-lg border border-white/5 bg-white/[0.03] px-3 py-2">
                                        <span>Admin Command</span>
                                        <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                                            Master Cells &amp; Reports
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between rounded-lg border border-white/5 bg-white/[0.03] px-3 py-2">
                                        <span>Sub-Admin Desk</span>
                                        <span className="rounded bg-cyan-500/15 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">
                                            Regional &amp; Agent Ops
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between rounded-lg border border-white/5 bg-white/[0.03] px-3 py-2">
                                        <span>Field Agent Register</span>
                                        <span className="rounded bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                                            Mobile Collection Entry
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <Link
                                href="/automation/cashflow"
                                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3.5 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400"
                            >
                                Open Cash Flow Management System
                                <ArrowUpRight className="h-4 w-4" />
                            </Link>
                        </div>
                    </div>
                </section>

                {/* Module 2: Outreach Automation Dashboard (Embedded + External Launcher) */}
                <section className="overflow-hidden rounded-3xl border border-white/10 bg-zinc-950/90">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-6 py-4">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-300">
                                <Bot className="h-5 w-5" />
                            </div>
                            <div>
                                <h2 className="text-base font-semibold text-white sm:text-lg">
                                    Outreach Automation Dashboard
                                </h2>
                                <p className="text-xs text-zinc-400">
                                    Live embedded workspace •{" "}
                                    <span className="text-zinc-300">{OUTREACH_URL}</span>
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setIframeKey((k) => k + 1)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-zinc-300 transition hover:bg-white/10 hover:text-white"
                                title="Reload Outreach Dashboard"
                            >
                                <RefreshCw className="h-3.5 w-3.5" />
                                Reload
                            </button>
                            <button
                                type="button"
                                onClick={() => setExpanded((prev) => !prev)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-zinc-300 transition hover:bg-white/10 hover:text-white"
                            >
                                {expanded ? (
                                    <>
                                        <Minimize2 className="h-3.5 w-3.5" />
                                        Compact
                                    </>
                                ) : (
                                    <>
                                        <Maximize2 className="h-3.5 w-3.5" />
                                        Expand
                                    </>
                                )}
                            </button>
                            <a
                                href={OUTREACH_URL}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-zinc-200"
                            >
                                Open in New Tab
                                <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                        </div>
                    </div>

                    <div className="relative w-full bg-black">
                        <iframe
                            key={iframeKey}
                            src={OUTREACH_URL}
                            title="Mowglai Outreach Automation Dashboard"
                            className={`w-full border-0 transition-all duration-300 ${
                                expanded ? "h-[82vh]" : "h-[640px]"
                            }`}
                            allow="clipboard-read; clipboard-write"
                        />
                    </div>
                </section>
            </div>
        </main>
    );
}
