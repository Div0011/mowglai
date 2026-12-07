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
