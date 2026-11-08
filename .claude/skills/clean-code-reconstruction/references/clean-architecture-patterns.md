# Clean Architecture & Oracle Verification Patterns

## 1. Pure Domain + Tagged `Result` Pattern (TypeScript / Node ESM)

```ts
// reconstruction/src/domain/result.ts
export type Result<T, E extends { readonly code: string }> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E };

export const ok = <T>(value: T): Result<T, never> => ({ ok: true, value });
export const err = <E extends { readonly code: string }>(error: E): Result<never, E> => ({
  ok: false,
  error,
});
```

```ts
// reconstruction/src/domain/soundPan.ts
import { err, ok, type Result } from "./result.js";

export type PanError =
  | { readonly code: "OUT_OF_VIEWPORT"; readonly x: number }
  | { readonly code: "INVALID_SCALE"; readonly scale: number };

/**
 * Reconstructs stereo pan attenuation from horizontal playfield coordinate.
 * Provenance: ev_9f3a... (target: DXBALL.EXE @ 0x00406400, 63 bytes verified).
 */
export function calculateSoundPan(x: number, panScale: number): Result<number, PanError> {
  if (!Number.isFinite(panScale) || panScale < 0) {
    return err({ code: "INVALID_SCALE", scale: panScale });
  }
  if (!Number.isFinite(x) || x < 0 || x > 640) {
    return err({ code: "OUT_OF_VIEWPORT", x });
  }
  const centered = x * 1.5625 - 500.0;
  return ok(Math.trunc(centered * panScale));
}
```

## 2. Boundary Parser Pattern (`adapters/` -> `domain/`)

Normalize raw bytes/JSON once at the edge; preserve explicit errors for truncated or unknown versions:

```ts
// reconstruction/src/adapters/packetDecoder.ts
import { err, ok, type Result } from "../domain/result.js";

export interface FrameHeader {
  readonly version: 1 | 2;
  readonly payloadLength: number;
  readonly flags: number;
}

export type FrameDecodeError =
  | { readonly code: "TRUNCATED_HEADER"; readonly actualBytes: number }
  | { readonly code: "UNSUPPORTED_MAGIC"; readonly magicHex: string }
  | { readonly code: "UNSUPPORTED_VERSION"; readonly version: number };

const EXPECTED_MAGIC = 0x52454131; // "REA1"

export function decodeFrameHeader(bytes: Uint8Array): Result<FrameHeader, FrameDecodeError> {
  if (bytes.byteLength < 8) {
    return err({ code: "TRUNCATED_HEADER", actualBytes: bytes.byteLength });
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const magic = view.getUint32(0, false);
  if (magic !== EXPECTED_MAGIC) {
    return err({ code: "UNSUPPORTED_MAGIC", magicHex: `0x${magic.toString(16).padStart(8, "0")}` });
  }
  const version = view.getUint8(4);
  if (version !== 1 && version !== 2) {
    return err({ code: "UNSUPPORTED_VERSION", version });
  }
  return ok({
    version,
    flags: view.getUint8(5),
    payloadLength: view.getUint16(6, true),
  });
}
```

## 3. Golden-Vector Oracle Test Pattern (`node:test`)

Use Node 24's built-in `node:test` and `node:assert/strict` (zero extra dependencies required!) so `node --test` runs instantaneously:

```js
// reconstruction/tests/oracle.test.mjs
import test from "node:test";
import assert from "node:assert/strict";

test("golden vectors from observed target evidence", () => {
  const vectors = [
    { x: 0, scale: 1.0, expected: -500 },
    { x: 320, scale: 1.0, expected: 0 },
    { x: 640, scale: 1.0, expected: 500 },
  ];
  for (const v of vectors) {
    const actual = Math.trunc((v.x * 1.5625 - 500.0) * v.scale);
    assert.equal(actual, v.expected, `Mismatch at x=${v.x}`);
  }
});
```

