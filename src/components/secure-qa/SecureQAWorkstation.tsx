"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
    AlertTriangle,
    CheckCircle2,
    ClipboardList,
    Cpu,
    Keyboard,
    Lock,
    MonitorOff,
    RotateCcw,
    ShieldAlert,
    ShieldCheck,
    Table2,
    UserCheck,
    Volume2,
    VolumeX,
} from "lucide-react";
import { playTypoBeep, playVerifiedChime } from "@/lib/secure-qa/audio";
import { FIELD_DEFINITIONS, SAMPLE_RECORDS } from "@/lib/secure-qa/records";
import {
    AuditLogEntry,
    IntakeTabKey,
    MasterSummaryRow,
    MortgageFieldKey,
    MortgageRecordFields,
} from "@/lib/secure-qa/types";
import { validateCharacterByCharacter } from "@/lib/secure-qa/validator";
import { LockdownModal } from "./LockdownModal";
import { OnScreenKeyboard } from "./OnScreenKeyboard";
import { SourceRecordViewer } from "./SourceRecordViewer";

const EMPTY_FIELDS: MortgageRecordFields = {
    fullName: "",
    ssnSuffix: "",
    dob: "",
    applicantEmail: "",
    propertyAddress: "",
    valuationAmount: "",
    loanType: "",
    parcelNumber: "",
    underwriterCode: "",
    filingDate: "",
    jurisdiction: "",
    verificationStatus: "",
};

const OPERATOR_ID = "OP-402";

export function SecureQAWorkstation() {
    const [activeRecordId, setActiveRecordId] = useState<string>(SAMPLE_RECORDS[0].recordId);
    const [activeTab, setActiveTab] = useState<IntakeTabKey>("personal");
    const [entryMode, setEntryMode] = useState<"manual" | "assist">("manual");
    const [showKeyboard, setShowKeyboard] = useState<boolean>(false);
    const [muted, setMuted] = useState<boolean>(false);

    const [formValues, setFormValues] = useState<MortgageRecordFields>({ ...EMPTY_FIELDS });
    const [focusedField, setFocusedField] = useState<MortgageFieldKey>("fullName");
    const [lastKey, setLastKey] = useState<string | null>(null);
    const [lastKeyMismatch, setLastKeyMismatch] = useState<boolean>(false);

    const [recordTypoCount, setRecordTypoCount] = useState<number>(0);
    const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
    const [summaryGrid, setSummaryGrid] = useState<MasterSummaryRow[]>([]);

    const [lockdownOpen, setLockdownOpen] = useState<boolean>(false);
    const [lockdownReason, setLockdownReason] = useState<string>("");
    const [lockdownAt, setLockdownAt] = useState<string>("");

    const [autoTyping, setAutoTyping] = useState<boolean>(false);
    const autoTypeTimerRef = useRef<number | null>(null);

    const activeRecord = useMemo(
        () => SAMPLE_RECORDS.find((r) => r.recordId === activeRecordId) || SAMPLE_RECORDS[0],
        [activeRecordId]
    );

    const stopAutoType = useCallback(() => {
        if (autoTypeTimerRef.current !== null) {
            window.clearTimeout(autoTypeTimerRef.current);
            autoTypeTimerRef.current = null;
        }
        setAutoTyping(false);
    }, []);

    const appendAuditLog = useCallback(
        (entry: Omit<AuditLogEntry, "id" | "timestamp" | "operatorId">) => {
            const newEntry: AuditLogEntry = {
                id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                timestamp: new Date().toLocaleTimeString("en-US", {
                    hour12: false,
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                }),
                operatorId: OPERATOR_ID,
                ...entry,
            };
            setAuditLogs((prev) => [newEntry, ...prev].slice(0, 60));
        },
        []
    );

    const triggerLockdown = useCallback(
        (reason: string) => {
            stopAutoType();
            const nowStr = new Date().toLocaleTimeString("en-US", { hour12: false });
            setLockdownReason(reason);
            setLockdownAt(nowStr);
            setLockdownOpen(true);
            playTypoBeep(muted);
            appendAuditLog({
                recordId: activeRecord.recordId,
                tabName: "OS-LOCKDOWN",
                columnName: "DLP Watchdog",
                expectedValue: "Whitelisted Process Only",
                enteredValue: reason,
                discrepancyIndex: 0,
                kind: "SECURITY",
                detail: reason,
            });
        },
        [activeRecord.recordId, appendAuditLog, muted, stopAutoType]
    );

    // Intercept PrintScreen key in demo mode
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "PrintScreen") {
                e.preventDefault();
                triggerLockdown("Unauthorized PrintScreen keystroke intercepted (WH_KEYBOARD_LL)");
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [triggerLockdown]);

    useEffect(() => {
        return () => stopAutoType();
    }, [stopAutoType]);

    const handleSelectRecord = (recordId: string) => {
        stopAutoType();
        setActiveRecordId(recordId);
        setFormValues({ ...EMPTY_FIELDS });
        setRecordTypoCount(0);
        setActiveTab("personal");
        setFocusedField("fullName");
        setLastKey(null);
        setLastKeyMismatch(false);
    };

    const handleFieldChange = useCallback(
        (fieldKey: MortgageFieldKey, nextValue: string) => {
            const def = FIELD_DEFINITIONS.find((d) => d.key === fieldKey);
            const expected = activeRecord.fields[fieldKey];
            const prevValue = formValues[fieldKey];

            setFormValues((prev) => ({ ...prev, [fieldKey]: nextValue }));

            const result = validateCharacterByCharacter(nextValue, expected);
            const isTypingForward = nextValue.length > prevValue.length;

            if (isTypingForward) {
                const typedChar = nextValue[nextValue.length - 1];
                setLastKey(typedChar);
            }

            if (result.status === "mismatch" && isTypingForward) {
                setLastKeyMismatch(true);
                playTypoBeep(muted);
                setRecordTypoCount((c) => c + 1);
                appendAuditLog({
                    recordId: activeRecord.recordId,
                    tabName: def?.tab.toUpperCase() || activeTab.toUpperCase(),
                    columnName: def?.label || fieldKey,
                    expectedValue: expected,
                    enteredValue: nextValue,
                    discrepancyIndex: result.mismatchIndex + 1,
                    kind: "TYPO",
                    detail: result.message,
                });
            } else {
                setLastKeyMismatch(false);
            }
        },
        [activeRecord, activeTab, appendAuditLog, formValues, muted]
    );

    const handleVirtualKeyPress = (key: string) => {
        const current = formValues[focusedField];
        if (key === "BACK") {
            handleFieldChange(focusedField, current.slice(0, -1));
            return;
        }
        const charToAdd = key === "SPACE" ? " " : key;
        // Match expected case if user is tapping uppercase virtual keys for convenience
        const expected = activeRecord.fields[focusedField];
        const nextIdx = current.length;
        const expectedChar = expected[nextIdx];
        const resolvedChar =
            expectedChar && expectedChar.toLowerCase() === charToAdd.toLowerCase()
                ? expectedChar
                : charToAdd;
        handleFieldChange(focusedField, current + resolvedChar);
    };

    const startAutoType = () => {
        stopAutoType();
        setShowKeyboard(true);
        setEntryMode("assist");
        setFormValues({ ...EMPTY_FIELDS });
        setRecordTypoCount(0);
        setAutoTyping(true);

        const queue = FIELD_DEFINITIONS.map((def) => ({
            key: def.key,
            tab: def.tab,
            target: activeRecord.fields[def.key],
        }));

        let fieldIdx = 0;
        let charIdx = 0;
        let workingFields: MortgageRecordFields = { ...EMPTY_FIELDS };

        const step = () => {
            if (fieldIdx >= queue.length) {
                setAutoTyping(false);
                autoTypeTimerRef.current = null;
                playVerifiedChime(muted);
                return;
            }

            const item = queue[fieldIdx];
            setActiveTab(item.tab);
            setFocusedField(item.key);

            if (charIdx < item.target.length) {
                const nextChar = item.target[charIdx];
                const updatedVal = item.target.slice(0, charIdx + 1);
                workingFields = { ...workingFields, [item.key]: updatedVal };
                setFormValues(workingFields);
                setLastKey(nextChar);
                setLastKeyMismatch(false);
                charIdx += 1;
                autoTypeTimerRef.current = window.setTimeout(step, 32);
            } else {
                fieldIdx += 1;
                charIdx = 0;
                autoTypeTimerRef.current = window.setTimeout(step, 140);
            }
        };

        autoTypeTimerRef.current = window.setTimeout(step, 120);
    };

    // Per-tab and overall verification counts
    const fieldStatuses = useMemo(() => {
        const map = {} as Record<MortgageFieldKey, ReturnType<typeof validateCharacterByCharacter>>;
        for (const def of FIELD_DEFINITIONS) {
            map[def.key] = validateCharacterByCharacter(
                formValues[def.key],
                activeRecord.fields[def.key]
            );
        }
        return map;
    }, [activeRecord, formValues]);

    const verifiedCount = FIELD_DEFINITIONS.filter(
        (d) => fieldStatuses[d.key].status === "verified"
    ).length;
    const allVerified = verifiedCount === FIELD_DEFINITIONS.length;

    const tabVerifiedCount = (tab: IntakeTabKey) => {
        const defs = FIELD_DEFINITIONS.filter((d) => d.tab === tab);
        const done = defs.filter((d) => fieldStatuses[d.key].status === "verified").length;
        return `${done}/${defs.length}`;
    };

    const handleSaveValidatedRecord = () => {
        if (!allVerified) return;
        playVerifiedChime(muted);
        const nowStr = new Date().toLocaleTimeString("en-US", { hour12: false });
        setSummaryGrid((prev) => [
            {
                id: `sum-${Date.now()}`,
                recordId: activeRecord.recordId,
                applicantName: activeRecord.fields.fullName,
                status: "100% Verified",
                timestamp: nowStr,
                typosCaught: recordTypoCount,
            },
            ...prev,
        ]);
        appendAuditLog({
            recordId: activeRecord.recordId,
            tabName: "MASTER-GRID",
            columnName: "All 12 Fields",
            expectedValue: "100% Exact Match",
            enteredValue: "100% Exact Match",
            discrepancyIndex: -1,
            kind: "VERIFIED",
            detail: `Record #${activeRecord.recordId} committed (${recordTypoCount} typos caught & corrected)`,
        });
    };

    const activeTabDefs = FIELD_DEFINITIONS.filter((d) => d.tab === activeTab);
    const activeFieldDef =
        FIELD_DEFINITIONS.find((d) => d.key === focusedField) || FIELD_DEFINITIONS[0];

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-emerald-500/30 selection:text-emerald-200">
            {/* Top Enterprise Workstation Header */}
            <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/95 backdrop-blur-md">
                <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
                    <div className="flex flex-wrap items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
                            <ShieldCheck className="h-5 w-5" />
                        </div>
                        <div>
                            <h1 className="text-sm font-bold tracking-tight text-white sm:text-base">
                                SecureQA Workstation v1.0{" "}
                                <span className="font-mono text-xs font-normal text-emerald-400">
                                    — Demo Mode
                                </span>
                            </h1>
                            <p className="text-[11px] text-slate-400">
                                Deterministic Data QA &amp; OS-Level Anti-DLP Shell
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {/* Operator Badge */}
                        <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-slate-300">
                            <UserCheck className="h-3.5 w-3.5 text-emerald-400" />
                            <span className="font-mono font-semibold">{OPERATOR_ID}</span>
                            <span className="hidden text-slate-500 sm:inline">• QA Specialist</span>
                        </div>

                        {/* Mute / Unmute Audio Beep */}
                        <button
                            type="button"
                            onClick={() => setMuted((m) => !m)}
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                                muted
                                    ? "border-slate-700 bg-slate-900 text-slate-400"
                                    : "border-slate-700 bg-slate-900 text-emerald-300 hover:border-emerald-500/40"
                            }`}
                            title={muted ? "Unmute Error Beep" : "Mute Error Beep"}
                        >
                            {muted ? (
                                <VolumeX className="h-3.5 w-3.5" />
                            ) : (
                                <Volume2 className="h-3.5 w-3.5" />
                            )}
                            <span className="hidden sm:inline">
                                {muted ? "Beep Muted" : "Audio Guard"}
                            </span>
                        </button>

                        {/* Security Lockdown Status Pill */}
                        <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${
                                lockdownOpen
                                    ? "border-rose-500/50 bg-rose-500/15 text-rose-300"
                                    : "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                            }`}
                        >
                            <span
                                className={`h-2 w-2 rounded-full ${
                                    lockdownOpen ? "bg-rose-400" : "bg-emerald-400 animate-pulse"
                                }`}
                            />
                            {lockdownOpen ? "SESSION FROZEN" : "DLP Shield Active"}
                        </span>

                        {/* Simulate Security Breach */}
                        <button
                            type="button"
                            onClick={() =>
                                triggerLockdown(
                                    "Simulated Security Breach: Unauthorized screen capture attempt blocked"
                                )
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20"
                        >
                            <ShieldAlert className="h-3.5 w-3.5" />
                            Simulate Security Breach
                        </button>
                    </div>
                </div>
            </header>

            {/* Main Split-Screen Workstation */}
            <main className="mx-auto max-w-[1440px] space-y-6 p-4 sm:p-6">
                <div className="grid gap-6 lg:grid-cols-12">
                    {/* Left Pane (45% -> 5/12 cols): Source Record Viewer */}
                    <div className="lg:col-span-5">
                        <SourceRecordViewer
                            records={SAMPLE_RECORDS}
                            activeRecord={activeRecord}
                            onSelectRecord={handleSelectRecord}
                        />
                    </div>

                    {/* Right Pane (55% -> 7/12 cols): Data Entry, Real-Time QA & DLP Monitor */}
                    <div className="flex flex-col gap-5 lg:col-span-7">
                        <section className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 shadow-xl sm:p-5">
                            {/* Mode Switcher & Actions */}
                            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                                <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-1 text-xs">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            stopAutoType();
                                            setEntryMode("manual");
                                        }}
                                        className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                                            entryMode === "manual"
                                                ? "bg-emerald-500 text-slate-950"
                                                : "text-slate-400 hover:text-slate-200"
                                        }`}
                                    >
                                        Manual Entry (Live Typo Guard)
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setEntryMode("assist");
                                            setShowKeyboard(true);
                                        }}
                                        className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                                            entryMode === "assist"
                                                ? "bg-emerald-500 text-slate-950"
                                                : "text-slate-400 hover:text-slate-200"
                                        }`}
                                    >
                                        Auto-Assist / On-Screen Keyboard
                                    </button>
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setShowKeyboard((k) => !k)}
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-600"
                                    >
                                        <Keyboard className="h-3.5 w-3.5 text-emerald-400" />
                                        {showKeyboard ? "Hide Keys" : "Show Keys"}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleSelectRecord(activeRecord.recordId)}
                                        className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-600"
                                        title="Reset Form"
                                    >
                                        <RotateCcw className="h-3.5 w-3.5" />
                                        Reset
                                    </button>
                                </div>
                            </div>

                            {/* 3 Structured Intake Tabs */}
                            <div className="mb-4 grid grid-cols-3 gap-2">
                                {(
                                    [
                                        { key: "personal", label: "Personal Information" },
                                        { key: "asset", label: "Asset Information" },
                                        { key: "official", label: "Official Information" },
                                    ] as Array<{ key: IntakeTabKey; label: string }>
                                ).map((tab) => {
                                    const active = activeTab === tab.key;
                                    return (
                                        <button
                                            key={tab.key}
                                            type="button"
                                            onClick={() => setActiveTab(tab.key)}
                                            className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition ${
                                                active
                                                    ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-300"
                                                    : "border-slate-800 bg-slate-950/60 text-slate-400 hover:text-slate-200"
                                            }`}
                                        >
                                            <span className="truncate">{tab.label}</span>
                                            <span className="ml-1.5 rounded bg-slate-900 px-1.5 py-0.5 font-mono text-[10px]">
                                                {tabVerifiedCount(tab.key)}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Real-Time Character-by-Character Form Fields */}
                            <div className="grid gap-4 sm:grid-cols-2">
                                {activeTabDefs.map((def) => {
                                    const val = formValues[def.key];
                                    const check = fieldStatuses[def.key];
                                    const isMismatch = check.status === "mismatch";
                                    const isVerified = check.status === "verified";
                                    const isMatching = check.status === "matching";

                                    return (
                                        <div key={def.key} className="space-y-1.5">
                                            <div className="flex items-center justify-between text-xs">
                                                <label className="font-semibold text-slate-200">
                                                    {def.label}
                                                </label>
                                                <span className="font-mono text-[10px] text-slate-500">
                                                    {def.ruleHint}
                                                </span>
                                            </div>

                                            <div className="relative">
                                                <input
                                                    type="text"
                                                    value={val}
                                                    placeholder={def.placeholder}
                                                    onFocus={() => setFocusedField(def.key)}
                                                    onChange={(e) =>
                                                        handleFieldChange(def.key, e.target.value)
                                                    }
                                                    spellCheck={false}
                                                    autoComplete="off"
                                                    className={`w-full rounded-xl border bg-slate-950 px-3.5 py-2.5 pr-9 font-mono text-sm text-white outline-none transition ${
                                                        isMismatch
                                                            ? "border-rose-500 ring-2 ring-rose-500/25"
                                                            : isVerified
                                                              ? "border-emerald-500 ring-1 ring-emerald-500/25"
                                                              : isMatching
                                                                ? "border-emerald-500/50"
                                                                : "border-slate-800 focus:border-slate-600"
                                                    }`}
                                                />
                                                {isVerified && (
                                                    <CheckCircle2 className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-emerald-400" />
                                                )}
                                                {isMismatch && (
                                                    <AlertTriangle className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-rose-400" />
                                                )}
                                            </div>

                                            {/* Exact Inline Discrepancy / Whitespace Feedback */}
                                            <div className="min-h-[18px] font-mono text-[11px]">
                                                {isMismatch && (
                                                    <p className="font-semibold text-rose-400">
                                                        {check.message}
                                                    </p>
                                                )}
                                                {!isMismatch && check.whitespaceIssue && (
                                                    <p className="text-amber-400">
                                                        {check.whitespaceIssue}
                                                    </p>
                                                )}
                                                {isVerified && (
                                                    <p className="text-emerald-400">
                                                        100% Exact Match
                                                    </p>
                                                )}
                                                {isMatching && !check.whitespaceIssue && (
                                                    <p className="text-slate-400">{check.message}</p>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Toggleable On-Screen Keyboard & Auto-Type Widget */}
                            {(showKeyboard || entryMode === "assist") && (
                                <div className="mt-5">
                                    <OnScreenKeyboard
                                        lastKey={lastKey}
                                        lastKeyMismatch={lastKeyMismatch}
                                        autoTyping={autoTyping}
                                        onVirtualKeyPress={handleVirtualKeyPress}
                                        onToggleAutoType={
                                            autoTyping ? stopAutoType : startAutoType
                                        }
                                        activeFieldLabel={activeFieldDef.label}
                                    />
                                </div>
                            )}

                            {/* Submit / Populate Master Summary Grid */}
                            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
                                <div className="text-xs text-slate-400">
                                    Validation Progress:{" "}
                                    <strong className="font-mono text-white">
                                        {verifiedCount} / {FIELD_DEFINITIONS.length} fields verified
                                    </strong>{" "}
                                    • Typos caught:{" "}
                                    <strong className="font-mono text-rose-400">
                                        {recordTypoCount}
                                    </strong>
                                </div>

                                <button
                                    type="button"
                                    disabled={!allVerified}
                                    onClick={handleSaveValidatedRecord}
                                    className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold transition ${
                                        allVerified
                                            ? "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
                                            : "cursor-not-allowed border border-slate-800 bg-slate-950 text-slate-500"
                                    }`}
                                >
                                    <CheckCircle2 className="h-4 w-4" />
                                    Commit to Master Summary Grid
                                </button>
                            </div>
                        </section>

                        {/* Compact DLP & OS-Lockdown Monitor Widget */}
                        <section className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 shadow-xl">
                            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                    <Lock className="h-4 w-4 text-emerald-400" />
                                    <h2 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                                        DLP &amp; OS-Lockdown Monitor (Win32 Simulation)
                                    </h2>
                                </div>
                                <button
                                    type="button"
                                    onClick={() =>
                                        triggerLockdown(
                                            "Blacklisted Process Detected: SnippingTool.exe / Chrome.exe (Process Watchdog)"
                                        )
                                    }
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-300 transition hover:bg-amber-500/20"
                                >
                                    <ShieldAlert className="h-3.5 w-3.5" />
                                    Test Watchdog Alert
                                </button>
                            </div>

                            <div className="grid gap-2.5 font-mono text-[11px] sm:grid-cols-3">
                                <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2.5">
                                    <span className="flex items-center gap-2 text-slate-300">
                                        <MonitorOff className="h-3.5 w-3.5 text-emerald-400" />
                                        Screen Capture (WDA_EXCLUDEFROMCAPTURE)
                                    </span>
                                    <span className="font-bold text-emerald-400">ENABLED</span>
                                </div>
                                <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2.5">
                                    <span className="flex items-center gap-2 text-slate-300">
                                        <Keyboard className="h-3.5 w-3.5 text-emerald-400" />
                                        Shortcuts (Alt+Tab / Win / PrtSc)
                                    </span>
                                    <span className="font-bold text-emerald-400">INTERCEPTED</span>
                                </div>
                                <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2.5">
                                    <span className="flex items-center gap-2 text-slate-300">
                                        <Cpu className="h-3.5 w-3.5 text-emerald-400" />
                                        Process Watchdog
                                    </span>
                                    <span className="font-bold text-emerald-400">MONITORING</span>
                                </div>
                            </div>
                        </section>
                    </div>
                </div>

                {/* Bottom Section: Master Summary Grid + Live Audit & Discrepancy Log */}
                <div className="grid gap-6 lg:grid-cols-12">
                    {/* Master Summary Grid */}
                    <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/90 lg:col-span-6">
                        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/70 px-4 py-3">
                            <div className="flex items-center gap-2">
                                <Table2 className="h-4 w-4 text-emerald-400" />
                                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                                    Master Summary Grid ({summaryGrid.length})
                                </h2>
                            </div>
                        </div>

                        {summaryGrid.length === 0 ? (
                            <p className="p-6 text-center text-xs text-slate-500">
                                Complete all 3 tabs (or run Auto-Type Sample Record) and click
                                &ldquo;Commit to Master Summary Grid&rdquo;.
                            </p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead className="border-b border-slate-800 bg-slate-950/40 text-[11px] uppercase text-slate-400">
                                        <tr>
                                            <th className="px-4 py-2.5">Record ID</th>
                                            <th className="px-4 py-2.5">Applicant</th>
                                            <th className="px-4 py-2.5">Status</th>
                                            <th className="px-4 py-2.5">Typos Caught</th>
                                            <th className="px-4 py-2.5">Timestamp</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-800/70 font-mono">
                                        {summaryGrid.map((row) => (
                                            <tr key={row.id}>
                                                <td className="px-4 py-2.5 font-bold text-emerald-400">
                                                    #{row.recordId}
                                                </td>
                                                <td className="px-4 py-2.5 font-sans font-medium text-white">
                                                    {row.applicantName}
                                                </td>
                                                <td className="px-4 py-2.5">
                                                    <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                                                        {row.status}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-2.5 text-amber-300">
                                                    {row.typosCaught}
                                                </td>
                                                <td className="px-4 py-2.5 text-slate-400">
                                                    {row.timestamp}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>

                    {/* Live Audit & Discrepancy Log */}
                    <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/90 lg:col-span-6">
                        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/70 px-4 py-3">
                            <div className="flex items-center gap-2">
                                <ClipboardList className="h-4 w-4 text-emerald-400" />
                                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                                    Live Audit &amp; Discrepancy Log ({auditLogs.length})
                                </h2>
                            </div>
                            {auditLogs.length > 0 && (
                                <button
                                    type="button"
                                    onClick={() => setAuditLogs([])}
                                    className="text-[11px] text-slate-400 hover:text-white"
                                >
                                    Clear
                                </button>
                            )}
                        </div>

                        {auditLogs.length === 0 ? (
                            <p className="p-6 text-center text-xs text-slate-500">
                                Type a wrong character in any field or click &ldquo;Test Watchdog
                                Alert&rdquo; to see real-time audit logging.
                            </p>
                        ) : (
                            <div className="max-h-64 divide-y divide-slate-800/70 overflow-y-auto font-mono text-[11px]">
                                {auditLogs.map((log) => (
                                    <div key={log.id} className="px-4 py-2.5">
                                        <div className="flex items-center justify-between gap-2">
                                            <span
                                                className={`font-bold ${
                                                    log.kind === "TYPO"
                                                        ? "text-rose-400"
                                                        : log.kind === "SECURITY"
                                                          ? "text-amber-400"
                                                          : "text-emerald-400"
                                                }`}
                                            >
                                                [{log.kind}] #{log.recordId} • {log.tabName} /{" "}
                                                {log.columnName}
                                            </span>
                                            <span className="text-slate-500">{log.timestamp}</span>
                                        </div>
                                        <p className="mt-0.5 text-slate-300">{log.detail}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            </main>

            <LockdownModal
                open={lockdownOpen}
                reason={lockdownReason}
                timestamp={lockdownAt}
                operatorId={OPERATOR_ID}
                onUnlock={() => setLockdownOpen(false)}
            />
        </div>
    );
}
