export type RepaymentFrequency = "DAILY" | "WEEKLY" | "MONTHLY";
export type InterestModel = "FLAT" | "REDUCING";

export interface LoanCalculationInput {
    principalInr: number;
    annualRatePct: number;
    tenureCount: number;
    frequency: RepaymentFrequency;
    model: InterestModel;
}

export interface LoanCalculationResult {
    principalPaise: number;
    totalInterestPaise: number;
    totalPayablePaise: number;
    installmentPaise: number;
    finalInstallmentPaise: number;
    totalInstallments: number;
    effectiveDays: number;
}

const PERIODS_PER_YEAR: Record<RepaymentFrequency, number> = {
    DAILY: 365,
    WEEKLY: 52,
    MONTHLY: 12,
};

const DAYS_PER_PERIOD: Record<RepaymentFrequency, number> = {
    DAILY: 1,
    WEEKLY: 7,
    MONTHLY: 30,
};

export function calculateLoanSchedule(input: LoanCalculationInput): LoanCalculationResult {
    const principalPaise = Math.max(0, Math.round(input.principalInr * 100));
    const n = Math.max(1, Math.floor(input.tenureCount));
    const rate = Math.max(0, input.annualRatePct);
    const periodsPerYear = PERIODS_PER_YEAR[input.frequency];
    const effectiveDays = n * DAYS_PER_PERIOD[input.frequency];

    if (principalPaise === 0) {
        return {
            principalPaise: 0,
            totalInterestPaise: 0,
            totalPayablePaise: 0,
            installmentPaise: 0,
            finalInstallmentPaise: 0,
            totalInstallments: n,
            effectiveDays,
        };
    }

    let totalInterestPaise: number;

    if (input.model === "FLAT") {
        // Exact flat interest pro-rated over periodsPerYear
        totalInterestPaise = Math.round((principalPaise * (rate / 100) * n) / periodsPerYear);
    } else {
        // Reducing balance periodic EMI
        const r = rate / 100 / periodsPerYear;
        if (r === 0) {
            totalInterestPaise = 0;
        } else {
            const factor = Math.pow(1 + r, n);
            const exactEmi = (principalPaise * r * factor) / (factor - 1);
            const totalPayable = Math.round(exactEmi * n);
            totalInterestPaise = Math.max(0, totalPayable - principalPaise);
        }
    }

    const totalPayablePaise = principalPaise + totalInterestPaise;
    const installmentPaise = Math.floor(totalPayablePaise / n);
    const finalInstallmentPaise = totalPayablePaise - installmentPaise * (n - 1);

    return {
        principalPaise,
        totalInterestPaise,
        totalPayablePaise,
        installmentPaise,
        finalInstallmentPaise,
        totalInstallments: n,
        effectiveDays,
    };
}

export function formatInrFromPaise(paise: number): string {
    return `₹${(paise / 100).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
}

export interface LoanBalanceInput {
    id: string;
    totalPayablePaise: number;
    installmentPaise: number;
    totalInstallments: number;
    collectedPaise: number;
    frequency: RepaymentFrequency;
    createdAt: string;
}

export interface PaymentLogItem {
    id: string;
    txType: "DISBURSEMENT" | "COLLECTION";
    amountPaise: number;
    recordedAt: string;
    agentName: string;
    note: string;
    variancePaise: number; // >0 = Extra/Advance, <0 = Partial/Short, 0 = Exact
    remainingDebtAfterPaise: number;
    runningAdvanceAfterPaise: number;
    runningDueAfterPaise: number;
}

export interface LoanBalanceStatus {
    remainingDebtPaise: number;
    expectedTillNowPaise: number;
    advancePaise: number; // Extra paid carried forward as advance credit
    carryForwardDuePaise: number; // Unpaid partial shortfall added to next period
    nextInstallmentDuePaise: number; // Regular EMI - Advance + Carry-Forward Due
    installmentsCovered: number;
    elapsedPeriods: number;
    ledger: PaymentLogItem[];
}

export function computeLoanBalanceStatus(
    loan: LoanBalanceInput,
    transactions: Array<{
        id: string;
        loanId: string;
        txType: "DISBURSEMENT" | "COLLECTION";
        amountPaise: number;
        recordedAt: string;
        agentName: string;
        note: string;
    }>
): LoanBalanceStatus {
    const remainingDebtPaise = Math.max(0, loan.totalPayablePaise - loan.collectedPaise);

    // Chronological transactions for this loan
    const loanTxs = transactions
        .filter((tx) => tx.loanId === loan.id)
        .sort((a, b) => new Date(a.recordedAt).getTime() - new Date(b.recordedAt).getTime());

    const collectionTxs = loanTxs.filter((tx) => tx.txType === "COLLECTION");

    // Calculate scheduled periods elapsed since loan start (at least as many periods as collections made, min 1 if active)
    const createdMs = new Date(loan.createdAt).getTime();
    const nowMs = Date.now();
    const daysElapsed = Math.max(0, (nowMs - createdMs) / (1000 * 60 * 60 * 24));
    const timeBasedPeriods =
        loan.frequency === "DAILY"
            ? Math.floor(daysElapsed) + 1
            : loan.frequency === "WEEKLY"
              ? Math.floor(daysElapsed / 7) + 1
              : Math.floor(daysElapsed / 30) + 1;

    const elapsedPeriods = Math.min(
        loan.totalInstallments,
        Math.max(1, timeBasedPeriods, collectionTxs.length)
    );

    // Running advance / carry-forward due across each payment entry
    let runningPaid = 0;
    let collectionIndex = 0;
    const ledger: PaymentLogItem[] = loanTxs.map((tx) => {
        if (tx.txType === "DISBURSEMENT") {
            return {
                ...tx,
                variancePaise: 0,
                remainingDebtAfterPaise: loan.totalPayablePaise,
                runningAdvanceAfterPaise: 0,
                runningDueAfterPaise: 0,
            };
        }

        collectionIndex += 1;
        runningPaid += tx.amountPaise;
        const expectedAtThisStep = Math.min(
            loan.totalPayablePaise,
            collectionIndex * loan.installmentPaise
        );
        const variancePaise = tx.amountPaise - loan.installmentPaise;
        const cumulativeDelta = runningPaid - expectedAtThisStep;
        return {
            ...tx,
            variancePaise,
            remainingDebtAfterPaise: Math.max(0, loan.totalPayablePaise - runningPaid),
            runningAdvanceAfterPaise: cumulativeDelta > 0 ? cumulativeDelta : 0,
            runningDueAfterPaise: cumulativeDelta < 0 ? Math.abs(cumulativeDelta) : 0,
        };
    });

    // Compare actual collected against expected scheduled installments till now
    const expectedTillNowPaise = Math.min(
        loan.totalPayablePaise,
        Math.max(collectionTxs.length, elapsedPeriods) * loan.installmentPaise
    );

    // If no collections have been made yet on day 1, treat carry-forward due as 0 (just regular EMI due)
    let advancePaise = 0;
    let carryForwardDuePaise = 0;
    if (collectionTxs.length > 0 || elapsedPeriods > 1) {
        const delta = loan.collectedPaise - expectedTillNowPaise;
        if (delta > 0) {
            advancePaise = delta;
        } else if (delta < 0) {
            carryForwardDuePaise = Math.abs(delta);
        }
    }

    let nextInstallmentDuePaise = 0;
    if (remainingDebtPaise > 0) {
        if (advancePaise > 0) {
            nextInstallmentDuePaise = Math.max(
                0,
                Math.min(remainingDebtPaise, loan.installmentPaise - advancePaise)
            );
        } else if (carryForwardDuePaise > 0) {
            nextInstallmentDuePaise = Math.min(
                remainingDebtPaise,
                loan.installmentPaise + carryForwardDuePaise
            );
        } else {
            nextInstallmentDuePaise = Math.min(remainingDebtPaise, loan.installmentPaise);
        }
    }

    const installmentsCovered =
        loan.installmentPaise > 0 ? Math.floor(loan.collectedPaise / loan.installmentPaise) : 0;

    return {
        remainingDebtPaise,
        expectedTillNowPaise,
        advancePaise,
        carryForwardDuePaise,
        nextInstallmentDuePaise,
        installmentsCovered,
        elapsedPeriods,
        ledger: ledger.reverse(), // newest first for UI
    };
}

export function previewPaymentImpact(
    loan: LoanBalanceInput,
    currentStatus: LoanBalanceStatus,
    enteringAmountInr: number
): {
    kind: "EXACT" | "ADVANCE" | "PARTIAL" | "SETTLED";
    diffPaise: number;
    nextDueAfterPaise: number;
    remainingDebtAfterPaise: number;
} {
    const payPaise = Math.max(0, Math.round(enteringAmountInr * 100));
    const remainingDebtAfterPaise = Math.max(0, currentStatus.remainingDebtPaise - payPaise);

    if (remainingDebtAfterPaise === 0) {
        return {
            kind: "SETTLED",
            diffPaise: 0,
            nextDueAfterPaise: 0,
            remainingDebtAfterPaise: 0,
        };
    }

    const targetDue =
        currentStatus.nextInstallmentDuePaise > 0
            ? currentStatus.nextInstallmentDuePaise
            : loan.installmentPaise;
    const diffPaise = payPaise - targetDue;

    if (diffPaise > 0) {
        const newAdvance = diffPaise;
        return {
            kind: "ADVANCE",
            diffPaise: newAdvance,
            nextDueAfterPaise: Math.max(
                0,
                Math.min(remainingDebtAfterPaise, loan.installmentPaise - newAdvance)
            ),
            remainingDebtAfterPaise,
        };
    }

    if (diffPaise < 0) {
        const shortfall = Math.abs(diffPaise);
        return {
            kind: "PARTIAL",
            diffPaise: shortfall,
            nextDueAfterPaise: Math.min(
                remainingDebtAfterPaise,
                loan.installmentPaise + shortfall
            ),
            remainingDebtAfterPaise,
        };
    }

    return {
        kind: "EXACT",
        diffPaise: 0,
        nextDueAfterPaise: Math.min(remainingDebtAfterPaise, loan.installmentPaise),
        remainingDebtAfterPaise,
    };
}
