import { err, ok } from "../domain/result.mjs";

/**
 * Boundary parser normalizing hex strings ("0x..." or plain hex) into immutable byte arrays.
 * Normalizes untrusted text once at the adapter edge before domain algorithms run.
 *
 * @param {unknown} rawHex
 */
export function parseExactHexBytes(rawHex) {
  if (typeof rawHex !== "string") {
    return err("INVALID_TYPE", "Expected hexadecimal string input.");
  }
  const trimmed = rawHex.trim().replace(/^0x/i, "").replace(/\s+/g, "");
  if (trimmed.length === 0) {
    return err("EMPTY_INPUT", "Hexadecimal payload cannot be empty.");
  }
  if (trimmed.length % 2 !== 0) {
    return err("ODD_NIBBLE_LENGTH", "Hexadecimal string must contain an even number of nibbles.", {
      length: trimmed.length,
    });
  }
  if (!/^[0-9a-fA-F]+$/.test(trimmed)) {
    return err("NON_HEX_CHARACTER", "Input contains characters outside [0-9a-fA-F].");
  }

  const bytes = new Uint8Array(trimmed.length / 2);
  for (let i = 0; i < trimmed.length; i += 2) {
    bytes[i / 2] = Number.parseInt(trimmed.slice(i, i + 2), 16);
  }
  return ok(bytes);
}

