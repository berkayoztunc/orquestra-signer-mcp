import { createHash, timingSafeEqual } from 'node:crypto';

/**
 * A digest over a transaction's MESSAGE, so a caller who checked a transaction can prove
 * the signer was handed the same one.
 *
 * The message is what a signature covers, and a signature is not part of it — so this
 * digest is stable across signing. That is the property that makes verify-then-sign
 * possible: a party can attest bytes, hand them over, and still recognise them afterwards.
 *
 * Canonicalization:
 *
 *     versioned = (messageBytes[0] & 0x80) !== 0
 *     version   = versioned ? "v0" : "legacy"
 *     body      = versioned ? messageBytes.slice(1) : messageBytes
 *     binding   = sha256( utf8(strength) || 0x00 || utf8(version) || 0x00 || body )
 *
 * Two details that are easy to get wrong:
 *
 *  - For a v0 message the version prefix byte is EXCLUDED from the body. Including it
 *    produces a digest that never matches, and only for versioned transactions — which is
 *    the modern default, so the bug would look like "it works on my legacy test".
 *  - The strength and the version are folded INTO the digest, so a `structural` digest can
 *    never be mistaken for an `exact` one and a legacy one never for a v0 one.
 */
export type BindingStrength = 'exact' | 'structural';

/**
 * A read-only byte view. Structural on purpose: `@solana/transactions` hands back a
 * BRANDED ReadonlyUint8Array for `messageBytes`, which is not assignable to `Uint8Array`,
 * and a plain `Uint8Array` parameter would force every caller into a cast.
 */
export type ReadonlyBytes = { readonly length: number; readonly [index: number]: number };

export function messageBinding(messageBytes: ReadonlyBytes, strength: BindingStrength): string {
  if (messageBytes.length === 0) {
    throw new Error('empty message');
  }
  const bytes = Uint8Array.from(messageBytes as ArrayLike<number>);
  const versioned = (bytes[0]! & 0x80) !== 0;
  const version = versioned ? 'v0' : 'legacy';
  const body = versioned ? bytes.subarray(1) : bytes;

  const digest = createHash('sha256');
  digest.update(Buffer.from(strength, 'utf8'));
  digest.update(Buffer.from([0]));
  digest.update(Buffer.from(version, 'utf8'));
  digest.update(Buffer.from([0]));
  digest.update(Buffer.from(body));
  return digest.digest('hex');
}

/** Constant-time hex compare — the result decides whether a signature is produced. */
export function bindingMatches(computed: string, expected: string): boolean {
  const a = Buffer.from(computed, 'hex');
  const b = Buffer.from(expected.trim().toLowerCase(), 'hex');
  if (a.length === 0 || a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

const HEX_64 = /^[0-9a-f]{64}$/;

/** A well-formed binding is 64 lowercase hex characters. Anything else is refused. */
export function isBinding(value: string): boolean {
  return HEX_64.test(value.trim().toLowerCase());
}

/**
 * The binding check both signing tools run, so the two cannot drift.
 *
 * Returns the refusal TEXT when the caller supplied a binding the transaction does not
 * match, and `null` when there is nothing to refuse — either because no binding was
 * supplied, or because it matched. The caller renders the error; this decides it.
 *
 * Extracted when `sign_and_send_transaction` gained the same guard. Two copies of a
 * check that decides whether a signature is produced is one copy too many: the one that
 * gets updated is never reliably the one on the path an agent actually takes.
 */
export function bindingRefusal(
  args: Record<string, unknown>,
  messageBytes: ReadonlyBytes,
): string | null {
  const expected = args['binding'];
  if (expected === undefined) return null;

  const strength = args['binding_strength'] ?? 'exact';
  if (strength !== 'exact') {
    return (
      `Unsupported binding_strength ${String(strength)}: only 'exact' is supported. ` +
      'A weaker digest does not cover the blockhash, so it would accept bytes ' +
      're-stamped onto a different one.'
    );
  }
  if (typeof expected !== 'string' || !isBinding(expected)) {
    return 'Invalid "binding": expected a 64-character sha256 hex digest.';
  }
  if (!bindingMatches(messageBinding(messageBytes, 'exact'), expected)) {
    return (
      'Refused: this transaction does not match the binding you supplied, so it is not ' +
      'the transaction that was checked. Nothing was signed.'
    );
  }
  return null;
}
