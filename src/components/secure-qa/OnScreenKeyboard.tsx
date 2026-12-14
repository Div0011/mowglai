"use client";

import { Keyboard, Play, Square } from "lucide-react";

const KEY_ROWS = [
    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "/"],
    ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "@", "."],
    ["A", "S", "D", "F", "G", "H", "J", "K", "L", "$", ",", "'"],
    ["Z", "X", "C", "V", "B", "N", "M", "SPACE", "BACK"],
];

interface OnScreenKeyboardProps {
    lastKey: string | null;
    lastKeyMismatch: boolean;
    autoTyping: boolean;
    onVirtualKeyPress: (key: string) => void;
    onToggleAutoType: () => void;
    activeFieldLabel: string;
}

export function OnScreenKeyboard({
    lastKey,
    lastKeyMismatch,
    autoTyping,
    onVirtualKeyPress,
    onToggleAutoType,
    activeFieldLabel,
}: OnScreenKeyboardProps) {
    const normalizedLast = lastKey ? (lastKey === " " ? "SPACE" : lastKey.toUpperCase()) : null;

    return (
        <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-3.5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs">
                    <Keyboard className="h-4 w-4 text-emerald-400" />
                    <span className="font-semibold text-slate-200">
                        On-Screen Assist Keyboard
                    </span>
                    <span className="rounded bg-slate-800 px-2 py-0.5 text-[11px] text-slate-400">
                        Target: {activeFieldLabel}
                    </span>
                </div>

                <button
                    type="button"
                    onClick={onToggleAutoType}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        autoTyping
                            ? "bg-rose-500/20 text-rose-300 hover:bg-rose-500/30"
                            : "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
                    }`}
                >
                    {autoTyping ? (
                        <>
                            <Square className="h-3.5 w-3.5" />
                            Stop Auto-Type
                        </>
                    ) : (
                        <>
                            <Play className="h-3.5 w-3.5" />
                            Auto-Type Sample Record
                        </>
                    )}
                </button>
            </div>

            <div className="space-y-1.5">
                {KEY_ROWS.map((row, rIdx) => (
                    <div key={rIdx} className="flex flex-wrap justify-center gap-1">
                        {row.map((k) => {
                            const isActive = normalizedLast === k;
                            const isWide = k === "SPACE" || k === "BACK";
                            return (
                                <button
                                    key={k}
                                    type="button"
                                    onClick={() => onVirtualKeyPress(k)}
                                    className={`h-8 rounded-md border px-2 font-mono text-[11px] font-semibold transition sm:h-9 ${
                                        isWide ? "min-w-[68px] px-3" : "min-w-[28px] sm:min-w-[32px]"
                                    } ${
                                        isActive
                                            ? lastKeyMismatch
                                                ? "border-rose-400 bg-rose-500 text-white shadow-sm shadow-rose-500/40"
                                                : "border-emerald-400 bg-emerald-500 text-slate-950 shadow-sm shadow-emerald-500/40"
                                            : "border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700 hover:bg-slate-800"
                                    }`}
                                >
                                    {k === "SPACE" ? "SPACE" : k === "BACK" ? "⌫" : k}
                                </button>
                            );
                        })}
                    </div>
                ))}
            </div>
        </div>
    );
}
