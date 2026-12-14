"use client";

import { useState } from "react";
import { AlertOctagon, Lock, ShieldAlert, Unlock } from "lucide-react";

interface LockdownModalProps {
    open: boolean;
    reason: string;
    timestamp: string;
    operatorId: string;
    onUnlock: () => void;
}

export function LockdownModal({
    open,
    reason,
    timestamp,
    operatorId,
    onUnlock,
}: LockdownModalProps) {
    const [pin, setPin] = useState("");
    const [error, setError] = useState<string | null>(null);

    if (!open) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (pin.trim() === "1234") {
            setPin("");
            setError(null);
            onUnlock();
        } else {
            setError("Invalid Supervisor PIN. Demo PIN is 1234.");
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 p-4 backdrop-blur-md">
            <div className="w-full max-w-lg rounded-2xl border-2 border-rose-500/70 bg-slate-900 p-6 text-slate-100 shadow-2xl shadow-rose-950/50 sm:p-8">
                <div className="mb-5 flex items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-rose-500/20 text-rose-400">
                        <ShieldAlert className="h-7 w-7" />
                    </div>
                    <div>
                        <p className="font-mono text-xs font-bold uppercase tracking-widest text-rose-400">
                            OS-LEVEL ANTI-DLP ENFORCEMENT
                        </p>
                        <h2 className="text-xl font-bold text-white">
                            Session Frozen — Compliance Violation
                        </h2>
                    </div>
                </div>

                <div className="mb-5 space-y-2 rounded-xl border border-rose-500/30 bg-rose-950/30 p-4 font-mono text-xs">
                    <div className="flex items-start gap-2 text-rose-200">
                        <AlertOctagon className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                        <span>{reason}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 border-t border-rose-500/20 pt-2 text-[11px] text-slate-300">
                        <span>Operator: {operatorId}</span>
                        <span>Timestamp: {timestamp}</span>
                        <span>Clipboard: WIPED (EmptyClipboard)</span>
                        <span>Display: WDA_EXCLUDEFROMCAPTURE</span>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-3">
                    <label className="block text-xs font-medium text-slate-300">
                        Supervisor Override PIN{" "}
                        <span className="font-mono text-emerald-400">(Demo PIN: 1234)</span>
                    </label>
                    <div className="flex gap-2">
                        <div className="relative flex-1">
                            <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-500" />
                            <input
                                type="password"
                                placeholder="Enter 1234"
                                value={pin}
                                onChange={(e) => setPin(e.target.value)}
                                className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pl-9 pr-3 font-mono text-sm text-white outline-none focus:border-emerald-400"
                                autoFocus
                            />
                        </div>
                        <button
                            type="submit"
                            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
                        >
                            <Unlock className="h-4 w-4" />
                            Admin Unlock
                        </button>
                    </div>
                    {error && <p className="text-xs font-medium text-rose-400">{error}</p>}
                </form>
            </div>
        </div>
    );
}
