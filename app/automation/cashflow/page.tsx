"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    AlertTriangle,
    ArrowLeft,
    ArrowUpRight,
    BarChart3,
    Building2,
    Calculator,
    CheckCircle2,
    Download,
    FileSpreadsheet,
    IndianRupee,
    Lock,
    Plus,
    Radio,
    RefreshCw,
    ShieldAlert,
    ShieldCheck,
    UserCheck,
    UserPlus,
    Users,
    Wallet,
} from "lucide-react";
import {
    InterestModel,
    RepaymentFrequency,
    calculateLoanSchedule,
    formatInrFromPaise,
} from "@/lib/cashflow/math";
import {
    CashflowCustomer,
    CashflowState,
    ClientStatus,
    UserRole,
    createImmutableCustomer,
    createLoanAndDisburse,
    exportCashflowExcelCsv,
    loadCashflowState,
    recordCashCollection,
    saveCashflowState,
    subscribeCashflowSync,
} from "@/lib/cashflow/store";

export default function MicroLendingCashflowPage() {
    const [state, setState] = useState<CashflowState | null>(null);
    const [role, setRole] = useState<UserRole>("ADMIN");
    const [activeCellFilter, setActiveCellFilter] = useState<string>("ALL");
    const [activeAgentId, setActiveAgentId] = useState<string>("agent-1");
    const [lastSyncAt, setLastSyncAt] = useState<string>("");
    const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

    // Calculator / Loan Disbursement state
    const [calcPrincipal, setCalcPrincipal] = useState<number>(5000);
    const [calcRate, setCalcRate] = useState<number>(24);
    const [calcTenure, setCalcTenure] = useState<number>(365);
    const [calcFreq, setCalcFreq] = useState<RepaymentFrequency>("DAILY");
    const [calcModel, setCalcModel] = useState<InterestModel>("FLAT");
    const [selectedLoanCustomerId, setSelectedLoanCustomerId] = useState<string>("");

    // Immutable Customer Onboarding state
    const [custName, setCustName] = useState("");
    const [custAadhaar, setCustAadhaar] = useState("");
    const [custEmail, setCustEmail] = useState("");
    const [custAddress, setCustAddress] = useState("");
    const [custCellCode, setCustCellCode] = useState("NCR-01");
    const [custRmName, setCustRmName] = useState("Aarav Mehta");
    const [custAgentId, setCustAgentId] = useState("agent-1");
    const [supersedingCustomerId, setSupersedingCustomerId] = useState<string | undefined>(undefined);

    // Agent Manual Collection state
    const [collectLoanId, setCollectLoanId] = useState<string>("");
    const [collectAmountInr, setCollectAmountInr] = useState<string>("");
    const [collectNote, setCollectNote] = useState<string>("");

    // Admin New Master Cell state
    const [newCellCode, setNewCellCode] = useState("");
    const [newCellName, setNewCellName] = useState("");
    const [newCellSubAdmin, setNewCellSubAdmin] = useState("");

    useEffect(() => {
        const initial = loadCashflowState();
        setState(initial);
        setLastSyncAt(new Date().toLocaleTimeString());
        if (initial.agents[0]) {
            setActiveAgentId(initial.agents[0].id);
            setCustAgentId(initial.agents[0].id);
        }
        const firstActiveCust = initial.customers.find((c) => c.clientStatus !== "SUPERSEDED");
        if (firstActiveCust) setSelectedLoanCustomerId(firstActiveCust.customerId);
        const firstActiveLoan = initial.loans.find((l) => l.status !== "CLOSED");
        if (firstActiveLoan) {
            setCollectLoanId(firstActiveLoan.id);
            setCollectAmountInr((firstActiveLoan.installmentPaise / 100).toFixed(2));
        }

        const unsub = subscribeCashflowSync((updated) => {
            setState(updated);
            setLastSyncAt(new Date().toLocaleTimeString());
        });
        return unsub;
    }, []);

    const showToast = (type: "ok" | "err", text: string) => {
        setToast({ type, text });
        setTimeout(() => setToast(null), 4000);
    };

    const schedulePreview = useMemo(() => {
        return calculateLoanSchedule({
            principalInr: Number.isFinite(calcPrincipal) ? calcPrincipal : 0,
            annualRatePct: Number.isFinite(calcRate) ? calcRate : 0,
            tenureCount: Number.isFinite(calcTenure) ? calcTenure : 1,
            frequency: calcFreq,
            model: calcModel,
        });
    }, [calcPrincipal, calcRate, calcTenure, calcFreq, calcModel]);

    const metrics = useMemo(() => {
        if (!state) {
            return {
                totalDisbursedPaise: 0,
                totalCollectedPaise: 0,
                outstandingPaise: 0,
                collectionPct: 0,
                activeCustomers: 0,
                supersededCustomers: 0,
                cellBreakdown: [] as Array<{
                    code: string;
                    name: string;
                    subAdminName: string;
                    disbursedPaise: number;
                    collectedPaise: number;
                    pct: number;
                }>,
                rmBreakdown: [] as Array<{
                    rmName: string;
                    clients: number;
                    disbursedPaise: number;
                    collectedPaise: number;
                    pct: number;
                }>,
            };
        }

        const totalDisbursedPaise = state.loans.reduce((acc, l) => acc + l.principalPaise, 0);
        const totalPayablePaise = state.loans.reduce((acc, l) => acc + l.totalPayablePaise, 0);
        const totalCollectedPaise = state.loans.reduce((acc, l) => acc + l.collectedPaise, 0);
        const outstandingPaise = Math.max(0, totalPayablePaise - totalCollectedPaise);
        const collectionPct =
            totalPayablePaise > 0 ? Math.round((totalCollectedPaise / totalPayablePaise) * 1000) / 10 : 0;

        const activeCustomers = state.customers.filter((c) => c.clientStatus !== "SUPERSEDED").length;
        const supersededCustomers = state.customers.filter((c) => c.clientStatus === "SUPERSEDED").length;

        const cellBreakdown = state.cells.map((cell) => {
            const cellCustomerIds = new Set(
                state.customers.filter((c) => c.cellCode === cell.code).map((c) => c.customerId)
            );
            const cellLoans = state.loans.filter((l) => cellCustomerIds.has(l.customerId));
            const disbursedPaise = cellLoans.reduce((s, l) => s + l.principalPaise, 0);
            const payablePaise = cellLoans.reduce((s, l) => s + l.totalPayablePaise, 0);
            const collectedPaise = cellLoans.reduce((s, l) => s + l.collectedPaise, 0);
            const pct = payablePaise > 0 ? Math.round((collectedPaise / payablePaise) * 1000) / 10 : 0;
            return {
                code: cell.code,
                name: cell.name,
                subAdminName: cell.subAdminName,
                disbursedPaise,
                collectedPaise,
                pct,
            };
        });

        const rmMap = new Map<
            string,
            { clients: number; disbursedPaise: number; payablePaise: number; collectedPaise: number }
        >();
        for (const c of state.customers) {
            if (c.clientStatus === "SUPERSEDED") continue;
            const entry = rmMap.get(c.rmName) || {
                clients: 0,
                disbursedPaise: 0,
                payablePaise: 0,
                collectedPaise: 0,
            };
            entry.clients += 1;
            const custLoans = state.loans.filter((l) => l.customerId === c.customerId);
            entry.disbursedPaise += custLoans.reduce((s, l) => s + l.principalPaise, 0);
            entry.payablePaise += custLoans.reduce((s, l) => s + l.totalPayablePaise, 0);
            entry.collectedPaise += custLoans.reduce((s, l) => s + l.collectedPaise, 0);
            rmMap.set(c.rmName, entry);
        }

        const rmBreakdown = Array.from(rmMap.entries()).map(([rmName, v]) => ({
            rmName,
            clients: v.clients,
            disbursedPaise: v.disbursedPaise,
            collectedPaise: v.collectedPaise,
            pct: v.payablePaise > 0 ? Math.round((v.collectedPaise / v.payablePaise) * 1000) / 10 : 0,
        }));

        return {
            totalDisbursedPaise,
            totalCollectedPaise,
            outstandingPaise,
            collectionPct,
            activeCustomers,
            supersededCustomers,
            cellBreakdown,
            rmBreakdown,
        };
    }, [state]);

    if (!state) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#060908] text-sm text-zinc-400">
                Initializing Cash Flow Engine...
            </div>
        );
    }

    const handleCreateCustomer = (e: React.FormEvent) => {
        e.preventDefault();
        const res = createImmutableCustomer(state, {
            fullName: custName,
            aadhaarRaw: custAadhaar,
            email: custEmail,
            address: custAddress,
            cellCode: custCellCode,
            rmName: custRmName,
            allocatedAgentId: custAgentId,
            parentCustomerId: supersedingCustomerId,
        });
        if (!res.ok) {
            showToast("err", res.error);
            return;
        }
        setState(res.state);
        setSelectedLoanCustomerId(res.customer.customerId);
        setLastSyncAt(new Date().toLocaleTimeString());
        showToast(
            "ok",
            supersedingCustomerId
                ? `Voided ${supersedingCustomerId} & issued immutable ID ${res.customer.customerId}`
                : `Created immutable Customer ID ${res.customer.customerId}`
        );
        setCustName("");
        setCustAadhaar("");
        setCustEmail("");
        setCustAddress("");
        setSupersedingCustomerId(undefined);
    };

    const handleStartSupersede = (cust: CashflowCustomer) => {
        setSupersedingCustomerId(cust.customerId);
        setCustName(cust.fullName);
        setCustEmail(cust.email);
        setCustAddress(cust.address);
        setCustCellCode(cust.cellCode);
        setCustRmName(cust.rmName);
        setCustAgentId(cust.allocatedAgentId);
        setCustAadhaar("");
        showToast("ok", `Re-issuing new ID to replace ${cust.customerId}. Enter Aadhaar to confirm.`);
    };

    const handleDisburseLoan = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedLoanCustomerId) {
            showToast("err", "Select an active customer first.");
            return;
        }
        if (calcPrincipal <= 0 || calcTenure <= 0) {
            showToast("err", "Principal and tenure must be positive.");
            return;
        }
        const next = createLoanAndDisburse(state, {
            customerId: selectedLoanCustomerId,
            principalInr: calcPrincipal,
            annualRatePct: calcRate,
            tenureCount: calcTenure,
            frequency: calcFreq,
            model: calcModel,
            agentId: activeAgentId,
        });
        setState(next);
        setLastSyncAt(new Date().toLocaleTimeString());
        if (next.loans[0]) {
            setCollectLoanId(next.loans[0].id);
            setCollectAmountInr((next.loans[0].installmentPaise / 100).toFixed(2));
        }
        showToast("ok", `Disbursed ₹${calcPrincipal} to ${selectedLoanCustomerId}`);
    };

    const handleRecordCollection = (e: React.FormEvent) => {
        e.preventDefault();
        const amt = Number(collectAmountInr);
        if (!collectLoanId || !Number.isFinite(amt) || amt <= 0) {
            showToast("err", "Enter a valid collection amount.");
            return;
        }
        const next = recordCashCollection(state, {
            loanId: collectLoanId,
            amountInr: amt,
            agentId: activeAgentId,
            note: collectNote,
        });
        setState(next);
        setLastSyncAt(new Date().toLocaleTimeString());
        setCollectNote("");
        showToast("ok", `Recorded ₹${amt.toFixed(2)} collection — synced across all dashboards.`);
    };

    const handleAddCell = (e: React.FormEvent) => {
        e.preventDefault();
        const code = newCellCode.trim().toUpperCase();
        if (!code || !newCellName.trim() || !newCellSubAdmin.trim()) {
            showToast("err", "Fill in Cell Code, Name, and Sub-Admin.");
            return;
        }
        if (state.cells.some((c) => c.code === code)) {
            showToast("err", `Cell ${code} already exists.`);
            return;
        }
        const next: CashflowState = {
            ...state,
            cells: [
                ...state.cells,
                {
                    id: `cell-${Date.now()}`,
                    code,
                    name: newCellName.trim(),
                    subAdminName: newCellSubAdmin.trim(),
                },
            ],
        };
        saveCashflowState(next);
        setState(next);
        setNewCellCode("");
        setNewCellName("");
        setNewCellSubAdmin("");
        showToast("ok", `Added Master Cell ${code}`);
    };

    const handleReassignAgent = (customerId: string, newAgentId: string) => {
        const next: CashflowState = {
            ...state,
            customers: state.customers.map((c) =>
                c.customerId === customerId ? { ...c, allocatedAgentId: newAgentId } : c
            ),
        };
        saveCashflowState(next);
        setState(next);
        showToast("ok", `Reassigned ${customerId} to ${state.agents.find((a) => a.id === newAgentId)?.name || newAgentId}`);
    };

    const handleUpdateStatus = (customerId: string, status: ClientStatus) => {
        const next: CashflowState = {
            ...state,
            customers: state.customers.map((c) =>
                c.customerId === customerId ? { ...c, clientStatus: status } : c
            ),
        };
        saveCashflowState(next);
        setState(next);
        showToast("ok", `Updated ${customerId} status to ${status}`);
    };

    const activeCustomersList = state.customers.filter((c) => c.clientStatus !== "SUPERSEDED");
    const filteredCustomers =
        activeCellFilter === "ALL"
            ? state.customers
            : state.customers.filter((c) => c.cellCode === activeCellFilter);

    const activeLoans = state.loans.filter((l) => l.status !== "CLOSED");
    const maxCellBar = Math.max(
        1,
        ...metrics.cellBreakdown.map((c) => Math.max(c.disbursedPaise, c.collectedPaise))
    );

    const currentMonthLabel = new Date().toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric",
    });

    return (
        <main className="min-h-screen bg-[#060908] text-zinc-100 selection:bg-emerald-500/30 selection:text-emerald-200">
            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                {/* Top Header */}
                <header className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
                    <div className="flex flex-wrap items-center gap-3">
                        <Link
                            href="/automation"
                            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-emerald-400/40 hover:text-white"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" />
                            Automation Hub
                        </Link>
                        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                            <Radio className="h-3.5 w-3.5 animate-pulse" />
                            Real-Time Sync {lastSyncAt ? `• ${lastSyncAt}` : ""}
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {/* Role Switcher */}
                        <div className="inline-flex rounded-xl border border-white/10 bg-zinc-900/90 p-1">
                            {(["ADMIN", "SUB_ADMIN", "AGENT"] as UserRole[]).map((r) => (
                                <button
                                    key={r}
                                    type="button"
                                    onClick={() => setRole(r)}
                                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                                        role === r
                                            ? "bg-emerald-500 text-zinc-950"
                                            : "text-zinc-400 hover:text-white"
                                    }`}
                                >
                                    {r === "SUB_ADMIN" ? "SUB-ADMIN" : r}
                                </button>
                            ))}
                        </div>

                        <button
                            type="button"
                            onClick={() => {
                                exportCashflowExcelCsv(state);
                                showToast("ok", "Exported Excel/CSV cash flow report.");
                            }}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/10"
                        >
                            <Download className="h-3.5 w-3.5 text-emerald-400" />
                            Export CSV
                        </button>
                    </div>
                </header>

                {/* Toast */}
                {toast && (
                    <div
                        className={`mb-6 flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-medium ${
                            toast.type === "ok"
                                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
                                : "border-rose-500/30 bg-rose-500/10 text-rose-200"
                        }`}
                    >
                        {toast.type === "ok" ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                        ) : (
                            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
                        )}
                        <span>{toast.text}</span>
                    </div>
                )}

                {/* Title + Global KPI Strip */}
                <section className="mb-8">
                    <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-400">
                                Micro-Lending Cash Flow Register
                            </p>
                            <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                                {role === "ADMIN" && "Admin Command & Master Cell Analytics"}
                                {role === "SUB_ADMIN" && "Sub-Admin Regional & Agent Oversight"}
                                {role === "AGENT" && "Field Agent Mobile Cash Register"}
                            </h1>
                        </div>
                        <p className="text-xs text-zinc-400">
                            Tip: Open this page in two browser tabs to watch Agent entries update Admin &amp;
                            Sub-Admin live.
                        </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                        <div className="rounded-2xl border border-white/10 bg-zinc-950/80 p-4">
                            <p className="text-[11px] uppercase tracking-wider text-zinc-400">Total Disbursed</p>
                            <p className="mt-1.5 text-xl font-bold text-white">
                                {formatInrFromPaise(metrics.totalDisbursedPaise)}
                            </p>
                        </div>
                        <div className="rounded-2xl border border-emerald-500/20 bg-emerald-950/20 p-4">
                            <p className="text-[11px] uppercase tracking-wider text-emerald-400/80">
                                Total Collected
                            </p>
                            <p className="mt-1.5 text-xl font-bold text-emerald-300">
                                {formatInrFromPaise(metrics.totalCollectedPaise)}
                            </p>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-zinc-950/80 p-4">
                            <p className="text-[11px] uppercase tracking-wider text-zinc-400">
                                Outstanding Due
                            </p>
                            <p className="mt-1.5 text-xl font-bold text-amber-300">
                                {formatInrFromPaise(metrics.outstandingPaise)}
                            </p>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-zinc-950/80 p-4">
                            <p className="text-[11px] uppercase tracking-wider text-zinc-400">
                                Recovery Rate
                            </p>
                            <p className="mt-1.5 text-xl font-bold text-cyan-300">
                                {metrics.collectionPct}%
                            </p>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-zinc-950/80 p-4">
                            <p className="text-[11px] uppercase tracking-wider text-zinc-400">
                                Immutable Accounts
                            </p>
                            <p className="mt-1.5 text-xl font-bold text-white">
                                {metrics.activeCustomers}{" "}
                                <span className="text-xs font-normal text-zinc-500">
                                    ({metrics.supersededCustomers} voided)
                                </span>
                            </p>
                        </div>
                    </div>
                </section>

                {/* ROLE-SPECIFIC PRIMARY WORKSPACES */}
                {role === "AGENT" && (
                    <section className="mb-8 grid gap-6 lg:grid-cols-12">
                        {/* Agent Selector & Quick Collection Register */}
                        <div className="rounded-3xl border border-emerald-500/25 bg-zinc-950/90 p-6 lg:col-span-6">
                            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                                <div className="flex items-center gap-2.5">
                                    <Wallet className="h-5 w-5 text-emerald-400" />
                                    <h2 className="text-lg font-semibold text-white">
                                        Manual Cash Collection Entry
                                    </h2>
                                </div>
                                <select
                                    value={activeAgentId}
                                    onChange={(e) => setActiveAgentId(e.target.value)}
                                    className="rounded-lg border border-white/15 bg-zinc-900 px-3 py-1.5 text-xs text-white"
                                >
                                    {state.agents.map((a) => (
                                        <option key={a.id} value={a.id}>
                                            {a.name} ({a.cellCode})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <form onSubmit={handleRecordCollection} className="space-y-4">
                                <div>
                                    <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                                        Select Active Loan / Customer
                                    </label>
                                    <select
                                        value={collectLoanId}
                                        onChange={(e) => {
                                            const id = e.target.value;
                                            setCollectLoanId(id);
                                            const found = state.loans.find((l) => l.id === id);
                                            if (found) {
                                                setCollectAmountInr((found.installmentPaise / 100).toFixed(2));
                                            }
                                        }}
                                        className="w-full rounded-xl border border-white/15 bg-zinc-900 px-3.5 py-2.5 text-sm text-white"
                                    >
                                        {activeLoans.map((l) => {
                                            const cust = state.customers.find(
                                                (c) => c.customerId === l.customerId
                                            );
                                            return (
                                                <option key={l.id} value={l.id}>
                                                    {l.customerId} — {cust?.fullName || "Customer"} (EMI:{" "}
                                                    {formatInrFromPaise(l.installmentPaise)} / {l.frequency})
                                                </option>
                                            );
                                        })}
                                    </select>
                                </div>

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div>
                                        <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                                            Cash Collected (INR)
                                        </label>
                                        <div className="relative">
                                            <IndianRupee className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-zinc-500" />
                                            <input
                                                type="number"
                                                step="0.01"
                                                min="1"
                                                value={collectAmountInr}
                                                onChange={(e) => setCollectAmountInr(e.target.value)}
                                                className="w-full rounded-xl border border-white/15 bg-zinc-900 py-2.5 pl-9 pr-3 text-sm text-white"
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                                            Receipt / Field Note
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="e.g., Daily cash installment"
                                            value={collectNote}
                                            onChange={(e) => setCollectNote(e.target.value)}
                                            className="w-full rounded-xl border border-white/15 bg-zinc-900 px-3.5 py-2.5 text-sm text-white"
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400"
                                >
                                    <CheckCircle2 className="h-4 w-4" />
                                    Record Cash Collection Now
                                </button>
                            </form>
                        </div>

                        {/* Agent Disbursement & Active Schedule List */}
                        <div className="rounded-3xl border border-white/10 bg-zinc-950/90 p-6 lg:col-span-6">
                            <h2 className="mb-4 text-lg font-semibold text-white">
                                Active Loan Schedules ({activeLoans.length})
                            </h2>
                            <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
                                {state.loans.map((l) => {
                                    const cust = state.customers.find((c) => c.customerId === l.customerId);
                                    const pct =
                                        l.totalPayablePaise > 0
                                            ? Math.min(100, Math.round((l.collectedPaise / l.totalPayablePaise) * 100))
                                            : 0;
                                    return (
                                        <div
                                            key={l.id}
                                            className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5"
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <div>
                                                    <p className="text-xs font-semibold text-white">
                                                        {cust?.fullName || l.customerId}{" "}
                                                        <span className="font-mono text-[11px] text-emerald-400">
                                                            {l.customerId}
                                                        </span>
                                                    </p>
                                                    <p className="text-[11px] text-zinc-400">
                                                        {l.frequency} • {l.totalInstallments} installments • EMI{" "}
                                                        {formatInrFromPaise(l.installmentPaise)}
                                                    </p>
                                                </div>
                                                <span
                                                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                                        l.status === "CLOSED"
                                                            ? "bg-emerald-500/20 text-emerald-300"
                                                            : "bg-amber-500/20 text-amber-300"
                                                    }`}
                                                >
                                                    {l.status} ({pct}%)
                                                </span>
                                            </div>
                                            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                                                <div
                                                    className="h-full rounded-full bg-emerald-400"
                                                    style={{ width: `${pct}%` }}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </section>
                )}

                {role === "SUB_ADMIN" && (
                    <section className="mb-8 space-y-6">
                        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-cyan-500/20 bg-cyan-950/15 px-5 py-4">
                            <div className="flex items-center gap-3">
                                <Users className="h-5 w-5 text-cyan-400" />
                                <div>
                                    <h2 className="text-sm font-semibold text-white">
                                        Regional Cell &amp; Agent Allocation Control
                                    </h2>
                                    <p className="text-xs text-zinc-400">
                                        Sub-Admins can filter by Cell, reassign field agents, and flag overdue
                                        accounts without altering immutable KYC data.
                                    </p>
                                </div>
                            </div>
                            <select
                                value={activeCellFilter}
                                onChange={(e) => setActiveCellFilter(e.target.value)}
                                className="rounded-xl border border-white/15 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-white"
                            >
                                <option value="ALL">All Master Cells</option>
                                {state.cells.map((c) => (
                                    <option key={c.id} value={c.code}>
                                        {c.code} — {c.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Agent Performance Cards */}
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {state.agents
                                .filter((a) => activeCellFilter === "ALL" || a.cellCode === activeCellFilter)
                                .map((agent) => {
                                    const agentTxs = state.transactions.filter((t) => t.agentId === agent.id);
                                    const collected = agentTxs
                                        .filter((t) => t.txType === "COLLECTION")
                                        .reduce((s, t) => s + t.amountPaise, 0);
                                    const disbursed = agentTxs
                                        .filter((t) => t.txType === "DISBURSEMENT")
                                        .reduce((s, t) => s + t.amountPaise, 0);
                                    const assignedCount = state.customers.filter(
                                        (c) =>
                                            c.allocatedAgentId === agent.id &&
                                            c.clientStatus !== "SUPERSEDED"
                                    ).length;
                                    return (
                                        <div
                                            key={agent.id}
                                            className="rounded-2xl border border-white/10 bg-zinc-950/80 p-5"
                                        >
                                            <div className="flex items-center justify-between">
                                                <p className="text-sm font-semibold text-white">{agent.name}</p>
                                                <span className="rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-cyan-300">
                                                    {agent.cellCode}
                                                </span>
                                            </div>
                                            <p className="mt-1 text-xs text-zinc-400">
                                                RM: {agent.rmName} • {assignedCount} active clients
                                            </p>
                                            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-white/10 pt-3 text-xs">
                                                <div>
                                                    <p className="text-zinc-500">Collected</p>
                                                    <p className="font-semibold text-emerald-300">
                                                        {formatInrFromPaise(collected)}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-zinc-500">Disbursed</p>
                                                    <p className="font-semibold text-white">
                                                        {formatInrFromPaise(disbursed)}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                        </div>
                    </section>
                )}

                {role === "ADMIN" && (
                    <section className="mb-8 grid gap-6 lg:grid-cols-12">
                        {/* Graphical Disbursed vs Collected Chart */}
                        <div className="rounded-3xl border border-white/10 bg-zinc-950/90 p-6 lg:col-span-7">
                            <div className="mb-5 flex items-center justify-between">
                                <div className="flex items-center gap-2.5">
                                    <BarChart3 className="h-5 w-5 text-emerald-400" />
                                    <h2 className="text-lg font-semibold text-white">
                                        Disbursed vs. Collected by Master Cell
                                    </h2>
                                </div>
                                <div className="flex items-center gap-4 text-[11px] text-zinc-400">
                                    <span className="inline-flex items-center gap-1.5">
                                        <span className="h-2.5 w-2.5 rounded-sm bg-cyan-400" />
                                        Disbursed
                                    </span>
                                    <span className="inline-flex items-center gap-1.5">
                                        <span className="h-2.5 w-2.5 rounded-sm bg-emerald-400" />
                                        Collected
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-4">
                                {metrics.cellBreakdown.map((cell) => {
                                    const dWidth = Math.max(
                                        4,
                                        Math.round((cell.disbursedPaise / maxCellBar) * 100)
                                    );
                                    const cWidth = Math.max(
                                        4,
                                        Math.round((cell.collectedPaise / maxCellBar) * 100)
                                    );
                                    return (
                                        <div key={cell.code} className="space-y-1.5">
                                            <div className="flex items-center justify-between text-xs">
                                                <span className="font-semibold text-white">
                                                    {cell.code} — {cell.name}
                                                </span>
                                                <span className="text-zinc-400">
                                                    Recovery:{" "}
                                                    <strong className="text-emerald-300">{cell.pct}%</strong>
                                                </span>
                                            </div>
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2">
                                                    <div
                                                        className="h-3 rounded-r-md bg-cyan-400/80 transition-all"
                                                        style={{ width: `${dWidth}%` }}
                                                    />
                                                    <span className="text-[11px] text-zinc-300">
                                                        {formatInrFromPaise(cell.disbursedPaise)}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <div
                                                        className="h-3 rounded-r-md bg-emerald-400/90 transition-all"
                                                        style={{ width: `${cWidth}%` }}
                                                    />
                                                    <span className="text-[11px] text-emerald-300">
                                                        {formatInrFromPaise(cell.collectedPaise)}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Monthly Automated Report & Master Cell Creator */}
                        <div className="space-y-6 lg:col-span-5">
                            <div className="rounded-3xl border border-white/10 bg-zinc-950/90 p-6">
                                <div className="mb-3 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <FileSpreadsheet className="h-5 w-5 text-emerald-400" />
                                        <h2 className="text-base font-semibold text-white">
                                            Monthly Report ({currentMonthLabel})
                                        </h2>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => exportCashflowExcelCsv(state)}
                                        className="text-xs font-semibold text-emerald-400 hover:underline"
                                    >
                                        Download Excel/CSV
                                    </button>
                                </div>
                                <div className="space-y-2 text-xs">
                                    {metrics.rmBreakdown.map((rm) => (
                                        <div
                                            key={rm.rmName}
                                            className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2.5"
                                        >
                                            <div>
                                                <p className="font-semibold text-white">{rm.rmName}</p>
                                                <p className="text-[11px] text-zinc-400">
                                                    {rm.clients} clients • Disbursed{" "}
                                                    {formatInrFromPaise(rm.disbursedPaise)}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-semibold text-emerald-300">{rm.pct}%</p>
                                                <p className="text-[11px] text-zinc-400">
                                                    {formatInrFromPaise(rm.collectedPaise)}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <form
                                onSubmit={handleAddCell}
                                className="rounded-3xl border border-white/10 bg-zinc-950/90 p-5"
                            >
                                <div className="mb-3 flex items-center gap-2">
                                    <Building2 className="h-4 w-4 text-cyan-400" />
                                    <h3 className="text-sm font-semibold text-white">
                                        Add Master Cell
                                    </h3>
                                </div>
                                <div className="grid gap-2.5 sm:grid-cols-3">
                                    <input
                                        type="text"
                                        placeholder="Code (BLR-03)"
                                        value={newCellCode}
                                        onChange={(e) => setNewCellCode(e.target.value)}
                                        className="rounded-lg border border-white/15 bg-zinc-900 px-3 py-2 text-xs text-white"
                                    />
                                    <input
                                        type="text"
                                        placeholder="Cell Name"
                                        value={newCellName}
                                        onChange={(e) => setNewCellName(e.target.value)}
                                        className="rounded-lg border border-white/15 bg-zinc-900 px-3 py-2 text-xs text-white"
                                    />
                                    <input
                                        type="text"
                                        placeholder="Sub-Admin"
                                        value={newCellSubAdmin}
                                        onChange={(e) => setNewCellSubAdmin(e.target.value)}
                                        className="rounded-lg border border-white/15 bg-zinc-900 px-3 py-2 text-xs text-white"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/15"
                                >
                                    <Plus className="h-3.5 w-3.5" />
                                    Create Master Cell
                                </button>
                            </form>
                        </div>
                    </section>
                )}

                {/* SHARED CORE MODULES: EMI CALCULATOR + IMMUTABLE CUSTOMER ONBOARDING */}
                <section className="mb-8 grid gap-6 lg:grid-cols-12">
                    {/* Lending & Daily/Weekly/Monthly EMI Calculator + Disbursement */}
                    <div className="rounded-3xl border border-white/10 bg-zinc-950/90 p-6 lg:col-span-6">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                                <Calculator className="h-5 w-5 text-emerald-400" />
                                <h2 className="text-lg font-semibold text-white">
                                    Lending &amp; EMI Engine
                                </h2>
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    setCalcPrincipal(5000);
                                    setCalcRate(24);
                                    setCalcTenure(365);
                                    setCalcFreq("DAILY");
                                    setCalcModel("FLAT");
                                }}
                                className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/20"
                            >
                                Preset: ₹5,000 / 365 Daily
                            </button>
                        </div>

                        <form onSubmit={handleDisburseLoan} className="space-y-4">
                            <div className="grid gap-3 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs text-zinc-400">Principal (INR)</label>
                                    <input
                                        type="number"
                                        min="100"
                                        value={calcPrincipal}
                                        onChange={(e) => setCalcPrincipal(Number(e.target.value))}
                                        className="w-full rounded-xl border border-white/15 bg-zinc-900 px-3 py-2 text-sm text-white"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs text-zinc-400">
                                        Annual Interest (%)
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.5"
                                        value={calcRate}
                                        onChange={(e) => setCalcRate(Number(e.target.value))}
                                        className="w-full rounded-xl border border-white/15 bg-zinc-900 px-3 py-2 text-sm text-white"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs text-zinc-400">
                                        Repayment Frequency
                                    </label>
                                    <select
                                        value={calcFreq}
                                        onChange={(e) => {
                                            const f = e.target.value as RepaymentFrequency;
                                            setCalcFreq(f);
                                            if (f === "DAILY") setCalcTenure(365);
                                            if (f === "WEEKLY") setCalcTenure(52);
                                            if (f === "MONTHLY") setCalcTenure(12);
                                        }}
                                        className="w-full rounded-xl border border-white/15 bg-zinc-900 px-3 py-2 text-sm text-white"
                                    >
                                        <option value="DAILY">Daily Installments</option>
                                        <option value="WEEKLY">Weekly Installments</option>
                                        <option value="MONTHLY">Monthly Installments</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs text-zinc-400">
                                        Number of Installments
                                    </label>
                                    <input
                                        type="number"
                                        min="1"
                                        value={calcTenure}
                                        onChange={(e) => setCalcTenure(Number(e.target.value))}
                                        className="w-full rounded-xl border border-white/15 bg-zinc-900 px-3 py-2 text-sm text-white"
                                    />
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                {(["FLAT", "REDUCING"] as InterestModel[]).map((m) => (
                                    <button
                                        key={m}
                                        type="button"
                                        onClick={() => setCalcModel(m)}
                                        className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                                            calcModel === m
                                                ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                                                : "border-white/10 bg-white/5 text-zinc-400"
                                        }`}
                                    >
                                        {m === "FLAT" ? "Flat Interest" : "Reducing Balance"}
                                    </button>
                                ))}
                            </div>

                            {/* Live Paise-Exact Schedule Output */}
                            <div className="grid grid-cols-2 gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-950/20 p-4 sm:grid-cols-4">
                                <div>
                                    <p className="text-[10px] uppercase text-zinc-400">
                                        {calcFreq} EMI Due
                                    </p>
                                    <p className="mt-0.5 text-base font-bold text-emerald-300">
                                        {formatInrFromPaise(schedulePreview.installmentPaise)}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-[10px] uppercase text-zinc-400">Total Interest</p>
                                    <p className="mt-0.5 text-base font-bold text-white">
                                        {formatInrFromPaise(schedulePreview.totalInterestPaise)}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-[10px] uppercase text-zinc-400">Total Payable</p>
                                    <p className="mt-0.5 text-base font-bold text-cyan-300">
                                        {formatInrFromPaise(schedulePreview.totalPayablePaise)}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-[10px] uppercase text-zinc-400">Final Installment</p>
                                    <p className="mt-0.5 text-base font-bold text-zinc-200">
                                        {formatInrFromPaise(schedulePreview.finalInstallmentPaise)}
                                    </p>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-3 pt-1">
                                <select
                                    value={selectedLoanCustomerId}
                                    onChange={(e) => setSelectedLoanCustomerId(e.target.value)}
                                    className="min-w-[200px] flex-1 rounded-xl border border-white/15 bg-zinc-900 px-3 py-2.5 text-xs text-white"
                                >
                                    {activeCustomersList.map((c) => (
                                        <option key={c.customerId} value={c.customerId}>
                                            {c.customerId} — {c.fullName}
                                        </option>
                                    ))}
                                </select>
                                <button
                                    type="submit"
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-zinc-950 transition hover:bg-emerald-400"
                                >
                                    Disburse Cash
                                    <ArrowUpRight className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Immutable Customer Onboarding (Aadhaar, Email, Address) */}
                    <div className="rounded-3xl border border-white/10 bg-zinc-950/90 p-6 lg:col-span-6">
                        <div className="mb-4 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                                <UserPlus className="h-5 w-5 text-cyan-400" />
                                <h2 className="text-lg font-semibold text-white">
                                    Immutable Customer Onboarding
                                </h2>
                            </div>
                            <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[10px] font-semibold text-amber-300">
                                <Lock className="h-3 w-3" />
                                No-Edit KYC Policy
                            </span>
                        </div>

                        {supersedingCustomerId && (
                            <div className="mb-3 flex items-center justify-between rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                                <span>
                                    Issuing replacement ID to supersede{" "}
                                    <strong className="font-mono">{supersedingCustomerId}</strong>
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setSupersedingCustomerId(undefined)}
                                    className="text-[11px] underline"
                                >
                                    Cancel
                                </button>
                            </div>
                        )}

                        <form onSubmit={handleCreateCustomer} className="space-y-3">
                            <div className="grid gap-3 sm:grid-cols-2">
                                <input
                                    type="text"
                                    placeholder="Customer Full Name *"
                                    value={custName}
                                    onChange={(e) => setCustName(e.target.value)}
                                    className="rounded-xl border border-white/15 bg-zinc-900 px-3.5 py-2.5 text-sm text-white"
                                    required
                                />
                                <input
                                    type="text"
                                    placeholder="12-Digit Aadhaar Number *"
                                    maxLength={14}
                                    value={custAadhaar}
                                    onChange={(e) => setCustAadhaar(e.target.value)}
                                    className="rounded-xl border border-white/15 bg-zinc-900 px-3.5 py-2.5 text-sm text-white"
                                    required
                                />
                            </div>
                            <div className="grid gap-3 sm:grid-cols-2">
                                <input
                                    type="email"
                                    placeholder="Email Address *"
                                    value={custEmail}
                                    onChange={(e) => setCustEmail(e.target.value)}
                                    className="rounded-xl border border-white/15 bg-zinc-900 px-3.5 py-2.5 text-sm text-white"
                                    required
                                />
                                <input
                                    type="text"
                                    placeholder="Relationship Manager (RM)"
                                    value={custRmName}
                                    onChange={(e) => setCustRmName(e.target.value)}
                                    className="rounded-xl border border-white/15 bg-zinc-900 px-3.5 py-2.5 text-sm text-white"
                                />
                            </div>
                            <input
                                type="text"
                                placeholder="Full Physical Address *"
                                value={custAddress}
                                onChange={(e) => setCustAddress(e.target.value)}
                                className="w-full rounded-xl border border-white/15 bg-zinc-900 px-3.5 py-2.5 text-sm text-white"
                                required
                            />
                            <div className="grid gap-3 sm:grid-cols-2">
                                <select
                                    value={custCellCode}
                                    onChange={(e) => setCustCellCode(e.target.value)}
                                    className="rounded-xl border border-white/15 bg-zinc-900 px-3 py-2.5 text-xs text-white"
                                >
                                    {state.cells.map((c) => (
                                        <option key={c.id} value={c.code}>
                                            Cell: {c.code} ({c.name})
                                        </option>
                                    ))}
                                </select>
                                <select
                                    value={custAgentId}
                                    onChange={(e) => setCustAgentId(e.target.value)}
                                    className="rounded-xl border border-white/15 bg-zinc-900 px-3 py-2.5 text-xs text-white"
                                >
                                    {state.agents.map((a) => (
                                        <option key={a.id} value={a.id}>
                                            Agent: {a.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <button
                                type="submit"
                                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-cyan-300"
                            >
                                <ShieldCheck className="h-4 w-4" />
                                {supersedingCustomerId
                                    ? "Void Old ID & Issue New Immutable ID"
                                    : "Generate Unique Immutable Customer ID"}
                            </button>
                        </form>
                    </div>
                </section>

                {/* IMMUTABLE CUSTOMER DIRECTORY */}
                <section className="mb-8 overflow-hidden rounded-3xl border border-white/10 bg-zinc-950/90">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-6 py-4">
                        <div className="flex items-center gap-2.5">
                            <UserCheck className="h-5 w-5 text-emerald-400" />
                            <h2 className="text-base font-semibold text-white">
                                Customer Registry (Immutable IDs &amp; Aadhaar KYC)
                            </h2>
                        </div>
                        <span className="text-xs text-zinc-400">
                            Mistake in Name / Aadhaar / Email / Address? Click &ldquo;Void &amp; Re-Issue
                            ID&rdquo; — direct edits are blocked.
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="border-b border-white/10 bg-white/[0.02] text-[11px] uppercase tracking-wider text-zinc-400">
                                <tr>
                                    <th className="px-4 py-3">Customer ID</th>
                                    <th className="px-4 py-3">Name &amp; Email</th>
                                    <th className="px-4 py-3">Aadhaar</th>
                                    <th className="px-4 py-3">Cell / RM</th>
                                    <th className="px-4 py-3">Allocated Agent</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">Integrity Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {filteredCustomers.map((c) => {
                                    const isSuperseded = c.clientStatus === "SUPERSEDED";
                                    return (
                                        <tr
                                            key={c.customerId}
                                            className={isSuperseded ? "opacity-50" : "hover:bg-white/[0.02]"}
                                        >
                                            <td className="px-4 py-3 font-mono font-semibold text-emerald-300">
                                                {c.customerId}
                                                {c.supersededById && (
                                                    <span className="block text-[10px] text-amber-400">
                                                        → {c.supersededById}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                <p className="font-semibold text-white">{c.fullName}</p>
                                                <p className="text-[11px] text-zinc-400">{c.email}</p>
                                                <p className="text-[10px] text-zinc-500">{c.address}</p>
                                            </td>
                                            <td className="px-4 py-3 font-mono text-zinc-300">
                                                {c.aadhaarMasked}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className="font-semibold text-cyan-300">{c.cellCode}</span>
                                                <span className="block text-[11px] text-zinc-400">
                                                    RM: {c.rmName}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                {role !== "AGENT" && !isSuperseded ? (
                                                    <select
                                                        value={c.allocatedAgentId}
                                                        onChange={(e) =>
                                                            handleReassignAgent(c.customerId, e.target.value)
                                                        }
                                                        className="rounded-lg border border-white/10 bg-zinc-900 px-2 py-1 text-xs text-white"
                                                    >
                                                        {state.agents.map((a) => (
                                                            <option key={a.id} value={a.id}>
                                                                {a.name}
                                                            </option>
                                                        ))}
                                                    </select>
                                                ) : (
                                                    <span className="text-zinc-300">
                                                        {state.agents.find((a) => a.id === c.allocatedAgentId)
                                                            ?.name || c.allocatedAgentId}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                {role !== "AGENT" && !isSuperseded ? (
                                                    <select
                                                        value={c.clientStatus}
                                                        onChange={(e) =>
                                                            handleUpdateStatus(
                                                                c.customerId,
                                                                e.target.value as ClientStatus
                                                            )
                                                        }
                                                        className="rounded-lg border border-white/10 bg-zinc-900 px-2 py-1 text-xs text-white"
                                                    >
                                                        <option value="ACTIVE">ACTIVE</option>
                                                        <option value="OVERDUE">OVERDUE</option>
                                                        <option value="SETTLED">SETTLED</option>
                                                    </select>
                                                ) : (
                                                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold">
                                                        {c.clientStatus}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                {!isSuperseded ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleStartSupersede(c)}
                                                        className="inline-flex items-center gap-1 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-300 hover:bg-amber-500/20"
                                                    >
                                                        <ShieldAlert className="h-3 w-3" />
                                                        Void &amp; Re-Issue ID
                                                    </button>
                                                ) : (
                                                    <span className="text-[11px] text-zinc-500">Superseded</span>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </section>

                {/* LIVE CASH FLOW LEDGER */}
                <section className="overflow-hidden rounded-3xl border border-white/10 bg-zinc-950/90">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-6 py-4">
                        <div className="flex items-center gap-2.5">
                            <RefreshCw className="h-4 w-4 text-emerald-400" />
                            <h2 className="text-base font-semibold text-white">
                                Real-Time Cash Flow Ledger ({state.transactions.length} entries)
                            </h2>
                        </div>
                        <span className="text-xs text-zinc-400">
                            Every Disbursement &amp; Collection syncs immediately
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="border-b border-white/10 bg-white/[0.02] text-[11px] uppercase tracking-wider text-zinc-400">
                                <tr>
                                    <th className="px-4 py-3">Timestamp</th>
                                    <th className="px-4 py-3">Customer ID</th>
                                    <th className="px-4 py-3">Cell / Agent</th>
                                    <th className="px-4 py-3">Type</th>
                                    <th className="px-4 py-3">Amount</th>
                                    <th className="px-4 py-3">Note</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {state.transactions.slice(0, 20).map((t) => (
                                    <tr key={t.id} className="hover:bg-white/[0.02]">
                                        <td className="px-4 py-3 text-zinc-400">
                                            {new Date(t.recordedAt).toLocaleString("en-IN", {
                                                day: "2-digit",
                                                month: "short",
                                                hour: "2-digit",
                                                minute: "2-digit",
                                            })}
                                        </td>
                                        <td className="px-4 py-3 font-mono font-semibold text-white">
                                            {t.customerId}
                                        </td>
                                        <td className="px-4 py-3 text-zinc-300">
                                            {t.cellCode} • {t.agentName}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span
                                                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                                    t.txType === "COLLECTION"
                                                        ? "bg-emerald-500/15 text-emerald-300"
                                                        : "bg-cyan-500/15 text-cyan-300"
                                                }`}
                                            >
                                                {t.txType}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 font-semibold text-white">
                                            {formatInrFromPaise(t.amountPaise)}
                                        </td>
                                        <td className="px-4 py-3 text-zinc-400">{t.note}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
        </main>
    );
}
