import type { PaymentViewingKey } from '../../keys';
import { readPaymentSlip } from '../read';
import { assertExpected, assertFinality, mismatch } from './checks';
import { landedLeafIndex } from './landing';
import type { ExpectedPayment, Finality, NoteTreeLookup, PaymentVerification } from './types';

/**
 * Whether `slip` is a landed payment of exactly `expected` to `key`'s owner. A slip
 * proves a note to you exists, not that whoever hands it over made it: settle an order
 * on it only from a party already trusted with that payment, and verify a public
 * payer's `orbproof1:` with `verifyPaymentProof` instead. Throws when the node cannot
 * answer (retry rather than reject an order that may be paid) and on an unusable key,
 * expectation or `finality` (default `finalized`).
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
    const read = readPaymentSlip(slip, options.key);
    if (!read) return { ok: false, reason: 'not-for-you' };
    const { txHash: _stated, leafIndex: _alsoStated, ...payment } = read;
    const wrong = mismatch(payment, options.expected);
    if (wrong) return { ok: false, reason: wrong };
    const landed = await landedLeafIndex(options.tree, payment.commitmentHex, finality);
    if (!landed) return { ok: false, reason: 'not-on-chain' };
    if (!landed.final) return { ok: false, reason: 'not-final' };
    return { ok: true, payment: { ...payment, leafIndex: landed.leafIndex } };
}
