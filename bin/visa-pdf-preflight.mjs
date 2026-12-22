#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { inspectPdfBytes } from "../src/preflight.mjs";

const args = process.argv.slice(2);
if (args.length === 0 || args.includes("-h") || args.includes("--help")) {
  console.log(`visa-pdf-preflight (MIT)
Offline PDF technical check for file size, hidden /Encrypt locks, /XFA layers, and filenames.

Usage:
  npx visa-pdf-preflight ./statement.pdf [--portal us_myuscis|ca_ircc|au_immi|au_immi_id] [--max-mb 2]

Browser-local scanner & fixer (zero uploads):
  https://spousepacket.com/tools/visa-pdf-preflight-scanner
`);
  process.exit(0);
}

const filePath = args.find((a) => !a.startsWith("-"));
const pIdx = args.indexOf("--portal");
const mIdx = args.indexOf("--max-mb");
const portal = pIdx !== -1 ? args[pIdx + 1] : "us_myuscis";
const customMb = mIdx !== -1 ? Number(args[mIdx + 1]) : null;

const res = inspectPdfBytes(readFileSync(filePath), filePath, portal, customMb);
console.log(JSON.stringify(res, null, 2));
process.exit(res.passed ? 0 : 1);
