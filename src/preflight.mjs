/**
 * visa-pdf-preflight (MIT)
 * Pure local technical PDF check for published portal file sizes, encryption flags, and filenames.
 * Strictly a formatting check (never legal advice).
 * Browser version (zero uploads): https://spousepacket.com/tools/visa-pdf-preflight-scanner
 */

const MB = 1024 * 1024;
const KB = 1024;

export const PORTAL_LIMITS = {
  us_myuscis: { label: "USA myUSCIS", maxBytes: 12 * MB, rejectsEncrypted: true },
  ca_ircc: { label: "Canada IRCC PR Portal", maxBytes: 4 * MB, rejectsEncrypted: true },
  au_immi: { label: "Australia ImmiAccount (General)", maxBytes: 5 * MB, rejectsEncrypted: true },
  au_immi_id: { label: "Australia ImmiAccount (Identity)", maxBytes: 500 * KB, rejectsEncrypted: true },
};

export function checkFilenameSafety(filename) {
  const issues = [];
  const base = String(filename || "").split(/[\\/]/).pop() || "";
  const stem = base.replace(/\.pdf$/i, "");
  if (stem.includes(".")) issues.push("Contains extra period(s) before .pdf extension.");
  if (/[^A-Za-z0-9_-]/.test(stem)) issues.push("Contains spaces or special characters; prefer letters, digits, and underscores.");
  if (base.length > 90) issues.push("Filename exceeds 90 characters.");
  return issues;
}

export function inspectPdfBytes(bytes, filename, portalKey = "us_myuscis", customMaxMb = null) {
  const buf = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const latin1 = new TextDecoder("latin1").decode(buf);
  const errors = [];
  const warnings = [];

  if (!latin1.startsWith("%PDF-")) {
    errors.push("File does not start with a valid %PDF- header.");
  }

  const hasEncrypt = /\/Encrypt\b/.test(latin1);
  const hasXfa = /\/XFA\b/.test(latin1);

  if (hasEncrypt) {
    errors.push("Detected /Encrypt dictionary (hidden bank lock or password restriction).");
  }
  if (hasXfa) {
    warnings.push("Detected dynamic /XFA form layer; flatten to static pages before portal upload.");
  }

  const limitSpec = PORTAL_LIMITS[portalKey];
  const maxBytes = customMaxMb ? Math.round(customMaxMb * MB) : limitSpec ? limitSpec.maxBytes : null;
  if (maxBytes && buf.byteLength > maxBytes) {
    errors.push(
      `File size (${(buf.byteLength / MB).toFixed(2)} MB) exceeds ${limitSpec ? limitSpec.label : customMaxMb + " MB"} ceiling (${(maxBytes / MB).toFixed(2)} MB).`
    );
  }

  for (const issue of checkFilenameSafety(filename)) {
    warnings.push(`Filename: ${issue}`);
  }

  return {
    passed: errors.length === 0,
    bytes: buf.byteLength,
    hasEncrypt,
    hasXfa,
    errors,
    warnings,
  };
}
