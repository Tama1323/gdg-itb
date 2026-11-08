import test from "node:test";
import assert from "node:assert/strict";
import { err, mapResult, ok } from "../src/domain/result.mjs";
import { parseExactHexBytes } from "../src/adapters/hexSlice.mjs";

test("Result algebra preserves typed values and failure codes", () => {
  const doubled = mapResult(ok(21), (n) => n * 2);
  assert.deepEqual(doubled, { ok: true, value: 42 });

  const failure = mapResult(err("TRUNCATED_BUFFER", "Need 8 bytes"), (n) => n * 2);
  assert.equal(failure.ok, false);
  assert.equal(failure.error.code, "TRUNCATED_BUFFER");
});

test("parseExactHexBytes normalizes valid hex and fails closed on malformed input", () => {
  const valid = parseExactHexBytes("0x52 45 41 31");
  assert.equal(valid.ok, true);
  assert.deepEqual([...valid.value], [0x52, 0x45, 0x41, 0x31]);

  const odd = parseExactHexBytes("0xabc");
  assert.equal(odd.ok, false);
  assert.equal(odd.error.code, "ODD_NIBBLE_LENGTH");

  const corrupt = parseExactHexBytes("deadbeefZZ");
  assert.equal(corrupt.ok, false);
  assert.equal(corrupt.error.code, "NON_HEX_CHARACTER");
});

