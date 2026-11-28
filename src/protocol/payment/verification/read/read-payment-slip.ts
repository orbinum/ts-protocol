import { fromHex, toHex } from '../../../../foundation/encoding';
import { decodePaymentSlip, openPaymentSlip } from '../../../memo/slip';
import { usableViewingKey } from '../../keys';
import type { PaymentViewingKey } from '../../keys';
import { memoSharedSecret, openNote } from '../../note';
import type { ReceivedPayment } from './received-payment';

const MAX_SLIP_CHARS = 4096;

/**
 * The payment in `slip` when it is sealed to `key`, its note is the key owner's and
 * its commitment recomputes from the memo; else null. Consistent, not paid: anyone
 * with the address can seal one around a note never submitted (`verifyPayment` adds
 * the amount and the chain). Never throws on a bad slip; throws a `TypeError` on an
 * unusable key.
 */
export function readPaymentSlip(slip: string, key: PaymentViewingKey): ReceivedPayment | null {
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
        return {
            commitmentHex: toHex(fromHex(fields.commitmentHex)),
            value: note.value,
            assetId: note.assetId,
            ...(fields.leafIndex !== undefined ? { leafIndex: fields.leafIndex } : {}),
            ...(fields.txHash !== undefined ? { txHash: fields.txHash } : {}),
            sender: note.sender,
        };
    } catch {
        return null;
    }
}
