import { UserRole } from "./store";

export type CashflowLang = "en" | "hi";
export type CashflowTheme = "light" | "dark";

export interface CashflowSession {
    role: UserRole;
    userName: string;
    agentId: string;
    cellCode: string;
    lang: CashflowLang;
    theme: CashflowTheme;
    loggedIn: boolean;
}

const SESSION_KEY = "mowglai_cashflow_session_v1";

export const DEFAULT_SESSION: CashflowSession = {
    role: "AGENT",
    userName: "Vikram Singh",
    agentId: "agent-1",
    cellCode: "NCR-01",
    lang: "en",
    theme: "light",
    loggedIn: false,
};

export function loadCashflowSession(): CashflowSession {
    if (typeof window === "undefined") return DEFAULT_SESSION;
    try {
        const raw = window.localStorage.getItem(SESSION_KEY);
        if (!raw) return DEFAULT_SESSION;
        return { ...DEFAULT_SESSION, ...(JSON.parse(raw) as Partial<CashflowSession>) };
    } catch {
        return DEFAULT_SESSION;
    }
}

export function saveCashflowSession(session: CashflowSession): void {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export const COPY = {
    en: {
        appTitle: "CashFlow",
        appSubtitle: "Simple Micro-Lending Register",
        backToHub: "Automation Hub",
        signOut: "Switch User",
        navDaily: "Daily",
        navCustomers: "Customers",
        navLoans: "Loans & EMI",
        navReports: "Reports",
        // Login
        loginTitle: "Sign in to CashFlow",
        loginSubtitle: "Choose your role to open today's register",
        selectRole: "Select Role",
        roleAdmin: "Admin",
        roleAdminDesc: "Full reports, cells & daily overview",
        roleSubAdmin: "Sub-Admin",
        roleSubAdminDesc: "Branch oversight & agent management",
        roleAgent: "Field Agent",
        roleAgentDesc: "Daily cash collection & entries",
        selectProfile: "Select Profile / Name",
        selectBranch: "Select Branch / Cell",
        signInBtn: "Continue to Daily Register",
        // Daily Page
        dailyTitle: "Daily Register & Collections",
        dailySubtitle: "Today's cash collections, disbursements, and quick entry",
        todayCollected: "Collected Today",
        todayDisbursed: "Disbursed Today",
        totalOutstanding: "Total Due",
        recoveryRate: "Recovery Rate",
        quickCollectTitle: "Record Cash Collection",
        selectLoan: "Customer / Loan",
        amountInr: "Amount (INR)",
        noteOptional: "Note (optional)",
        collectBtn: "Save Collection",
        todayEntriesTitle: "Today's Entries",
        allRecentEntries: "Recent Register",
        exportCsv: "Download CSV",
        quickActionsTitle: "More Tools",
        openCustomers: "Customers & KYC",
        openCustomersDesc: "Add new customer or reissue ID",
        openLoans: "Loans & EMI Calculator",
        openLoansDesc: "Calculate EMI & disburse cash",
        openReports: "Reports & Analytics",
        openReportsDesc: "Charts, monthly report & cells",
        noEntriesToday: "No entries recorded today yet. Use the form to record a collection.",
        activeLoans: "Active Loans",
        // Customers Page
        customersTitle: "Customers & Immutable KYC",
        customersSubtitle: "Aadhaar, email & address are locked once created. If wrong, void and make a new ID.",
        addCustomer: "Add New Customer",
        fullName: "Full Name",
        aadhaar: "12-Digit Aadhaar",
        email: "Email Address",
        address: "Physical Address",
        rmName: "Relationship Manager",
        branchCell: "Branch / Cell",
        assignedAgent: "Assigned Agent",
        createIdBtn: "Create Immutable ID",
        reissueIdBtn: "Void Old & Issue New ID",
        customerList: "Customer Directory",
        voidReissue: "Void & New ID",
        superseded: "Voided",
        // Loans Page
        loansTitle: "Loans & EMI Calculator",
        loansSubtitle: "Calculate daily, weekly, or monthly EMI and disburse cash",
        presetBtn: "Use ₹5,000 / 365 Daily Preset",
        principal: "Principal (INR)",
        interestRate: "Annual Interest (%)",
        frequency: "Repayment Frequency",
        freqDaily: "Daily",
        freqWeekly: "Weekly",
        freqMonthly: "Monthly",
        installmentsCount: "Number of Installments",
        interestModel: "Interest Type",
        flat: "Flat",
        reducing: "Reducing",
        emiPerPeriod: "Installment Due",
        totalInterest: "Total Interest",
        totalPayable: "Total Payable",
        finalInstallment: "Final Installment",
        selectCustomer: "Select Customer",
        disburseBtn: "Disburse Cash",
        // Reports Page
        reportsTitle: "Reports, Cells & Oversight",
        reportsSubtitle: "Disbursed vs. collected charts, monthly RM summary, and cell management",
        chartTitle: "Disbursed vs. Collected by Branch",
        disbursed: "Disbursed",
        collected: "Collected",
        monthlyReport: "Monthly RM Report",
        addCellTitle: "Add New Branch / Cell",
        cellCode: "Code (e.g. BLR-03)",
        cellName: "Branch Name",
        subAdminName: "Sub-Admin Name",
        addCellBtn: "Add Branch",
        agentSummary: "Field Agent Summary",
        // Table headers
        time: "Time",
        customer: "Customer",
        type: "Type",
        amount: "Amount",
        agent: "Agent",
        status: "Status",
        action: "Action",
        backToDaily: "Back to Daily",
    },
    hi: {
        appTitle: "कैशफ़्लो",
        appSubtitle: "सरल माइक्रो-लेंडिंग रजिस्टर",
        backToHub: "ऑटोमेशन हब",
        signOut: "यूज़र बदलें",
        navDaily: "दैनिक",
        navCustomers: "ग्राहक",
        navLoans: "लोन और EMI",
        navReports: "रिपोर्ट",
        // Login
        loginTitle: "कैशफ़्लो में लॉगिन करें",
        loginSubtitle: "आज का रजिस्टर खोलने के लिए अपनी भूमिका चुनें",
        selectRole: "भूमिका चुनें",
        roleAdmin: "एडमिन",
        roleAdminDesc: "पूरी रिपोर्ट, ब्रांच और दैनिक निगरानी",
        roleSubAdmin: "सब-एडमिन",
        roleSubAdminDesc: "ब्रांच निगरानी और एजेंट प्रबंधन",
        roleAgent: "फील्ड एजेंट",
        roleAgentDesc: "दैनिक नकद वसूली और एंट्री",
        selectProfile: "अपना नाम चुनें",
        selectBranch: "ब्रांच / सेल चुनें",
        signInBtn: "दैनिक रजिस्टर खोलें",
        // Daily Page
        dailyTitle: "दैनिक रजिस्टर और वसूली",
        dailySubtitle: "आज की नकद वसूली, वितरण और त्वरित एंट्री",
        todayCollected: "आज की वसूली",
        todayDisbursed: "आज का वितरण",
        totalOutstanding: "कुल बकाया",
        recoveryRate: "वसूली प्रतिशत",
        quickCollectTitle: "नकद वसूली दर्ज करें",
        selectLoan: "ग्राहक / लोन चुनें",
        amountInr: "राशि (₹)",
        noteOptional: "टिप्पणी (वैकल्पिक)",
        collectBtn: "वसूली सेव करें",
        todayEntriesTitle: "आज की एंट्री",
        allRecentEntries: "हालिया रजिस्टर",
        exportCsv: "CSV डाउनलोड",
        quickActionsTitle: "अन्य विकल्प",
        openCustomers: "ग्राहक और KYC",
        openCustomersDesc: "नया ग्राहक जोड़ें या नई ID बनाएं",
        openLoans: "लोन और EMI कैलकुलेटर",
        openLoansDesc: "EMI गणना करें और नकद दें",
        openReports: "रिपोर्ट और एनालिटिक्स",
        openReportsDesc: "चार्ट, मासिक रिपोर्ट और ब्रांच",
        noEntriesToday: "आज अभी तक कोई एंट्री नहीं हुई है। वसूली दर्ज करने के लिए फॉर्म भरें।",
        activeLoans: "सक्रिय लोन",
        // Customers Page
        customersTitle: "ग्राहक और स्थायी KYC",
        customersSubtitle: "आधार, ईमेल और पता बनने के बाद बदले नहीं जा सकते। गलती होने पर नई ID बनाएं।",
        addCustomer: "नया ग्राहक जोड़ें",
        fullName: "पूरा नाम",
        aadhaar: "12 अंकों का आधार नंबर",
        email: "ईमेल पता",
        address: "पूरा पता",
        rmName: "रिलेशनशिप मैनेजर (RM)",
        branchCell: "ब्रांच / सेल",
        assignedAgent: "नियुक्त एजेंट",
        createIdBtn: "स्थायी ग्राहक ID बनाएं",
        reissueIdBtn: "पुरानी ID रद्द कर नई ID बनाएं",
        customerList: "ग्राहक सूची",
        voidReissue: "रद्द कर नई ID",
        superseded: "रद्द",
        // Loans Page
        loansTitle: "लोन और EMI कैलकुलेटर",
        loansSubtitle: "दैनिक, साप्ताहिक या मासिक EMI की गणना करें और लोन दें",
        presetBtn: "₹5,000 / 365 दिन का उदाहरण भरें",
        principal: "मूलधन (₹)",
        interestRate: "वार्षिक ब्याज (%)",
        frequency: "भुगतान का तरीका",
        freqDaily: "दैनिक",
        freqWeekly: "साप्ताहिक",
        freqMonthly: "मासिक",
        installmentsCount: "किश्तों की संख्या",
        interestModel: "ब्याज का प्रकार",
        flat: "फ्लैट",
        reducing: "रिड्यूसिंग",
        emiPerPeriod: "प्रति किश्त राशि",
        totalInterest: "कुल ब्याज",
        totalPayable: "कुल देय राशि",
        finalInstallment: "अंतिम किश्त",
        selectCustomer: "ग्राहक चुनें",
        disburseBtn: "नकद लोन दें",
        // Reports Page
        reportsTitle: "रिपोर्ट, ब्रांच और निगरानी",
        reportsSubtitle: "वितरण बनाम वसूली चार्ट, मासिक RM रिपोर्ट और ब्रांच प्रबंधन",
        chartTitle: "ब्रांच के अनुसार वितरण बनाम वसूली",
        disbursed: "वितरण",
        collected: "वसूली",
        monthlyReport: "मासिक RM रिपोर्ट",
        addCellTitle: "नई ब्रांच / सेल जोड़ें",
        cellCode: "कोड (जैसे BLR-03)",
        cellName: "ब्रांच का नाम",
        subAdminName: "सब-एडमिन का नाम",
        addCellBtn: "ब्रांच जोड़ें",
        agentSummary: "फील्ड एजेंट सारांश",
        // Table headers
        time: "समय",
        customer: "ग्राहक",
        type: "प्रकार",
        amount: "राशि",
        agent: "एजेंट",
        status: "स्थिति",
        action: "कार्रवाई",
        backToDaily: "दैनिक पेज पर जाएं",
    },
} as const;
