"use client";

import { useEffect, useState } from "react";
import {
    CashflowSession,
    DEFAULT_SESSION,
    loadCashflowSession,
    saveCashflowSession,
} from "./i18n";
import { CashflowState, loadCashflowState, subscribeCashflowSync } from "./store";

export function useCashflowApp() {
    const [state, setState] = useState<CashflowState | null>(null);
    const [session, setSession] = useState<CashflowSession>(DEFAULT_SESSION);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        setState(loadCashflowState());
        setSession(loadCashflowSession());
        setReady(true);

        const unsub = subscribeCashflowSync((updated) => {
            setState(updated);
        });
        return unsub;
    }, []);

    const updateSession = (patch: Partial<CashflowSession>) => {
        setSession((prev) => {
            const next = { ...prev, ...patch };
            saveCashflowSession(next);
            return next;
        });
    };

    return { state, setState, session, updateSession, ready };
}
