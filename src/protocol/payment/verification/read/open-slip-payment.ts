import { fromHex, toHex } from '../../../../foundation/encoding';
import { decodePaymentSlip, openPaymentSlip } from '../../../memo/slip';
import { usableViewingKey } from '../../keys';
import type { PaymentViewingKey } from '../../keys';
import { memoSharedSecret, openNote } from '../../note';
import type { ReceivedPayment } from './received-payment';
import type { SlipPayment } from './slip-payment';

const MAX_SLIP_CHARS = 4096;

/**
 * `readPaymentSlip` with the memo the slip carries, which `verifyPayment` compares to
 * the one the chain stored.
 */
export function openSlipPayment(slip: string, key: PaymentViewingKey): SlipPayment | null {
    const ownerPoint = usableViewingKey(key);
    if (typeof slip !== 'string' || slip.length > MAX_SLIP_CHARS) return null;
    try {
        const envelope = decodePaymentSlip(slip.trim());
        if (!envelope) return null;
        const fields = openPaymentSlip(key.viewingSecretKey, envelope);
        if (!fields) return null;
        const memo = fromHex(fields.encryptedMemo);
        const sharedSecret = memoSharedSecret(memo, key.viewingSecretKey);
        if (!sharedSecret) return null;
        const note = openNote({
            memo,
            commitment: fromHex(fields.commitmentHex),
            sharedSecret,
            ownerPk: key.ownerPk,
            ownerPoint,
            viewingSecretKey: key.viewingSecretKey,
        });
        if (!note) return null;
        const payment: ReceivedPayment = {
            commitmentHex: toHex(fromHex(fields.commitmentHex)),
            value: note.value,
            assetId: note.assetId,
            ...(fields.leafIndex !== undefined ? { leafIndex: fields.leafIndex } : {}),
            ...(fields.txHash !== undefined ? { txHash: fields.txHash } : {}),
            sender: note.sender,
        };
        return { payment, encryptedMemo: toHex(memo) };
    } catch {
        return null;
    }
}
