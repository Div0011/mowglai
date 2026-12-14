import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "SecureQA Workstation v1.0 — Demo Mode",
    description:
        "Client-ready MVP prototype for Secure Data QA (character-by-character deterministic validation + Web Audio beep) and OS-Level Anti-DLP Lockdown simulation.",
};

export default function SecureQALayout({ children }: { children: React.ReactNode }) {
    return children;
}
