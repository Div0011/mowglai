import { InterestModel, RepaymentFrequency, calculateLoanSchedule } from "./math";

export type UserRole = "ADMIN" | "SUB_ADMIN" | "AGENT";
export type ClientStatus = "ACTIVE" | "OVERDUE" | "SETTLED" | "SUPERSEDED";
export type TxType = "DISBURSEMENT" | "COLLECTION";

export interface MasterCell {
    id: string;
    code: string;
    name: string;
    subAdminName: string;
}

export interface AgentProfile {
    id: string;
    name: string;
    cellCode: string;
    rmName: string;
}

export interface CashflowCustomer {
    customerId: string; // Immutable: ML-YYYY-CELL-SEQ
    fullName: string; // Immutable
    aadhaarMasked: string; // Immutable: XXXX-XXXX-1234
    aadhaarDigitsHash: string; // Immutable duplicate guard
    email: string; // Immutable
    address: string; // Immutable
    cellCode: string;
    rmName: string;
    allocatedAgentId: string;
    clientStatus: ClientStatus;
    supersededById?: string;
    parentCustomerId?: string;
    createdAt: string;
}

export interface CashflowLoan {
    id: string;
    customerId: string;
    principalPaise: number;
    annualRatePct: number;
    interestModel: InterestModel;
    frequency: RepaymentFrequency;
    totalInstallments: number;
    totalInterestPaise: number;
    totalPayablePaise: number;
    installmentPaise: number;
    collectedPaise: number;
    status: "ACTIVE" | "CLOSED" | "OVERDUE";
    createdAt: string;
}

export interface CashTransaction {
    id: string;
    loanId: string;
    customerId: string;
    agentId: string;
    agentName: string;
    cellCode: string;
    txType: TxType;
    amountPaise: number;
    note: string;
    recordedAt: string;
}

export interface CashflowState {
    cells: MasterCell[];
    agents: AgentProfile[];
    customers: CashflowCustomer[];
    loans: CashflowLoan[];
    transactions: CashTransaction[];
    seqCounter: number;
}

const STORAGE_KEY = "mowglai_micro_lending_cashflow_v1";
const CHANNEL_NAME = "mowglai_cashflow_realtime_sync";

function simpleHash(val: string): string {
    let h = 2166136261;
    for (let i = 0; i < val.length; i++) {
        h ^= val.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16);
}

export function maskAadhaar(raw: string): string {
    const digits = raw.replace(/\D/g, "");
    if (digits.length !== 12) return raw;
    return `XXXX-XXXX-${digits.slice(8)}`;
}

export function validateAadhaar(raw: string): boolean {
    return /^\d{12}$/.test(raw.replace(/\D/g, ""));
}

const DEFAULT_STATE: CashflowState = (() => {
    const sampleLoan = calculateLoanSchedule({
        principalInr: 5000,
        annualRatePct: 24,
        tenureCount: 365,
        frequency: "DAILY",
        model: "FLAT",
    });
    const now = new Date().toISOString();
    return {
        cells: [
            { id: "cell-1", code: "NCR-01", name: "Delhi NCR & Noida Cell", subAdminName: "Ajay Ahlawat" },
            { id: "cell-2", code: "KAN-02", name: "Kanpur Central Cell", subAdminName: "Amit Sharma" },
        ],
        agents: [
            { id: "agent-1", name: "Ravi Kumar", cellCode: "NCR-01", rmName: "Ajay Ahlawat" },
            { id: "agent-2", name: "Suresh Verma", cellCode: "NCR-01", rmName: "Ajay Ahlawat" },
            { id: "agent-3", name: "Vikram Patel", cellCode: "KAN-02", rmName: "Amit Sharma" },
        ],
        customers: [
            {
                customerId: "ML-2026-NCR-0001",
                fullName: "Ramesh Kumar",
                aadhaarMasked: "XXXX-XXXX-4821",
                aadhaarDigitsHash: simpleHash("987654324821"),
                email: "ramesh.k@example.com",
                address: "Sector 62, Noida, UP",
                cellCode: "NCR-01",
                rmName: "Ajay Ahlawat",
                allocatedAgentId: "agent-1",
                clientStatus: "ACTIVE",
                createdAt: now,
            },
        ],
        loans: [
            {
                id: "loan-1",
                customerId: "ML-2026-NCR-0001",
                principalPaise: sampleLoan.principalPaise,
                annualRatePct: 24,
                interestModel: "FLAT",
                frequency: "DAILY",
                totalInstallments: sampleLoan.totalInstallments,
                totalInterestPaise: sampleLoan.totalInterestPaise,
                totalPayablePaise: sampleLoan.totalPayablePaise,
                installmentPaise: sampleLoan.installmentPaise,
                collectedPaise: sampleLoan.installmentPaise * 15,
                status: "ACTIVE",
                createdAt: now,
            },
        ],
        transactions: [
            {
                id: "tx-1",
                loanId: "loan-1",
                customerId: "ML-2026-NCR-0001",
                agentId: "agent-1",
                agentName: "Ravi Kumar",
                cellCode: "NCR-01",
                txType: "DISBURSEMENT",
                amountPaise: sampleLoan.principalPaise,
                note: "Initial ₹5,000 cash disbursement (365 daily EMI)",
                recordedAt: now,
            },
            {
                id: "tx-2",
                loanId: "loan-1",
                customerId: "ML-2026-NCR-0001",
                agentId: "agent-1",
                agentName: "Ravi Kumar",
                cellCode: "NCR-01",
                txType: "COLLECTION",
                amountPaise: sampleLoan.installmentPaise * 15,
                note: "15 daily installments collected",
                recordedAt: now,
            },
        ],
        seqCounter: 1,
    };
})();

export function loadCashflowState(): CashflowState {
    if (typeof window === "undefined") return DEFAULT_STATE;
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_STATE));
            return DEFAULT_STATE;
        }
        return JSON.parse(raw) as CashflowState;
    } catch {
        return DEFAULT_STATE;
    }
}

export function saveCashflowState(state: CashflowState): void {
    if (typeof window === "undefined") return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    try {
        const ch = new BroadcastChannel(CHANNEL_NAME);
        ch.postMessage({ type: "STATE_UPDATED", at: Date.now() });
        ch.close();
    } catch {
        // BroadcastChannel unsupported fallback handled by storage event
    }
}

export function subscribeCashflowSync(onUpdate: (state: CashflowState) => void): () => void {
    if (typeof window === "undefined") return () => {};
    let ch: BroadcastChannel | null = null;
    try {
        ch = new BroadcastChannel(CHANNEL_NAME);
        ch.onmessage = () => onUpdate(loadCashflowState());
    } catch {
        // Ignore
    }
    const onStorage = (e: StorageEvent) => {
        if (e.key === STORAGE_KEY) onUpdate(loadCashflowState());
    };
    window.addEventListener("storage", onStorage);
    return () => {
        if (ch) ch.close();
        window.removeEventListener("storage", onStorage);
    };
}

export function createImmutableCustomer(
    state: CashflowState,
    input: {
        fullName: string;
        aadhaarRaw: string;
        email: string;
        address: string;
        cellCode: string;
        rmName: string;
        allocatedAgentId: string;
        parentCustomerId?: string;
    }
): { ok: true; state: CashflowState; customer: CashflowCustomer } | { ok: false; error: string } {
    const digits = input.aadhaarRaw.replace(/\D/g, "");
    if (!validateAadhaar(digits)) {
        return { ok: false, error: "Aadhaar must be exactly 12 digits." };
    }
    const hash = simpleHash(digits);
    const duplicate = state.customers.find(
        (c) => c.aadhaarDigitsHash === hash && c.clientStatus !== "SUPERSEDED"
    );
    if (duplicate && !input.parentCustomerId) {
        return {
            ok: false,
            error: `Active Customer ID ${duplicate.customerId} already exists for this Aadhaar. Void/Supersede it first if correcting a mistake.`,
        };
    }

    const nextSeq = state.seqCounter + 1;
    const cellShort = input.cellCode.split("-")[0] || "GEN";
    const customerId = `ML-${new Date().getFullYear()}-${cellShort}-${String(nextSeq).padStart(4, "0")}`;

    const newCustomer: CashflowCustomer = {
        customerId,
        fullName: input.fullName.trim(),
        aadhaarMasked: maskAadhaar(digits),
        aadhaarDigitsHash: hash,
        email: input.email.trim(),
        address: input.address.trim(),
        cellCode: input.cellCode,
        rmName: input.rmName.trim(),
        allocatedAgentId: input.allocatedAgentId,
        clientStatus: "ACTIVE",
        parentCustomerId: input.parentCustomerId,
        createdAt: new Date().toISOString(),
    };

    const updatedCustomers = input.parentCustomerId
        ? state.customers.map((c) =>
              c.customerId === input.parentCustomerId
                  ? { ...c, clientStatus: "SUPERSEDED" as ClientStatus, supersededById: customerId }
                  : c
          )
        : state.customers;

    const nextState: CashflowState = {
        ...state,
        customers: [newCustomer, ...updatedCustomers],
        seqCounter: nextSeq,
    };
    saveCashflowState(nextState);
    return { ok: true, state: nextState, customer: newCustomer };
}

export function createLoanAndDisburse(
    state: CashflowState,
    input: {
        customerId: string;
        principalInr: number;
        annualRatePct: number;
        tenureCount: number;
        frequency: RepaymentFrequency;
        model: InterestModel;
        agentId: string;
    }
): CashflowState {
    const calc = calculateLoanSchedule(input);
    const customer = state.customers.find((c) => c.customerId === input.customerId);
    const agent = state.agents.find((a) => a.id === input.agentId);
    const now = new Date().toISOString();
    const loanId = `loan-${Date.now()}`;

    const loan: CashflowLoan = {
        id: loanId,
        customerId: input.customerId,
        principalPaise: calc.principalPaise,
        annualRatePct: input.annualRatePct,
        interestModel: input.model,
        frequency: input.frequency,
        totalInstallments: calc.totalInstallments,
        totalInterestPaise: calc.totalInterestPaise,
        totalPayablePaise: calc.totalPayablePaise,
        installmentPaise: calc.installmentPaise,
        collectedPaise: 0,
        status: "ACTIVE",
        createdAt: now,
    };

    const tx: CashTransaction = {
        id: `tx-${Date.now()}`,
        loanId,
        customerId: input.customerId,
        agentId: input.agentId,
        agentName: agent?.name || "Agent",
        cellCode: customer?.cellCode || "NCR-01",
        txType: "DISBURSEMENT",
        amountPaise: calc.principalPaise,
        note: `Disbursed ₹${input.principalInr} (${input.frequency} x ${input.tenureCount})`,
        recordedAt: now,
    };

    const nextState: CashflowState = {
        ...state,
        loans: [loan, ...state.loans],
        transactions: [tx, ...state.transactions],
    };
    saveCashflowState(nextState);
    return nextState;
}

export function recordCashCollection(
    state: CashflowState,
    input: {
        loanId: string;
        amountInr: number;
        agentId: string;
        note?: string;
    }
): CashflowState {
    const amountPaise = Math.max(0, Math.round(input.amountInr * 100));
    const loan = state.loans.find((l) => l.id === input.loanId);
    if (!loan || amountPaise <= 0) return state;

    const customer = state.customers.find((c) => c.customerId === loan.customerId);
    const agent = state.agents.find((a) => a.id === input.agentId);
    const newCollected = loan.collectedPaise + amountPaise;
    const isSettled = newCollected >= loan.totalPayablePaise;

    const tx: CashTransaction = {
        id: `tx-${Date.now()}`,
        loanId: loan.id,
        customerId: loan.customerId,
        agentId: input.agentId,
        agentName: agent?.name || "Agent",
        cellCode: customer?.cellCode || "NCR-01",
        txType: "COLLECTION",
        amountPaise,
        note: input.note?.trim() || "Manual cash collection",
        recordedAt: new Date().toISOString(),
    };

    const nextState: CashflowState = {
        ...state,
        loans: state.loans.map((l) =>
            l.id === loan.id
                ? { ...l, collectedPaise: newCollected, status: isSettled ? "CLOSED" : l.status }
                : l
        ),
        customers: state.customers.map((c) =>
            c.customerId === loan.customerId && isSettled
                ? { ...c, clientStatus: "SETTLED" }
                : c
        ),
        transactions: [tx, ...state.transactions],
    };
    saveCashflowState(nextState);
    return nextState;
}

export function exportCashflowExcelCsv(state: CashflowState): void {
    const headers = [
        "Tx ID",
        "Date",
        "Customer ID",
        "Customer Name",
        "Cell",
        "RM",
        "Agent",
        "Type",
        "Amount (INR)",
        "Note",
    ];
    const esc = (v: string | number) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = state.transactions.map((t) => {
        const cust = state.customers.find((c) => c.customerId === t.customerId);
        return [
            t.id,
            t.recordedAt,
            t.customerId,
            cust?.fullName || "",
            t.cellCode,
            cust?.rmName || "",
            t.agentName,
            t.txType,
            (t.amountPaise / 100).toFixed(2),
            t.note,
        ]
            .map(esc)
            .join(",");
    });
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mowglai-cashflow-report-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}
