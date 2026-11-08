/**
 * Tagged Result algebra for fail-closed domain logic.
 * Keeps expected boundary/validation errors explicit without throwing raw strings.
 */

/**
 * @template T
 * @param {T} value
 * @returns {{ readonly ok: true, readonly value: T }}
 */
export function ok(value) {
  return Object.freeze({ ok: true, value });
}

/**
 * @template {string} Code
 * @param {Code} code
 * @param {string} detail
 * @param {Record<string, unknown>} [context]
 * @returns {{ readonly ok: false, readonly error: { readonly code: Code, readonly detail: string, readonly context?: Record<string, unknown> } }}
 */
export function err(code, detail, context) {
  const error = context ? Object.freeze({ code, detail, context }) : Object.freeze({ code, detail });
  return Object.freeze({ ok: false, error });
}

/**
 * Maps a successful Result value while preserving failure provenance unchanged.
 * @template T, U, E
 * @param {{ readonly ok: true, readonly value: T } | { readonly ok: false, readonly error: E }} result
 * @param {(value: T) => U} transform
 */
export function mapResult(result, transform) {
  if (!result.ok) return result;
  return ok(transform(result.value));
}

