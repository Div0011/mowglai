"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
    ArrowRight,
    Bot,
    Database,
    GitBranch,
    MessageSquare,
    ShieldCheck,
    Workflow,
    Zap,
    BarChart3,
    Landmark,
    ExternalLink,
} from "lucide-react";

const AUTOMATION_STEPS = [
    {
        step: "01",
        title: "Audit & Map",
        desc: "Spot manual bottlenecks with the highest ROI.",
        icon: Workflow,
    },
    {
        step: "02",
        title: "Connect Stack",
        desc: "Wire APIs, CRMs, webhooks, and AI agents.",
        icon: GitBranch,
    },
    {
        step: "03",
        title: "Guardrails",
        desc: "Test retries, fallbacks, and approval checks.",
        icon: ShieldCheck,
    },
    {
        step: "04",
        title: "Run 24/7",
        desc: "Deploy live with real-time monitoring.",
        icon: Zap,
    },
];

const AUTOMATION_CAPABILITIES = [
    {
        title: "AI Lead & WhatsApp Bots",
        desc: "24/7 lead qualification, quotes, and CRM sync.",
        icon: MessageSquare,
    },
    {
        title: "CRM & Ops Pipelines",
        desc: "Automated invoicing, onboarding, and team alerts.",
        icon: Database,
    },
    {
        title: "Custom AI Agents",
        desc: "Assistants trained on your docs to resolve queries.",
        icon: Bot,
    },
    {
        title: "Reporting & Growth",
        desc: "Scheduled analytics digests and SEO tracking.",
        icon: BarChart3,
    },
];

export default function AutomationSection() {
    return (
        <section
            id="automation-section"
            className="relative w-full py-20 md:py-28 z-20 overflow-hidden content-visibility-auto gpu-accelerate"
        >
            <div className="container mx-auto px-6 max-w-7xl relative z-10 flex flex-col gap-12 md:gap-16">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: "-50px" }}
                        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                        className="space-y-3 max-w-2xl"
                    >
                        <div className="flex items-center gap-3 text-primary font-display font-bold text-xs tracking-[0.4em] uppercase">
                            <div className="w-10 h-[1.5px] bg-primary" />
                            Automation Engineering
                        </div>
                        <h2 className="text-4xl md:text-6xl lg:text-7xl font-display font-black tracking-normal text-foreground uppercase leading-[1.1]">
                            We Build <span className="text-primary italic">Automations</span>
                        </h2>
                        <p className="text-foreground/75 text-sm md:text-base font-normal leading-relaxed">
                            AI agents, WhatsApp flows, and CRM pipelines built to run your business on autopilot.
                        </p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: "-50px" }}
                        transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                        className="shrink-0 flex flex-wrap items-center gap-4"
                    >
                        <Link
                            href="/automation"
                            className="group inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold tracking-wide text-primary-foreground transition-all duration-200 hover:opacity-90"
                        >
                            <span>Open Automation Hub</span>
                            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                        </Link>
                        <Link
                            href="/start-project"
                            className="group inline-flex items-center gap-2 text-sm md:text-base font-medium tracking-wide text-foreground underline underline-offset-8 decoration-primary/60 hover:text-primary hover:decoration-primary transition-colors duration-200"
                        >
                            <span>Automate your workflow</span>
                            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                        </Link>
                    </motion.div>
                </div>

                {/* Part 1: How We Make Automations */}
                <div className="space-y-5">
                    <div className="text-xs font-mono font-bold uppercase tracking-[0.25em] text-primary/80">
                        How We Make Automations
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {AUTOMATION_STEPS.map((item, idx) => {
                            const Icon = item.icon;
                            return (
                                <motion.div
                                    key={item.step}
                                    initial={{ opacity: 0, y: 24 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, margin: "-40px" }}
                                    transition={{ duration: 0.6, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                                    className="group relative p-6 rounded-2xl border border-foreground/10 bg-background/40 backdrop-blur-sm hover:border-primary/40 transition-all duration-300"
                                >
                                    <div className="flex items-center justify-between mb-4">
                                        <span className="font-mono text-xs font-bold text-primary tracking-widest">
                                            STEP {item.step}
                                        </span>
                                        <div className="p-2.5 rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
                                            <Icon className="w-4 h-4" />
                                        </div>
                                    </div>
                                    <h3 className="text-lg font-display font-black uppercase tracking-tight text-foreground mb-2">
                                        {item.title}
                                    </h3>
                                    <p className="text-sm text-foreground/70 leading-relaxed">
                                        {item.desc}
                                    </p>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>

                {/* Part 2: What We Automate */}
                <div className="space-y-5">
                    <div className="text-xs font-mono font-bold uppercase tracking-[0.25em] text-primary/80">
                        What We Automate
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {AUTOMATION_CAPABILITIES.map((cap, idx) => {
                            const Icon = cap.icon;
                            return (
                                <motion.div
                                    key={cap.title}
                                    initial={{ opacity: 0, y: 24 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, margin: "-40px" }}
                                    transition={{ duration: 0.6, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                                    className="group flex items-start gap-4 p-6 rounded-2xl border border-foreground/10 bg-background/40 backdrop-blur-sm hover:border-primary/35 transition-all duration-300"
                                >
                                    <div className="p-3 rounded-xl bg-primary/10 text-primary shrink-0 group-hover:scale-105 transition-transform duration-300">
                                        <Icon className="w-5 h-5" />
                                    </div>
                                    <div className="space-y-1.5">
                                        <h3 className="text-base md:text-lg font-display font-black uppercase tracking-tight text-foreground">
                                            {cap.title}
                                        </h3>
                                        <p className="text-sm text-foreground/75 leading-relaxed">
                                            {cap.desc}
                                        </p>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>

                {/* Part 3: Live Automation Systems */}
                <div className="space-y-5">
                    <div className="text-xs font-mono font-bold uppercase tracking-[0.25em] text-primary/80">
                        Live Automation Systems
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="group flex flex-col justify-between gap-5 p-6 rounded-2xl border border-foreground/10 bg-background/50 backdrop-blur-sm hover:border-primary/40 transition-all duration-300">
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
                                        <Bot className="w-5 h-5" />
                                    </div>
                                    <span className="text-[11px] font-mono uppercase tracking-wider text-primary">
                                        Outreach Suite
                                    </span>
                                </div>
                                <h3 className="text-lg md:text-xl font-display font-black uppercase tracking-tight text-foreground">
                                    Outreach Automation Dashboard
                                </h3>
                                <p className="text-sm text-foreground/75 leading-relaxed">
                                    Automated outreach pipeline and lead workflow dashboard, accessible directly
                                    from our Automation Hub or in a dedicated tab.
                                </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-3">
                                <a
                                    href="https://outreach-dashboard-sandy.vercel.app/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition hover:opacity-90"
                                >
                                    <span>Open Outreach Tool</span>
                                    <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                                <Link
                                    href="/automation"
                                    className="inline-flex items-center gap-1.5 rounded-full border border-foreground/15 px-4 py-2 text-xs font-medium text-foreground transition hover:border-primary/50 hover:text-primary"
                                >
                                    <span>Open in Hub</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                </Link>
                            </div>
                        </div>

                        <div className="group flex flex-col justify-between gap-5 p-6 rounded-2xl border border-primary/25 bg-background/50 backdrop-blur-sm hover:border-primary/50 transition-all duration-300">
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
                                        <Landmark className="w-5 h-5" />
                                    </div>
                                    <span className="text-[11px] font-mono uppercase tracking-wider text-primary">
                                        EN / हिन्दी • Light / Dark
                                    </span>
                                </div>
                                <h3 className="text-lg md:text-xl font-display font-black uppercase tracking-tight text-foreground">
                                    Micro-Lending Cash Flow Register
                                </h3>
                                <p className="text-sm text-foreground/75 leading-relaxed">
                                    Simple daily collection register with Admin, Sub-Admin, and Agent login,
                                    immutable Aadhaar KYC IDs, and daily/weekly/monthly EMI calculation.
                                </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-3">
                                <Link
                                    href="/automation/cashflow"
                                    className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition hover:opacity-90"
                                >
                                    <span>Launch Cash Flow System</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
