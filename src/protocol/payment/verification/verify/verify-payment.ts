import type { PaymentViewingKey } from '../../keys';
import { openSlipPayment } from '../read';
import { assertExpected, assertFinality, mismatch } from './checks';
import { landedLeafIndex, landedMemoMatches } from './landing';
import type { ExpectedPayment, Finality, NoteTreeLookup, PaymentVerification } from './types';

/**
 * Whether `slip` is a landed payment of exactly `expected` to `key`'s owner, with the
 * very memo the chain stored for it, so its `sender` is the one the spender wrote. A
 * slip proves a note to you exists, not that whoever hands it over made it: settle an
 * order on it only from a party already trusted with that payment, and verify a public
 * payer's `orbproof1:` with `verifyPaymentProof` instead. Every refusal of the slip
 * itself is `not-accepted`, so whoever hands one over learns nothing about why. Throws
 * when the node cannot answer (retry rather than reject an order that may be paid) and
 * on an unusable key, expectation, tree or `finality` (default `finalized`).
 */
export async function verifyPayment(
    slip: string,
    options: {
        key: PaymentViewingKey;
        tree: NoteTreeLookup;
        expected: ExpectedPayment;
        finality?: Finality;
    }
): Promise<PaymentVerification> {
    assertExpected(options.expected);
    const finality = assertFinality(options.tree, options.finality ?? 'finalized');
    const read = openSlipPayment(slip, options.key);
    if (!read) return { ok: false, reason: 'not-accepted' };
    const { txHash: _stated, leafIndex: _alsoStated, ...payment } = read.payment;
    if (mismatch(payment, options.expected)) return { ok: false, reason: 'not-accepted' };
    const landed = await landedLeafIndex(options.tree, payment.commitmentHex, finality);
    if (!landed) return { ok: false, reason: 'not-on-chain' };
    const memoAt = landed.final ? finality : 'best';
    if (
        !(await landedMemoMatches(options.tree, payment.commitmentHex, read.encryptedMemo, memoAt))
    ) {
        return { ok: false, reason: 'not-accepted' };
    }
    if (!landed.final) return { ok: false, reason: 'not-final' };
    return { ok: true, payment: { ...payment, leafIndex: landed.leafIndex } };
}
