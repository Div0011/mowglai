export type IntakeTabKey = "personal" | "asset" | "official";

export interface MortgageRecordFields {
    // Personal Information
    fullName: string;
    ssnSuffix: string;
    dob: string;
    applicantEmail: string;
    // Asset Information
    propertyAddress: string;
    valuationAmount: string;
    loanType: string;
    parcelNumber: string;
    // Official Information
    underwriterCode: string;
    filingDate: string;
    jurisdiction: string;
    verificationStatus: string;
}

export type MortgageFieldKey = keyof MortgageRecordFields;

export interface FieldDefinition {
    key: MortgageFieldKey;
    tab: IntakeTabKey;
    label: string;
    placeholder: string;
    ruleHint: string;
}

export interface MortgageRecord {
    recordId: string;
    documentCode: string;
    scannedAt: string;
    lenderName: string;
    fields: MortgageRecordFields;
}

export interface AuditLogEntry {
    id: string;
    timestamp: string;
    operatorId: string;
    recordId: string;
    tabName: string;
    columnName: string;
    expectedValue: string;
    enteredValue: string;
    discrepancyIndex: number;
    kind: "TYPO" | "SECURITY" | "VERIFIED";
    detail: string;
}

export interface MasterSummaryRow {
    id: string;
    recordId: string;
    applicantName: string;
    status: "100% Verified";
    timestamp: string;
    typosCaught: number;
}
