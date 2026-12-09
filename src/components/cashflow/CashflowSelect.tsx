"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown } from "lucide-react";

export interface SelectOption {
    value: string;
    label: string;
    sublabel?: string;
}

interface CashflowSelectProps {
    value: string;
    onChange: (value: string) => void;
    options: SelectOption[];
    isDark: boolean;
    placeholder?: string;
    className?: string;
}

export function CashflowSelect({
    value,
    onChange,
    options,
    isDark,
    placeholder = "Select...",
    className = "",
}: CashflowSelectProps) {
    const [open, setOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    const selected = options.find((o) => o.value === value);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <div ref={containerRef} className={`relative ${className}`}>
            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-sm transition ${
                    isDark
                        ? "border-white/10 bg-white/[0.05] text-[#e8eaed] hover:bg-white/[0.08]"
                        : "border-black/10 bg-white/90 text-[#202124] hover:bg-black/[0.02]"
                }`}
            >
                <span className="truncate font-medium">
                    {selected ? selected.label : placeholder}
                </span>
                <ChevronDown
                    className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                        open ? "rotate-180" : ""
                    } ${isDark ? "text-[#9aa0a6]" : "text-[#5f6368]"}`}
                />
            </button>

            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0, y: -6, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -6, scale: 0.98 }}
                        transition={{ duration: 0.16, ease: "easeOut" }}
                        className={`absolute left-0 right-0 z-50 mt-1.5 max-h-60 overflow-y-auto rounded-2xl border p-1.5 shadow-xl backdrop-blur-xl ${
                            isDark
                                ? "border-white/15 bg-[#1c1d20]/95 text-[#e8eaed]"
                                : "border-black/10 bg-white/95 text-[#202124]"
                        }`}
                    >
                        {options.map((opt) => {
                            const active = opt.value === value;
                            return (
                                <button
                                    key={opt.value}
                                    type="button"
                                    onClick={() => {
                                        onChange(opt.value);
                                        setOpen(false);
                                    }}
                                    className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition ${
                                        active
                                            ? isDark
                                                ? "bg-[#8ab4f8]/15 text-[#8ab4f8]"
                                                : "bg-[#e8f0fe] text-[#1a73e8]"
                                            : isDark
                                              ? "hover:bg-white/[0.06]"
                                              : "hover:bg-black/[0.04]"
                                    }`}
                                >
                                    <div className="min-w-0">
                                        <p className="truncate font-medium">{opt.label}</p>
                                        {opt.sublabel && (
                                            <p
                                                className={`truncate text-[11px] ${
                                                    isDark ? "text-[#9aa0a6]" : "text-[#5f6368]"
                                                }`}
                                            >
                                                {opt.sublabel}
                                            </p>
                                        )}
                                    </div>
                                    {active && <Check className="h-4 w-4 shrink-0" />}
                                </button>
                            );
                        })}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
