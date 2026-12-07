"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Building2, ShieldCheck, UserCheck, Wallet } from "lucide-react";
import { CashflowShell } from "@/components/cashflow/CashflowShell";
import { COPY } from "@/lib/cashflow/i18n";
import { UserRole } from "@/lib/cashflow/store";
import { useCashflowApp } from "@/lib/cashflow/useCashflowApp";

export default function CashflowLoginPage() {
    const router = useRouter();
    const { state, session, updateSession, ready } = useCashflowApp();
    const [selectedRole, setSelectedRole] = useState<UserRole>(session.role);
    const [selectedAgentId, setSelectedAgentId] = useState<string>(session.agentId);
    const [selectedCellCode, setSelectedCellCode] = useState<string>(session.cellCode);

    const t = COPY[session.lang];
    const isDark = session.theme === "dark";

    if (!ready || !state) {
        return null;
    }

    const roles: Array<{
        id: UserRole;
        label: string;
        desc: string;
        icon: typeof ShieldCheck;
    }> = [
        { id: "AGENT", label: t.roleAgent, desc: t.roleAgentDesc, icon: Wallet },
        { id: "SUB_ADMIN", label: t.roleSubAdmin, desc: t.roleSubAdminDesc, icon: Building2 },
        { id: "ADMIN", label: t.roleAdmin, desc: t.roleAdminDesc, icon: ShieldCheck },
    ];

    const handleSignIn = (e: React.FormEvent) => {
        e.preventDefault();
        const chosenAgent = state.agents.find((a) => a.id === selectedAgentId) || state.agents[0];
        const chosenCell = state.cells.find((c) => c.code === selectedCellCode) || state.cells[0];

        let userName = "Admin";
        if (selectedRole === "AGENT" && chosenAgent) {
            userName = chosenAgent.name;
        } else if (selectedRole === "SUB_ADMIN" && chosenCell) {
            userName = chosenCell.subAdminName;
        }

        updateSession({
            role: selectedRole,
            userName,
            agentId: chosenAgent?.id || "agent-1",
            cellCode: chosenCell?.code || "NCR-01",
            loggedIn: true,
        });
        router.push("/automation/cashflow/daily");
    };

    const cardCls = isDark
        ? "border-[#2d2e30] bg-[#1e1e1e]"
        : "border-[#dadce0] bg-white";
    const inputCls = isDark
        ? "border-[#3c4043] bg-[#292a2d] text-[#e8eaed]"
        : "border-[#dadce0] bg-white text-[#202124]";
    const mutedCls = isDark ? "text-[#9aa0a6]" : "text-[#5f6368]";

    return (
        <CashflowShell session={session} onUpdateSession={updateSession} showNav={false}>
            <div className="mx-auto mt-6 max-w-md sm:mt-12">
                <form
                    onSubmit={handleSignIn}
                    className={`rounded-2xl border p-6 shadow-sm sm:p-8 ${cardCls}`}
                >
                    <div className="mb-6 text-center">
                        <div
                            className={`mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl ${
                                isDark
                                    ? "bg-[#8ab4f8]/15 text-[#8ab4f8]"
                                    : "bg-[#e8f0fe] text-[#1a73e8]"
                            }`}
                        >
                            <UserCheck className="h-6 w-6" />
                        </div>
                        <h1 className="text-xl font-semibold tracking-tight">{t.loginTitle}</h1>
                        <p className={`mt-1 text-sm ${mutedCls}`}>{t.loginSubtitle}</p>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className={`mb-2 block text-xs font-medium ${mutedCls}`}>
                                {t.selectRole}
                            </label>
                            <div className="space-y-2">
                                {roles.map((r) => {
                                    const Icon = r.icon;
                                    const active = selectedRole === r.id;
                                    return (
                                        <button
                                            key={r.id}
                                            type="button"
                                            onClick={() => setSelectedRole(r.id)}
                                            className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${
                                                active
                                                    ? isDark
                                                        ? "border-[#8ab4f8] bg-[#8ab4f8]/10"
                                                        : "border-[#1a73e8] bg-[#e8f0fe]/60"
                                                    : isDark
                                                      ? "border-[#3c4043] hover:bg-[#292a2d]"
                                                      : "border-[#dadce0] hover:bg-[#f8f9fa]"
                                            }`}
                                        >
                                            <Icon
                                                className={`h-5 w-5 shrink-0 ${
                                                    active
                                                        ? isDark
                                                            ? "text-[#8ab4f8]"
                                                            : "text-[#1a73e8]"
                                                        : mutedCls
                                                }`}
                                            />
                                            <div>
                                                <p className="text-sm font-medium">{r.label}</p>
                                                <p className={`text-xs ${mutedCls}`}>{r.desc}</p>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {selectedRole === "AGENT" && (
                            <div>
                                <label className={`mb-1.5 block text-xs font-medium ${mutedCls}`}>
                                    {t.selectProfile}
                                </label>
                                <select
                                    value={selectedAgentId}
                                    onChange={(e) => setSelectedAgentId(e.target.value)}
                                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm ${inputCls}`}
                                >
                                    {state.agents.map((a) => (
                                        <option key={a.id} value={a.id}>
                                            {a.name} ({a.cellCode})
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        {selectedRole === "SUB_ADMIN" && (
                            <div>
                                <label className={`mb-1.5 block text-xs font-medium ${mutedCls}`}>
                                    {t.selectBranch}
                                </label>
                                <select
                                    value={selectedCellCode}
                                    onChange={(e) => setSelectedCellCode(e.target.value)}
                                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm ${inputCls}`}
                                >
                                    {state.cells.map((c) => (
                                        <option key={c.id} value={c.code}>
                                            {c.code} — {c.name} ({c.subAdminName})
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        <button
                            type="submit"
                            className={`mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-medium transition ${
                                isDark
                                    ? "bg-[#8ab4f8] text-[#202124] hover:bg-[#aecbfa]"
                                    : "bg-[#1a73e8] text-white hover:bg-[#1765cc]"
                            }`}
                        >
                            {t.signInBtn}
                            <ArrowRight className="h-4 w-4" />
                        </button>
                    </div>
                </form>
            </div>
        </CashflowShell>
    );
}
