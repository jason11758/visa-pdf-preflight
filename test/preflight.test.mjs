import assert from "node:assert/strict";
import { inspectPdfBytes } from "../src/preflight.mjs";

const cleanPdf = new TextEncoder().encode("%PDF-1.7\n1 0 obj<<>>endobj\n%%EOF");
const r1 = inspectPdfBytes(cleanPdf, "Joint_Bank_2026.pdf", "us_myuscis");
assert.equal(r1.passed, true);
assert.equal(r1.warnings.length, 0);

const lockedPdf = new TextEncoder().encode("%PDF-1.7\n/Encrypt 5 0 R\n/XFA true\n%%EOF");
const r2 = inspectPdfBytes(lockedPdf, "Bank.Statement.(2026).pdf", "au_immi");
assert.equal(r2.passed, false);
assert.equal(r2.hasEncrypt, true);
assert.ok(r2.warnings.length >= 2);

console.log("ALL visa-pdf-preflight UNIT TESTS PASSED");
