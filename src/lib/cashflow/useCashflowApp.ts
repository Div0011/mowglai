"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
    CashflowSession,
    DEFAULT_SESSION,
    loadCashflowSession,
    saveCashflowSession,
} from "./i18n";
import { CashflowState, loadCashflowState, subscribeCashflowSync } from "./store";

export function useCashflowApp() {
    const router = useRouter();
    const pathname = usePathname();
    const [state, setState] = useState<CashflowState | null>(null);
    const [session, setSession] = useState<CashflowSession>(DEFAULT_SESSION);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        const initialState = loadCashflowState();
        const initialSession = loadCashflowSession();
        setState(initialState);
        setSession(initialSession);
        setReady(true);

        const enforceActiveAccount = (st: CashflowState, sess: CashflowSession) => {
            const isLoginPage =
                pathname === "/automation/cashflow" || pathname === "/automation/cashflow/";
            if (isLoginPage) return;

            if (!sess.loggedIn) {
                router.replace("/automation/cashflow");
                return;
            }
            const userAcc = st.users.find(
                (u) =>
                    (sess.username && u.username.toLowerCase() === sess.username.toLowerCase()) ||
                    (sess.role === "AGENT" && u.agentId === sess.agentId) ||
                    (sess.role === "SUB_ADMIN" &&
                        u.role === "SUB_ADMIN" &&
                        u.cellCode === sess.cellCode &&
                        u.fullName === sess.userName)
            );
            if (!userAcc || !userAcc.active) {
                const loggedOut: CashflowSession = { ...sess, loggedIn: false };
                saveCashflowSession(loggedOut);
                setSession(loggedOut);
                router.replace("/automation/cashflow?disabled=1");
            }
        };

        enforceActiveAccount(initialState, initialSession);

        const unsub = subscribeCashflowSync((updated) => {
            setState(updated);
            enforceActiveAccount(updated, loadCashflowSession());
        });
        return unsub;
    }, [pathname, router]);

    const updateSession = (patch: Partial<CashflowSession>) => {
        setSession((prev) => {
            const next = { ...prev, ...patch };
            saveCashflowSession(next);
            return next;
        });
    };

    return { state, setState, session, updateSession, ready };
}
