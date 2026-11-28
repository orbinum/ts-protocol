import { assertFinality, landedLeafIndex } from '../verify';
import type { ExpectedPayment, Finality, NoteTreeLookup } from '../verify';
import { checkPaymentProof } from './check-payment-proof';
import type { PaymentProofVerification } from './payment-proof-verification';

/**
 * `checkPaymentProof`, then the chain, in a finalized block unless `finality` says
 * `best`. Throws when the node cannot answer or answers nonsense: retry rather than
 * reject an order that may be paid.
 */
export async function verifyPaymentProof(
    proof: string,
    options: {
        address: string;
        tree: NoteTreeLookup;
        expected: ExpectedPayment;
        finality?: Finality;
    }
): Promise<PaymentProofVerification> {
    const finality = assertFinality(options.tree, options.finality ?? 'finalized');
    const checked = checkPaymentProof(proof, options);
    if (!checked.ok) return checked;
    const landed = await landedLeafIndex(options.tree, checked.payment.commitmentHex, finality);
    if (!landed) return { ok: false, reason: 'not-on-chain', payment: checked.payment };
    if (!landed.final) return { ok: false, reason: 'not-final', payment: checked.payment };
    return { ok: true, payment: { ...checked.payment, leafIndex: landed.leafIndex } };
}
