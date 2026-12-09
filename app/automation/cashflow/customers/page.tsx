"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
    AlertTriangle,
    Calculator,
    CheckCircle2,
    ChevronRight,
    Lock,
    Plus,
    ShieldAlert,
    UserPlus,
    X,
} from "lucide-react";
import { CashflowSelect } from "@/components/cashflow/CashflowSelect";
import { CashflowShell } from "@/components/cashflow/CashflowShell";
import { PhotoCaptureInput } from "@/components/cashflow/PhotoCaptureInput";
import { COPY } from "@/lib/cashflow/i18n";
import {
    InterestModel,
    RepaymentFrequency,
    calculateLoanSchedule,
    computeLoanBalanceStatus,
    formatInrFromPaise,
} from "@/lib/cashflow/math";
import { CashflowCustomer, createImmutableCustomer } from "@/lib/cashflow/store";
import { useCashflowApp } from "@/lib/cashflow/useCashflowApp";

function CustomersContent() {
    const searchParams = useSearchParams();
    const { state, setState, session, updateSession, ready } = useCashflowApp();

    const [modalOpen, setModalOpen] = useState(false);
    const [fullName, setFullName] = useState("");
    const [aadhaarRaw, setAadhaarRaw] = useState("");
    const [email, setEmail] = useState("");
    const [streetAddress, setStreetAddress] = useState("");
    const [city, setCity] = useState("");
    const [stateName, setStateName] = useState("");
    const [pincode, setPincode] = useState("");
    const [cellCode, setCellCode] = useState(session.cellCode || "NCR-01");
    const [rmName, setRmName] = useState(session.userName || "Aarav Mehta");
    const [agentId, setAgentId] = useState(session.agentId || "agent-1");
    const [facePhoto, setFacePhoto] = useState<string | undefined>(undefined);
    const [idPhoto, setIdPhoto] = useState<string | undefined>(undefined);
    const [supersedeId, setSupersedeId] = useState<string | undefined>(undefined);

    // Integrated Loan & EMI fields inside onboarding
    const [principalInr, setPrincipalInr] = useState<number>(5000);
    const [annualRatePct, setAnnualRatePct] = useState<number>(24);
    const [frequency, setFrequency] = useState<RepaymentFrequency>("DAILY");
    const [tenureCount, setTenureCount] = useState<number>(365);
    const [model, setModel] = useState<InterestModel>("FLAT");

    const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

    const t = COPY[session.lang];
    const isDark = session.theme === "dark";

    useEffect(() => {
        if (searchParams.get("add") === "1") {
            setModalOpen(true);
        }
    }, [searchParams]);

    useEffect(() => {
        if (session.role === "AGENT") {
            setAgentId(session.agentId);
            setCellCode(session.cellCode);
        } else if (session.role === "SUB_ADMIN") {
            setCellCode(session.cellCode);
        }
    }, [session.role, session.agentId, session.cellCode]);

    const schedulePreview = useMemo(() => {
        if (!Number.isFinite(principalInr) || principalInr <= 0) return null;
        return calculateLoanSchedule({
            principalInr,
            annualRatePct: Number.isFinite(annualRatePct) ? annualRatePct : 0,
            tenureCount: Number.isFinite(tenureCount) && tenureCount > 0 ? tenureCount : 1,
            frequency,
            model,
        });
    }, [principalInr, annualRatePct, tenureCount, frequency, model]);

    if (!ready || !state) return null;

    // Strict role-based isolation:
    // AGENT sees ONLY their assigned customers
    // SUB_ADMIN sees ONLY their branch customers
    // ADMIN sees ALL customers
    const visibleCustomers = state.customers.filter((c) => {
        if (session.role === "AGENT") return c.allocatedAgentId === session.agentId;
        if (session.role === "SUB_ADMIN") return c.cellCode === session.cellCode;
        return true;
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const targetAgentId = session.role === "AGENT" ? session.agentId : agentId;
        const targetCell = session.role === "ADMIN" ? cellCode : session.cellCode;

        const res = createImmutableCustomer(state, {
            fullName,
            aadhaarRaw,
            email,
            address: `${streetAddress}, ${city}, ${stateName} - ${pincode}`,
            streetAddress,
            city,
            stateName,
            pincode,
            cellCode: targetCell,
            rmName,
            allocatedAgentId: targetAgentId,
            facePhotoDataUrl: facePhoto,
            idPhotoDataUrl: idPhoto,
            parentCustomerId: supersedeId,
            initialLoan:
                principalInr > 0 && !supersedeId
                    ? {
                          principalInr,
                          annualRatePct,
                          tenureCount,
                          frequency,
                          model,
                      }
                    : undefined,
        });
        if (!res.ok) {
            setNotice({ ok: false, text: res.error });
            return;
        }
        setState(res.state);
        setNotice({ ok: true, text: `${res.customer.fullName} (${res.customer.customerId})` });
        setFullName("");
        setAadhaarRaw("");
        setEmail("");
        setStreetAddress("");
        setCity("");
        setStateName("");
        setPincode("");
        setFacePhoto(undefined);
        setIdPhoto(undefined);
        setSupersedeId(undefined);
        setModalOpen(false);
    };

    const handleStartVoid = (c: CashflowCustomer) => {
        setSupersedeId(c.customerId);
        setFullName(c.fullName);
        setEmail(c.email);
        setStreetAddress(c.streetAddress || c.address);
        setCity(c.city || "");
        setStateName(c.stateName || "");
        setPincode(c.pincode || "");
        setCellCode(c.cellCode);
        setRmName(c.rmName);
        setAgentId(c.allocatedAgentId);
        setAadhaarRaw("");
        setModalOpen(true);
    };

    const cardCls = isDark
        ? "border-white/10 bg-[#18191c]/85 backdrop-blur-xl"
        : "border-black/[0.08] bg-white/90 backdrop-blur-xl";
    const inputCls = isDark
        ? "border-white/10 bg-white/[0.05] text-[#e8eaed] placeholder:text-[#9aa0a6]"
        : "border-black/10 bg-white text-[#202124] placeholder:text-[#5f6368]";
    const mutedCls = isDark ? "text-[#9aa0a6]" : "text-[#5f6368]";

    return (
        <CashflowShell session={session} onUpdateSession={updateSession} activeTab="customers">
            {/* Header Row with Small Blue "+ Add Customer" Button on Top for Admin & Sub-Admin */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-xl font-semibold sm:text-2xl">{t.customersTitle}</h1>
                    <p className={`mt-0.5 text-sm ${mutedCls}`}>{t.customersSubtitle}</p>
                </div>

                {session.role !== "AGENT" && (
                    <button
                        type="button"
                        onClick={() => {
                            setSupersedeId(undefined);
                            setModalOpen(true);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#1a73e8] px-4 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-[#1765cc]"
                    >
                        <Plus className="h-4 w-4" />
                        {t.addCustomer}
                    </button>
                )}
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

            {/* Customers + Loans & EMI Unified List */}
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

                                {/* Loan Taken / Paid / Remaining Debt / EMI */}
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
                                            <button
                                                type="button"
                                                onClick={() => handleStartVoid(c)}
                                                className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium ${
                                                    isDark
                                                        ? "border-[#fdd663]/40 text-[#fdd663]"
                                                        : "border-[#f9ab00] text-[#b06000]"
                                                }`}
                                                title={t.voidReissue}
                                            >
                                                <ShieldAlert className="h-3 w-3" />
                                                {t.voidReissue}
                                            </button>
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

            {/* Floating Bottom-Right Blue "+ Add Customer" Button for Field Agent */}
            {session.role === "AGENT" && (
                <button
                    type="button"
                    onClick={() => {
                        setSupersedeId(undefined);
                        setModalOpen(true);
                    }}
                    className="fixed bottom-24 right-4 z-30 inline-flex items-center gap-2 rounded-full bg-[#1a73e8] px-4 py-3 text-xs font-semibold text-white shadow-lg transition hover:bg-[#1765cc] md:bottom-8 md:right-8"
                >
                    <Plus className="h-4 w-4" />
                    {t.addCustomer}
                </button>
            )}

            {/* Add Customer + Structured Address + Photos + Loan/EMI Modal */}
            <AnimatePresence>
                {modalOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
                    >
                        <motion.form
                            onSubmit={handleSubmit}
                            initial={{ opacity: 0, scale: 0.96, y: 12 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.96, y: 12 }}
                            transition={{ duration: 0.18 }}
                            className={`max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border p-5 shadow-2xl sm:p-6 ${
                                isDark
                                    ? "border-white/15 bg-[#18191c] text-[#e8eaed]"
                                    : "border-black/10 bg-white text-[#202124]"
                            }`}
                        >
                            <div className="mb-4 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <UserPlus className="h-5 w-5 text-[#1a73e8]" />
                                    <h2 className="text-base font-semibold">
                                        {supersedeId ? t.reissueIdBtn : t.addCustomer}
                                    </h2>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setModalOpen(false)}
                                    className={`rounded-full p-1.5 ${mutedCls}`}
                                >
                                    <X className="h-5 w-5" />
                                </button>
                            </div>

                            <div className="space-y-4">
                                {/* KYC Basic Info */}
                                <div className="grid gap-3 sm:grid-cols-2">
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
                                </div>

                                <input
                                    type="email"
                                    placeholder={t.email}
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm ${inputCls}`}
                                    required
                                />

                                {/* Structured Address Fields */}
                                <div className="space-y-2.5">
                                    <input
                                        type="text"
                                        placeholder={t.streetAddress}
                                        value={streetAddress}
                                        onChange={(e) => setStreetAddress(e.target.value)}
                                        className={`w-full rounded-xl border px-3.5 py-2.5 text-sm ${inputCls}`}
                                        required
                                    />
                                    <div className="grid grid-cols-3 gap-2.5">
                                        <input
                                            type="text"
                                            placeholder={t.cityLabel}
                                            value={city}
                                            onChange={(e) => setCity(e.target.value)}
                                            className={`w-full rounded-xl border px-3 py-2.5 text-sm ${inputCls}`}
                                            required
                                        />
                                        <input
                                            type="text"
                                            placeholder={t.stateLabel}
                                            value={stateName}
                                            onChange={(e) => setStateName(e.target.value)}
                                            className={`w-full rounded-xl border px-3 py-2.5 text-sm ${inputCls}`}
                                            required
                                        />
                                        <input
                                            type="text"
                                            placeholder={t.pincodeLabel}
                                            maxLength={6}
                                            value={pincode}
                                            onChange={(e) => setPincode(e.target.value)}
                                            className={`w-full rounded-xl border px-3 py-2.5 text-sm ${inputCls}`}
                                            required
                                        />
                                    </div>
                                </div>

                                {/* Branch & Agent (Admin/Sub-Admin selectable) */}
                                {session.role !== "AGENT" && (
                                    <div className="grid gap-3 sm:grid-cols-2">
                                        {session.role === "ADMIN" && (
                                            <CashflowSelect
                                                value={cellCode}
                                                onChange={setCellCode}
                                                isDark={isDark}
                                                options={state.cells.map((c) => ({
                                                    value: c.code,
                                                    label: c.code,
                                                    sublabel: c.name,
                                                }))}
                                            />
                                        )}
                                        <CashflowSelect
                                            value={agentId}
                                            onChange={setAgentId}
                                            isDark={isDark}
                                            options={state.agents
                                                .filter(
                                                    (a) =>
                                                        session.role === "ADMIN" ||
                                                        a.cellCode === session.cellCode
                                                )
                                                .map((a) => ({
                                                    value: a.id,
                                                    label: a.name,
                                                    sublabel: a.cellCode,
                                                }))}
                                        />
                                    </div>
                                )}

                                {/* Live Face Photo & Aadhaar ID Photo */}
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <PhotoCaptureInput
                                        label={t.customerFacePhoto}
                                        value={facePhoto}
                                        onChange={setFacePhoto}
                                        captureMode="user"
                                        isDark={isDark}
                                        clickLabel={t.takePhoto}
                                        uploadLabel={t.uploadPhoto}
                                    />
                                    <PhotoCaptureInput
                                        label={t.aadhaarIdPhoto}
                                        value={idPhoto}
                                        onChange={setIdPhoto}
                                        captureMode="environment"
                                        isDark={isDark}
                                        clickLabel={t.takePhoto}
                                        uploadLabel={t.uploadPhoto}
                                    />
                                </div>

                                {/* Integrated Loan & EMI Section inside Onboarding */}
                                {!supersedeId && (
                                    <div
                                        className={`space-y-3 rounded-2xl border p-4 ${
                                            isDark
                                                ? "border-white/10 bg-white/[0.03]"
                                                : "border-black/10 bg-[#f8f9fa]"
                                        }`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <Calculator className="h-4 w-4 text-[#1a73e8]" />
                                                <h3 className="text-xs font-semibold uppercase tracking-wide">
                                                    {t.loanDetailsTitle}
                                                </h3>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setPrincipalInr(5000);
                                                    setAnnualRatePct(24);
                                                    setFrequency("DAILY");
                                                    setTenureCount(365);
                                                    setModel("FLAT");
                                                }}
                                                className="text-[11px] font-medium text-[#1a73e8]"
                                            >
                                                ₹5,000 / 365 Daily
                                            </button>
                                        </div>

                                        <div className="grid gap-2.5 sm:grid-cols-4">
                                            <div>
                                                <label className={`mb-1 block text-[11px] ${mutedCls}`}>
                                                    {t.principal}
                                                </label>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    value={principalInr}
                                                    onChange={(e) =>
                                                        setPrincipalInr(Number(e.target.value))
                                                    }
                                                    className={`w-full rounded-xl border px-3 py-2 text-sm ${inputCls}`}
                                                />
                                            </div>
                                            <div>
                                                <label className={`mb-1 block text-[11px] ${mutedCls}`}>
                                                    {t.interestRate}
                                                </label>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    step="0.5"
                                                    value={annualRatePct}
                                                    onChange={(e) =>
                                                        setAnnualRatePct(Number(e.target.value))
                                                    }
                                                    className={`w-full rounded-xl border px-3 py-2 text-sm ${inputCls}`}
                                                />
                                            </div>
                                            <div>
                                                <label className={`mb-1 block text-[11px] ${mutedCls}`}>
                                                    {t.frequency}
                                                </label>
                                                <CashflowSelect
                                                    value={frequency}
                                                    isDark={isDark}
                                                    onChange={(v) => {
                                                        const f = v as RepaymentFrequency;
                                                        setFrequency(f);
                                                        if (f === "DAILY") setTenureCount(365);
                                                        if (f === "WEEKLY") setTenureCount(52);
                                                        if (f === "MONTHLY") setTenureCount(12);
                                                    }}
                                                    options={[
                                                        { value: "DAILY", label: t.freqDaily },
                                                        { value: "WEEKLY", label: t.freqWeekly },
                                                        { value: "MONTHLY", label: t.freqMonthly },
                                                    ]}
                                                />
                                            </div>
                                            <div>
                                                <label className={`mb-1 block text-[11px] ${mutedCls}`}>
                                                    {t.installmentsCount}
                                                </label>
                                                <input
                                                    type="number"
                                                    min="1"
                                                    value={tenureCount}
                                                    onChange={(e) =>
                                                        setTenureCount(Number(e.target.value))
                                                    }
                                                    className={`w-full rounded-xl border px-3 py-2 text-sm ${inputCls}`}
                                                />
                                            </div>
                                        </div>

                                        {schedulePreview && (
                                            <div className="grid grid-cols-3 gap-2 pt-1 text-xs">
                                                <div>
                                                    <span className={mutedCls}>{t.emiPerPeriod}: </span>
                                                    <strong>
                                                        {formatInrFromPaise(
                                                            schedulePreview.installmentPaise
                                                        )}
                                                    </strong>
                                                </div>
                                                <div>
                                                    <span className={mutedCls}>{t.totalInterest}: </span>
                                                    <strong>
                                                        {formatInrFromPaise(
                                                            schedulePreview.totalInterestPaise
                                                        )}
                                                    </strong>
                                                </div>
                                                <div>
                                                    <span className={mutedCls}>{t.totalPayable}: </span>
                                                    <strong>
                                                        {formatInrFromPaise(
                                                            schedulePreview.totalPayablePaise
                                                        )}
                                                    </strong>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1a73e8] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#1765cc]"
                                >
                                    <Lock className="h-4 w-4" />
                                    {supersedeId ? t.reissueIdBtn : t.createIdBtn}
                                </button>
                            </div>
                        </motion.form>
                    </motion.div>
                )}
            </AnimatePresence>
        </CashflowShell>
    );
}

export default function CashflowCustomersPage() {
    return (
        <Suspense fallback={null}>
            <CustomersContent />
        </Suspense>
    );
}
