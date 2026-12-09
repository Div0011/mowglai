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
    address: string; // Immutable full formatted address
    streetAddress?: string;
    city?: string;
    stateName?: string;
    pincode?: string;
    facePhotoDataUrl?: string; // Customer live photo / face image
    idPhotoDataUrl?: string; // Aadhaar / Govt ID image
    cellCode: string;
    rmName: string;
    allocatedAgentId: string;
    clientStatus: ClientStatus;
    supersededById?: string;
    parentCustomerId?: string;
    createdAt: string;
}

export interface UserAccount {
    id: string;
    username: string;
    passwordHash: string;
    fullName: string;
    role: UserRole;
    cellCode: string;
    agentId?: string;
    active: boolean;
    createdAt: string;
    createdBy: string;
}

export interface OwnerNotification {
    id: string;
    kind: "COLLECTION_RECEIPT" | "NEW_CUSTOMER" | "NEW_LOAN" | "NEW_AGENT";
    title: string;
    detail: string;
    amountPaise?: number;
    customerId?: string;
    cellCode: string;
    actorName: string;
    createdAt: string;
    read: boolean;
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
    users: UserAccount[];
    customers: CashflowCustomer[];
    loans: CashflowLoan[];
    transactions: CashTransaction[];
    notifications: OwnerNotification[];
    seqCounter: number;
    pendingSyncCount: number;
    lastSyncedAt: string;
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

export function hashPassword(password: string): string {
    return simpleHash(`mowglai_cf_salt_v1::${password}`);
}

const DEFAULT_USERS: UserAccount[] = [
    {
        id: "usr-admin-1",
        username: "admin",
        passwordHash: hashPassword("admin123"),
        fullName: "Owner Admin",
        role: "ADMIN",
        cellCode: "NCR-01",
        active: true,
        createdAt: "2026-01-01T09:00:00.000Z",
        createdBy: "SYSTEM",
    },
    {
        id: "usr-sub-1",
        username: "subadmin",
        passwordHash: hashPassword("sub123"),
        fullName: "Aarav Mehta",
        role: "SUB_ADMIN",
        cellCode: "NCR-01",
        active: true,
        createdAt: "2026-01-01T09:05:00.000Z",
        createdBy: "admin",
    },
    {
        id: "usr-agent-1",
        username: "vikram",
        passwordHash: hashPassword("agent123"),
        fullName: "Vikram Singh",
        role: "AGENT",
        cellCode: "NCR-01",
        agentId: "agent-1",
        active: true,
        createdAt: "2026-01-02T09:00:00.000Z",
        createdBy: "admin",
    },
    {
        id: "usr-agent-2",
        username: "rohit",
        passwordHash: hashPassword("agent123"),
        fullName: "Rohit Verma",
        role: "AGENT",
        cellCode: "MUM-02",
        agentId: "agent-2",
        active: true,
        createdAt: "2026-01-02T09:10:00.000Z",
        createdBy: "admin",
    },
];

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
        users: DEFAULT_USERS,
        notifications: [
            {
                id: "ntf-init-1",
                kind: "COLLECTION_RECEIPT",
                title: "Receipt: 15 daily installments from Ramesh Kumar",
                detail: "Collected by Ravi Kumar • NCR-01",
                amountPaise: sampleLoan.installmentPaise * 15,
                customerId: "ML-2026-NCR-0001",
                cellCode: "NCR-01",
                actorName: "Ravi Kumar",
                createdAt: now,
                read: false,
            },
        ],
        seqCounter: 1,
        pendingSyncCount: 0,
        lastSyncedAt: now,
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
        const parsed = JSON.parse(raw) as Partial<CashflowState>;
        return {
            ...DEFAULT_STATE,
            ...parsed,
            users: parsed.users && parsed.users.length > 0 ? parsed.users : DEFAULT_USERS,
            notifications: parsed.notifications ?? [],
            pendingSyncCount: parsed.pendingSyncCount ?? 0,
            lastSyncedAt: parsed.lastSyncedAt ?? new Date().toISOString(),
        };
    } catch {
        return DEFAULT_STATE;
    }
}

function isBrowserOffline(): boolean {
    return typeof navigator !== "undefined" && navigator.onLine === false;
}

export function flushOfflineSync(state: CashflowState): CashflowState {
    if (state.pendingSyncCount === 0) return state;
    const next: CashflowState = {
        ...state,
        pendingSyncCount: 0,
        lastSyncedAt: new Date().toISOString(),
    };
    saveCashflowState(next);
    return next;
}

export function authenticateAccount(
    state: CashflowState,
    username: string,
    password: string
): { ok: true; account: UserAccount } | { ok: false; error: string } {
    const clean = username.trim().toLowerCase();
    const account = state.users.find((u) => u.username.toLowerCase() === clean);
    if (!account) {
        return { ok: false, error: "Invalid login ID or password." };
    }
    if (!account.active) {
        return { ok: false, error: "This account has been disabled by Admin / Sub-Admin." };
    }
    if (account.passwordHash !== hashPassword(password)) {
        return { ok: false, error: "Invalid login ID or password." };
    }
    return { ok: true, account };
}

export function createAgentOrSubAdminAccount(
    state: CashflowState,
    input: {
        fullName: string;
        username: string;
        password: string;
        role: "AGENT" | "SUB_ADMIN";
        cellCode: string;
        rmName: string;
        createdBy: string;
        assignCustomerIds?: string[];
    }
): { ok: true; state: CashflowState; account: UserAccount } | { ok: false; error: string } {
    const cleanUsername = input.username.trim().toLowerCase().replace(/\s+/g, "");
    if (cleanUsername.length < 3) {
        return { ok: false, error: "Login ID must be at least 3 characters." };
    }
    if (input.password.length < 4) {
        return { ok: false, error: "Password must be at least 4 characters." };
    }
    const cleanName = input.fullName.trim().toLowerCase();
    if (cleanName.length < 2) {
        return { ok: false, error: "Full name must be at least 2 characters." };
    }
    if (state.users.some((u) => u.username.toLowerCase() === cleanUsername)) {
        return { ok: false, error: `Login ID "${cleanUsername}" already exists.` };
    }
    if (
        state.users.some((u) => u.fullName.trim().toLowerCase() === cleanName) ||
        state.agents.some((a) => a.name.trim().toLowerCase() === cleanName)
    ) {
        return {
            ok: false,
            error: `A team member named "${input.fullName.trim()}" already exists. Use a unique name.`,
        };
    }

    const now = new Date().toISOString();
    const newAgentId = input.role === "AGENT" ? `agent-${Date.now()}` : undefined;
    const account: UserAccount = {
        id: `usr-${Date.now()}`,
        username: cleanUsername,
        passwordHash: hashPassword(input.password),
        fullName: input.fullName.trim(),
        role: input.role,
        cellCode: input.cellCode,
        agentId: newAgentId,
        active: true,
        createdAt: now,
        createdBy: input.createdBy,
    };

    const nextAgents =
        input.role === "AGENT" && newAgentId
            ? [
                  ...state.agents,
                  {
                      id: newAgentId,
                      name: input.fullName.trim(),
                      cellCode: input.cellCode,
                      rmName: input.rmName.trim() || input.createdBy,
                  },
              ]
            : state.agents;

    const assignSet = new Set(input.assignCustomerIds || []);
    const nextCustomers =
        newAgentId && assignSet.size > 0
            ? state.customers.map((c) =>
                  assignSet.has(c.customerId) ? { ...c, allocatedAgentId: newAgentId } : c
              )
            : state.customers;

    const notif: OwnerNotification = {
        id: `ntf-${Date.now()}`,
        kind: "NEW_AGENT",
        title: `New ${input.role === "AGENT" ? "Collection Agent" : "Sub-Admin"}: ${account.fullName}`,
        detail: `Login ID: ${account.username} • Branch: ${account.cellCode}${
            assignSet.size > 0 ? ` • ${assignSet.size} customers assigned` : ""
        }`,
        cellCode: account.cellCode,
        actorName: input.createdBy,
        createdAt: now,
        read: false,
    };

    const nextState: CashflowState = {
        ...state,
        users: [account, ...state.users],
        agents: nextAgents,
        customers: nextCustomers,
        notifications: [notif, ...state.notifications].slice(0, 80),
        pendingSyncCount: isBrowserOffline() ? state.pendingSyncCount + 1 : 0,
        lastSyncedAt: isBrowserOffline() ? state.lastSyncedAt : now,
    };
    saveCashflowState(nextState);
    return { ok: true, state: nextState, account };
}

export function toggleAccountActive(
    state: CashflowState,
    accountId: string,
    actorRole: UserRole = "ADMIN",
    actorCellCode?: string
): CashflowState {
    const next: CashflowState = {
        ...state,
        users: state.users.map((u) => {
            if (u.id !== accountId || u.role === "ADMIN") return u;
            if (actorRole === "SUB_ADMIN") {
                if (u.role !== "AGENT" || (actorCellCode && u.cellCode !== actorCellCode)) {
                    return u;
                }
            }
            if (actorRole === "AGENT") return u;
            return { ...u, active: !u.active };
        }),
    };
    saveCashflowState(next);
    return next;
}

export function markNotificationsRead(state: CashflowState): CashflowState {
    const next: CashflowState = {
        ...state,
        notifications: state.notifications.map((n) => ({ ...n, read: true })),
    };
    saveCashflowState(next);
    return next;
}

export function triggerDeviceNotification(title: string, body: string): void {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    if (Notification.permission !== "granted") return;
    try {
        if ("serviceWorker" in navigator) {
            navigator.serviceWorker.getRegistration().then((reg) => {
                if (reg) {
                    reg.showNotification(title, {
                        body,
                        icon: "/cashflow-icon.svg",
                        badge: "/cashflow-icon.svg",
                    }).catch(() => {
                        new Notification(title, { body, icon: "/cashflow-icon.svg" });
                    });
                } else {
                    new Notification(title, { body, icon: "/cashflow-icon.svg" });
                }
            });
        } else {
            new Notification(title, { body, icon: "/cashflow-icon.svg" });
        }
    } catch {
        // Ignore on unsupported mobile browsers
    }
}

export function exportCashflowBackupJson(state: CashflowState): void {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cashflow-local-db-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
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
        streetAddress?: string;
        city?: string;
        stateName?: string;
        pincode?: string;
        cellCode: string;
        rmName: string;
        allocatedAgentId: string;
        facePhotoDataUrl?: string;
        idPhotoDataUrl?: string;
        parentCustomerId?: string;
        initialLoan?: {
            principalInr: number;
            annualRatePct: number;
            tenureCount: number;
            frequency: RepaymentFrequency;
            model: InterestModel;
        };
    }
): { ok: true; state: CashflowState; customer: CashflowCustomer } | { ok: false; error: string } {
    const digits = input.aadhaarRaw.replace(/\D/g, "");
    if (!validateAadhaar(digits)) {
        return { ok: false, error: "Aadhaar must be exactly 12 digits." };
    }
    const hash = simpleHash(digits);
    const activeCustomers = state.customers.filter(
        (c) => c.clientStatus !== "SUPERSEDED" && c.customerId !== input.parentCustomerId
    );
    const dupAadhaar = activeCustomers.find((c) => c.aadhaarDigitsHash === hash);
    if (dupAadhaar) {
        return {
            ok: false,
            error: `Active Customer ID ${dupAadhaar.customerId} already exists for this Aadhaar.`,
        };
    }

    const normName = input.fullName.trim().toLowerCase();
    const dupName = activeCustomers.find((c) => c.fullName.trim().toLowerCase() === normName);
    if (dupName) {
        return {
            ok: false,
            error: `Customer "${input.fullName.trim()}" (${dupName.customerId}) already exists. Use a unique full name.`,
        };
    }

    const normEmail = input.email.trim().toLowerCase();
    const dupEmail = activeCustomers.find((c) => c.email.trim().toLowerCase() === normEmail);
    if (dupEmail) {
        return {
            ok: false,
            error: `Email "${input.email.trim()}" is already registered to ${dupEmail.customerId}.`,
        };
    }

    const nextSeq = state.seqCounter + 1;
    const cellShort = input.cellCode.split("-")[0] || "GEN";
    const customerId = `ML-${new Date().getFullYear()}-${cellShort}-${String(nextSeq).padStart(4, "0")}`;

    const now = new Date().toISOString();
    const formattedAddress =
        input.streetAddress || input.city || input.stateName || input.pincode
            ? [
                  input.streetAddress?.trim(),
                  input.city?.trim(),
                  input.stateName?.trim(),
                  input.pincode?.trim() ? `- ${input.pincode.trim()}` : "",
              ]
                  .filter(Boolean)
                  .join(", ")
                  .replace(", - ", " - ")
            : input.address.trim();

    const newCustomer: CashflowCustomer = {
        customerId,
        fullName: input.fullName.trim(),
        aadhaarMasked: maskAadhaar(digits),
        aadhaarDigitsHash: hash,
        email: input.email.trim(),
        address: formattedAddress,
        streetAddress: input.streetAddress?.trim(),
        city: input.city?.trim(),
        stateName: input.stateName?.trim(),
        pincode: input.pincode?.trim(),
        facePhotoDataUrl: input.facePhotoDataUrl,
        idPhotoDataUrl: input.idPhotoDataUrl,
        cellCode: input.cellCode,
        rmName: input.rmName.trim(),
        allocatedAgentId: input.allocatedAgentId,
        clientStatus: "ACTIVE",
        parentCustomerId: input.parentCustomerId,
        createdAt: now,
    };

    const updatedCustomers = input.parentCustomerId
        ? state.customers.map((c) =>
              c.customerId === input.parentCustomerId
                  ? { ...c, clientStatus: "SUPERSEDED" as ClientStatus, supersededById: customerId }
                  : c
          )
        : state.customers;

    const agentName =
        state.agents.find((a) => a.id === input.allocatedAgentId)?.name || "Field Agent";

    let nextLoans = state.loans;
    let nextTransactions = state.transactions;
    let loanSummary = "";

    if (input.initialLoan && input.initialLoan.principalInr > 0 && input.initialLoan.tenureCount > 0) {
        const calc = calculateLoanSchedule(input.initialLoan);
        const loanId = `loan-${Date.now()}`;
        const loan: CashflowLoan = {
            id: loanId,
            customerId,
            principalPaise: calc.principalPaise,
            annualRatePct: input.initialLoan.annualRatePct,
            interestModel: input.initialLoan.model,
            frequency: input.initialLoan.frequency,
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
            customerId,
            agentId: input.allocatedAgentId,
            agentName,
            cellCode: newCustomer.cellCode,
            txType: "DISBURSEMENT",
            amountPaise: calc.principalPaise,
            note: `Onboarded & Disbursed ₹${input.initialLoan.principalInr} @ ${input.initialLoan.annualRatePct}% (${input.initialLoan.frequency} × ${input.initialLoan.tenureCount})`,
            recordedAt: now,
        };
        nextLoans = [loan, ...state.loans];
        nextTransactions = [tx, ...state.transactions];
        loanSummary = ` • Loan ₹${input.initialLoan.principalInr} @ ${input.initialLoan.annualRatePct}% (${input.initialLoan.frequency})`;
    }

    const notif: OwnerNotification = {
        id: `ntf-${Date.now()}`,
        kind: "NEW_CUSTOMER",
        title: `New Customer Report: ${newCustomer.fullName}`,
        detail: `ID ${customerId} • Aadhaar ${newCustomer.aadhaarMasked} • ${newCustomer.city || newCustomer.cellCode}${loanSummary} • By ${agentName}`,
        customerId,
        cellCode: newCustomer.cellCode,
        actorName: agentName,
        createdAt: now,
        read: false,
    };

    const nextState: CashflowState = {
        ...state,
        customers: [newCustomer, ...updatedCustomers],
        loans: nextLoans,
        transactions: nextTransactions,
        notifications: [notif, ...state.notifications].slice(0, 80),
        seqCounter: nextSeq,
        pendingSyncCount: isBrowserOffline() ? state.pendingSyncCount + 1 : 0,
        lastSyncedAt: isBrowserOffline() ? state.lastSyncedAt : now,
    };
    saveCashflowState(nextState);
    triggerDeviceNotification(notif.title, notif.detail);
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

    const notif: OwnerNotification = {
        id: `ntf-${Date.now()}`,
        kind: "NEW_LOAN",
        title: `Loan Disbursed: ${customer?.fullName || input.customerId}`,
        detail: `₹${input.principalInr} (${input.frequency} × ${input.tenureCount}) by ${agent?.name || "Agent"}`,
        amountPaise: calc.principalPaise,
        customerId: input.customerId,
        cellCode: customer?.cellCode || "NCR-01",
        actorName: agent?.name || "Agent",
        createdAt: now,
        read: false,
    };

    const nextState: CashflowState = {
        ...state,
        loans: [loan, ...state.loans],
        transactions: [tx, ...state.transactions],
        notifications: [notif, ...state.notifications].slice(0, 80),
        pendingSyncCount: isBrowserOffline() ? state.pendingSyncCount + 1 : 0,
        lastSyncedAt: isBrowserOffline() ? state.lastSyncedAt : now,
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
    if (!loan || loan.status === "CLOSED" || amountPaise <= 0) return state;

    const customer = state.customers.find((c) => c.customerId === loan.customerId);
    const agent = state.agents.find((a) => a.id === input.agentId);
    const newCollected = loan.collectedPaise + amountPaise;
    const isSettled = newCollected >= loan.totalPayablePaise;

    const now = new Date().toISOString();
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
        recordedAt: now,
    };

    const notif: OwnerNotification = {
        id: `ntf-${Date.now()}`,
        kind: "COLLECTION_RECEIPT",
        title: `Receipt: ₹${(amountPaise / 100).toFixed(2)} from ${customer?.fullName || loan.customerId}`,
        detail: `Collected by ${agent?.name || "Agent"} • ${tx.note}`,
        amountPaise,
        customerId: loan.customerId,
        cellCode: customer?.cellCode || "NCR-01",
        actorName: agent?.name || "Agent",
        createdAt: now,
        read: false,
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
        notifications: [notif, ...state.notifications].slice(0, 80),
        pendingSyncCount: isBrowserOffline() ? state.pendingSyncCount + 1 : 0,
        lastSyncedAt: isBrowserOffline() ? state.lastSyncedAt : now,
    };
    saveCashflowState(nextState);
    triggerDeviceNotification(notif.title, notif.detail);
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
    a.download = `cashflow-report-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}
