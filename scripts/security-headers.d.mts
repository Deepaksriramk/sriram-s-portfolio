// Types for scripts/security-headers.mjs (used by the unit tests).
export declare const FORM_ORIGIN: string;
export declare const CSP: string;
export declare const HEADERS: { key: string; value: string }[];
export declare const STATIC_CACHE: { path: string; value: string };
export declare function headersFile(): string;
export declare function vercelHeaders(): { source: string; headers: { key: string; value: string }[] }[];
export declare function scriptPolicy(hashes: string[]): string;
