export type CharValidationStatus = "empty" | "matching" | "verified" | "mismatch";

export interface CharValidationResult {
    status: CharValidationStatus;
    mismatchIndex: number; // -1 if no mismatch
    expectedChar: string;
    typedChar: string;
    message: string;
    whitespaceIssue: string | null;
}

/**
 * Deterministic character-by-character validation against ground truth.
 * Zero probabilistic heuristics: compares every character index 0..entered.length-1.
 */
export function validateCharacterByCharacter(
    entered: string,
    expected: string
): CharValidationResult {
    if (entered.length === 0) {
        return {
            status: "empty",
            mismatchIndex: -1,
            expectedChar: "",
            typedChar: "",
            message: "",
            whitespaceIssue: null,
        };
    }

    let whitespaceIssue: string | null = null;
    if (/^\s/.test(entered)) {
        whitespaceIssue = "Hidden leading whitespace detected";
    } else if (/\s{2,}/.test(entered)) {
        whitespaceIssue = "Double consecutive space detected";
    } else if (entered.length === expected.length && /\s$/.test(entered)) {
        whitespaceIssue = "Trailing whitespace detected";
    }

    const minLen = Math.min(entered.length, expected.length);
    for (let i = 0; i < minLen; i++) {
        if (entered[i] !== expected[i]) {
            const expDisplay = expected[i] === " " ? "<space>" : `'${expected[i]}'`;
            const typedDisplay = entered[i] === " " ? "<space>" : `'${entered[i]}'`;
            return {
                status: "mismatch",
                mismatchIndex: i,
                expectedChar: expected[i],
                typedChar: entered[i],
                message: `Mismatch at character ${i + 1}: expected ${expDisplay}, typed ${typedDisplay}`,
                whitespaceIssue,
            };
        }
    }

    if (entered.length > expected.length) {
        const extraChar = entered[expected.length];
        const typedDisplay = extraChar === " " ? "<space>" : `'${extraChar}'`;
        return {
            status: "mismatch",
            mismatchIndex: expected.length,
            expectedChar: "<end>",
            typedChar: extraChar,
            message: `Mismatch at character ${expected.length + 1}: extra character ${typedDisplay} beyond expected length`,
            whitespaceIssue,
        };
    }

    if (entered === expected) {
        return {
            status: "verified",
            mismatchIndex: -1,
            expectedChar: "",
            typedChar: "",
            message: "100% Exact Match",
            whitespaceIssue: null,
        };
    }

    return {
        status: "matching",
        mismatchIndex: -1,
        expectedChar: "",
        typedChar: "",
        message: `${entered.length} / ${expected.length} chars matched`,
        whitespaceIssue,
    };
}
