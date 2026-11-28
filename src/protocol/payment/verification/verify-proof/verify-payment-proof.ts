import { decodePaymentProof } from '../../proof';
import { assertFinality, landedLeafIndex, landedMemoMatches } from '../verify';
import type { ExpectedPayment, Finality, NoteTreeLookup } from '../verify';
import { checkPaymentProof } from './check-payment-proof';
import type { PaymentProofVerification } from './payment-proof-verification';

/**
 * `checkPaymentProof`, then the chain, in a finalized block unless `finality` says
 * `best`: the commitment must have landed with exactly the memo the proof carries.
 * The runtime stores each note's memo as the spender's proof bound it, so a proof
 * whose holder re-encrypted the memo under another sender name is `invalid-proof`,
 * and the `sender` of an accepted payment is the spender's own. A proof is a bearer
 * token: anyone holding it can present it, so key the order on `commitmentHex`, once.
 * Throws when the node cannot answer or answers nonsense: retry rather than reject an
 * order that may be paid.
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
    const { commitmentHex } = checked.payment;
    const landed = await landedLeafIndex(options.tree, commitmentHex, finality);
    if (!landed) return { ok: false, reason: 'not-on-chain', payment: checked.payment };
    const memo = decodePaymentProof(proof)!.encryptedMemo;
    const memoAt = landed.final ? finality : 'best';
    if (!(await landedMemoMatches(options.tree, commitmentHex, memo, memoAt))) {
        return { ok: false, reason: 'invalid-proof' };
    }
    if (!landed.final) return { ok: false, reason: 'not-final', payment: checked.payment };
    return { ok: true, payment: { ...checked.payment, leafIndex: landed.leafIndex } };
}
