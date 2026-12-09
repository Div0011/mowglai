"use client";

import { useEffect, useState } from "react";
import { loadCashflowSession } from "@/lib/cashflow/i18n";

export function CashflowThemeBackdrop({ children }: { children: React.ReactNode }) {
    const [theme, setTheme] = useState<"light" | "dark">("light");

    useEffect(() => {
        const syncTheme = () => {
            const sess = loadCashflowSession();
            setTheme(sess.theme);
            document.body.style.backgroundColor = sess.theme === "dark" ? "#111214" : "#f4f6f9";
        };
        syncTheme();
        window.addEventListener("storage", syncTheme);
        return () => {
            window.removeEventListener("storage", syncTheme);
            document.body.style.backgroundColor = "";
        };
    }, []);

    return (
        <div
            className={`min-h-screen w-full transition-colors duration-200 ${
                theme === "dark" ? "bg-[#111214] text-[#e8eaed]" : "bg-[#f4f6f9] text-[#202124]"
            }`}
        >
            {children}
        </div>
    );
}
