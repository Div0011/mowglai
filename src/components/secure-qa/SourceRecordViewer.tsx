"use client";

import { useState } from "react";
import { Eye, FileText, Lock, ZoomIn, ZoomOut } from "lucide-react";
import { FIELD_DEFINITIONS } from "@/lib/secure-qa/records";
import { MortgageRecord } from "@/lib/secure-qa/types";

interface SourceRecordViewerProps {
    records: MortgageRecord[];
    activeRecord: MortgageRecord;
    onSelectRecord: (recordId: string) => void;
}

export function SourceRecordViewer({
    records,
    activeRecord,
    onSelectRecord,
}: SourceRecordViewerProps) {
    const [zoom, setZoom] = useState<number>(100);
    const [viewMode, setViewMode] = useState<"scanned" | "truth">("scanned");

    return (
        <section className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/90 shadow-xl">
            {/* Viewer Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-950/70 px-4 py-3">
                <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-emerald-400" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                        Source Record Viewer
                    </span>
                    <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[11px] text-emerald-400">
                        {activeRecord.documentCode}
                    </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    {/* Scanned vs Ground Truth Toggle */}
                    <div className="inline-flex rounded-lg border border-slate-800 bg-slate-900 p-0.5 text-[11px]">
                        <button
                            type="button"
                            onClick={() => setViewMode("scanned")}
                            className={`rounded-md px-2.5 py-1 font-medium transition ${
                                viewMode === "scanned"
                                    ? "bg-emerald-500 text-slate-950"
                                    : "text-slate-400 hover:text-slate-200"
                            }`}
                        >
                            Scanned Form
                        </button>
                        <button
                            type="button"
                            onClick={() => setViewMode("truth")}
                            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition ${
                                viewMode === "truth"
                                    ? "bg-emerald-500 text-slate-950"
                                    : "text-slate-400 hover:text-slate-200"
                            }`}
                        >
                            <Eye className="h-3 w-3" />
                            Ground-Truth
                        </button>
                    </div>

                    {/* Zoom Controls */}
                    {viewMode === "scanned" && (
                        <div className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-1.5 py-0.5 text-[11px] text-slate-300">
                            <button
                                type="button"
                                onClick={() => setZoom((z) => Math.max(75, z - 15))}
                                className="p-1 hover:text-white"
                                title="Zoom Out"
                            >
                                <ZoomOut className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-9 text-center font-mono">{zoom}%</span>
                            <button
                                type="button"
                                onClick={() => setZoom((z) => Math.min(135, z + 15))}
                                className="p-1 hover:text-white"
                                title="Zoom In"
                            >
                                <ZoomIn className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Record Switcher Bar */}
            <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 bg-slate-900/60 px-4 py-2.5">
                <span className="text-[11px] font-medium text-slate-400">Active Batch:</span>
                {records.map((rec) => {
                    const active = rec.recordId === activeRecord.recordId;
                    return (
                        <button
                            key={rec.recordId}
                            type="button"
                            onClick={() => onSelectRecord(rec.recordId)}
                            className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                                active
                                    ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-300"
                                    : "border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                            }`}
                        >
                            #{rec.recordId} — {rec.fields.fullName}
                        </button>
                    );
                })}
            </div>

            {/* Document Viewport */}
            <div className="flex-1 overflow-auto bg-slate-950/80 p-4 sm:p-5">
                {viewMode === "scanned" ? (
                    <div
                        className="mx-auto origin-top transition-transform duration-150"
                        style={{
                            transform: `scale(${zoom / 100})`,
                            width: zoom > 100 ? `${Math.round((100 / zoom) * 100)}%` : "100%",
                        }}
                    >
                        {/* Realistic Scanned Mortgage Document Sheet */}
                        <div className="relative select-none rounded-sm border border-stone-300 bg-[#f8f6f0] p-5 text-stone-900 shadow-lg sm:p-6">
                            {/* Subtle Scan Grain / Diagonal Watermark */}
                            <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.045]">
                                <span className="-rotate-12 font-mono text-4xl font-black tracking-widest text-stone-900">
                                    CONFIDENTIAL • DECRYPTED
                                </span>
                            </div>

                            {/* Form Header + SVG Barcode */}
                            <div className="relative flex flex-wrap items-start justify-between gap-3 border-b-2 border-stone-800 pb-3">
                                <div>
                                    <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-stone-500">
                                        FORM US-MORTGAGE-1003 • SOURCE ASSET
                                    </p>
                                    <h3 className="mt-0.5 font-serif text-lg font-bold tracking-tight text-stone-900">
                                        {activeRecord.lenderName}
                                    </h3>
                                    <p className="font-mono text-[11px] text-stone-600">
                                        Record ID: #{activeRecord.recordId} • Scanned:{" "}
                                        {activeRecord.scannedAt}
                                    </p>
                                </div>

                                <div className="flex flex-col items-end">
                                    <svg
                                        width="112"
                                        height="28"
                                        viewBox="0 0 112 28"
                                        className="text-stone-800"
                                        aria-label="Document Barcode"
                                    >
                                        <rect x="0" y="0" width="3" height="24" fill="currentColor" />
                                        <rect x="5" y="0" width="1" height="24" fill="currentColor" />
                                        <rect x="9" y="0" width="4" height="24" fill="currentColor" />
                                        <rect x="16" y="0" width="2" height="24" fill="currentColor" />
                                        <rect x="21" y="0" width="1" height="24" fill="currentColor" />
                                        <rect x="25" y="0" width="5" height="24" fill="currentColor" />
                                        <rect x="33" y="0" width="2" height="24" fill="currentColor" />
                                        <rect x="38" y="0" width="3" height="24" fill="currentColor" />
                                        <rect x="44" y="0" width="1" height="24" fill="currentColor" />
                                        <rect x="48" y="0" width="4" height="24" fill="currentColor" />
                                        <rect x="55" y="0" width="2" height="24" fill="currentColor" />
                                        <rect x="60" y="0" width="3" height="24" fill="currentColor" />
                                        <rect x="66" y="0" width="1" height="24" fill="currentColor" />
                                        <rect x="70" y="0" width="5" height="24" fill="currentColor" />
                                        <rect x="78" y="0" width="2" height="24" fill="currentColor" />
                                        <rect x="83" y="0" width="3" height="24" fill="currentColor" />
                                        <rect x="89" y="0" width="1" height="24" fill="currentColor" />
                                        <rect x="93" y="0" width="4" height="24" fill="currentColor" />
                                        <rect x="100" y="0" width="2" height="24" fill="currentColor" />
                                        <rect x="105" y="0" width="3" height="24" fill="currentColor" />
                                    </svg>
                                    <span className="font-mono text-[9px] text-stone-600">
                                        {activeRecord.documentCode}
                                    </span>
                                </div>
                            </div>

                            {/* Section I: Personal Information */}
                            <div className="mt-4">
                                <h4 className="bg-stone-800 px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-stone-100">
                                    Section I — Borrower Personal Information
                                </h4>
                                <div className="grid grid-cols-1 gap-2 border border-t-0 border-stone-400 p-3 sm:grid-cols-2">
                                    <div>
                                        <p className="font-mono text-[9px] uppercase text-stone-500">
                                            1A. Full Legal Name
                                        </p>
                                        <p className="font-mono text-xs font-bold text-stone-900">
                                            {activeRecord.fields.fullName}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="font-mono text-[9px] uppercase text-stone-500">
                                            1B. SSN / Tax ID Suffix
                                        </p>
                                        <p className="font-mono text-xs font-bold text-stone-900">
                                            {activeRecord.fields.ssnSuffix}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="font-mono text-[9px] uppercase text-stone-500">
                                            1C. Date of Birth (MM/DD/YYYY)
                                        </p>
                                        <p className="font-mono text-xs font-bold text-stone-900">
                                            {activeRecord.fields.dob}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="font-mono text-[9px] uppercase text-stone-500">
                                            1D. Applicant Email
                                        </p>
                                        <p className="break-all font-mono text-xs font-bold text-stone-900">
                                            {activeRecord.fields.applicantEmail}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Section II: Asset Information */}
                            <div className="mt-3">
                                <h4 className="bg-stone-800 px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-stone-100">
                                    Section II — Collateral &amp; Asset Information
                                </h4>
                                <div className="grid grid-cols-1 gap-2 border border-t-0 border-stone-400 p-3 sm:grid-cols-2">
                                    <div className="sm:col-span-2">
                                        <p className="font-mono text-[9px] uppercase text-stone-500">
                                            2A. Subject Property Address
                                        </p>
                                        <p className="font-mono text-xs font-bold text-stone-900">
                                            {activeRecord.fields.propertyAddress}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="font-mono text-[9px] uppercase text-stone-500">
                                            2B. Appraised Valuation
                                        </p>
                                        <p className="font-mono text-xs font-bold text-stone-900">
                                            {activeRecord.fields.valuationAmount}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="font-mono text-[9px] uppercase text-stone-500">
                                            2C. Loan Program Type
                                        </p>
                                        <p className="font-mono text-xs font-bold text-stone-900">
                                            {activeRecord.fields.loanType}
                                        </p>
                                    </div>
                                    <div className="sm:col-span-2">
                                        <p className="font-mono text-[9px] uppercase text-stone-500">
                                            2D. Assessor Parcel Number (APN)
                                        </p>
                                        <p className="font-mono text-xs font-bold text-stone-900">
                                            {activeRecord.fields.parcelNumber}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Section III: Official Information */}
                            <div className="mt-3">
                                <h4 className="bg-stone-800 px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-stone-100">
                                    Section III — Official Underwriting &amp; Recording
                                </h4>
                                <div className="grid grid-cols-1 gap-2 border border-t-0 border-stone-400 p-3 sm:grid-cols-2">
                                    <div>
                                        <p className="font-mono text-[9px] uppercase text-stone-500">
                                            3A. Underwriter Code
                                        </p>
                                        <p className="font-mono text-xs font-bold text-stone-900">
                                            {activeRecord.fields.underwriterCode}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="font-mono text-[9px] uppercase text-stone-500">
                                            3B. Filing Date
                                        </p>
                                        <p className="font-mono text-xs font-bold text-stone-900">
                                            {activeRecord.fields.filingDate}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="font-mono text-[9px] uppercase text-stone-500">
                                            3C. County / Jurisdiction
                                        </p>
                                        <p className="font-mono text-xs font-bold text-stone-900">
                                            {activeRecord.fields.jurisdiction}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="font-mono text-[9px] uppercase text-stone-500">
                                            3D. Clearance Status
                                        </p>
                                        <p className="font-mono text-xs font-bold text-emerald-800">
                                            {activeRecord.fields.verificationStatus}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-3 flex items-center justify-between border-t border-stone-300 pt-2 font-mono text-[9px] text-stone-500">
                                <span className="inline-flex items-center gap-1">
                                    <Lock className="h-3 w-3" />
                                    COPY/CLIPBOARD BLOCKED BY ANTI-DLP SHELL
                                </span>
                                <span>PAGE 1 OF 1</span>
                            </div>
                        </div>
                    </div>
                ) : (
                    /* Ground Truth Reference View */
                    <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
                        <div className="border-b border-slate-800 bg-slate-950/60 px-4 py-2.5 text-xs font-semibold text-emerald-400">
                            Expected Ground-Truth Dictionary (100% Character Match Target)
                        </div>
                        <div className="divide-y divide-slate-800/80">
                            {FIELD_DEFINITIONS.map((def) => (
                                <div
                                    key={def.key}
                                    className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs"
                                >
                                    <div>
                                        <span className="font-medium text-slate-300">
                                            {def.label}
                                        </span>
                                        <span className="ml-2 text-[10px] uppercase text-slate-500">
                                            ({def.tab})
                                        </span>
                                    </div>
                                    <code className="rounded bg-slate-950 px-2 py-0.5 font-mono text-emerald-300">
                                        {activeRecord.fields[def.key]}
                                    </code>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
}
