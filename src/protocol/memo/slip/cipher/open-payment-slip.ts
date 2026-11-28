import { chacha20poly1305 } from '@noble/ciphers/chacha.js';
import { unpackSubgroupViewingKey } from '../../../../foundation/crypto';
import { bigintTo32Le, bytesToBigintLE, isHexOfLength } from '../../../../foundation/encoding';
import { secretMulPoint } from '../../../../foundation/crypto/curve';
import { isValidLeafIndex } from '../../../forest';
import { ENCRYPTED_MEMO_SIZE } from '../../layout';
import { bytesToBjjScalar } from '../../scalar';
import { MAX_SLIP_ENVELOPE_SIZE, SLIP_EPH_PK_SIZE, SLIP_NONCE_SUFFIX_SIZE } from '../layout';
import type { PaymentSlipFields } from '../payment-slip-fields';
import { buildSlipNonce } from './build-slip-nonce';
import { deriveSlipKey } from './derive-slip-key';

/**
 * A slip opened with the recipient's viewing secret key, or null when it is not
 * theirs, is corrupt, or carries a field that cannot be what it claims. Never throws:
 * the input is a pasted string.
 *
 * The MAC proves only that the sender knew the recipient's viewing key, which anyone
 * with the address does, so the result is rebuilt field by field: the size bounds
 * come before any decryption, an ephemeral key outside the prime subgroup is refused,
 * the commitment and memo must be the right length, a leaf index a real one, and a
 * malformed `txHash` (rendered as an explorer link) is dropped rather than fatal.
 */
export function openPaymentSlip(
    recipientIvsk: Uint8Array,
    envelope: Uint8Array
): PaymentSlipFields | null {
    if (!(envelope instanceof Uint8Array) || !(recipientIvsk instanceof Uint8Array)) return null;
    if (envelope.length < SLIP_EPH_PK_SIZE + SLIP_NONCE_SUFFIX_SIZE + 16) return null;
    if (envelope.length > MAX_SLIP_ENVELOPE_SIZE) return null;
    try {
        const ephPkPoint = unpackSubgroupViewingKey(
            bytesToBigintLE(envelope.subarray(0, SLIP_EPH_PK_SIZE))
        );
        if (!ephPkPoint) return null;
        const sharedSecret = bigintTo32Le(
            secretMulPoint(ephPkPoint, bytesToBjjScalar(recipientIvsk))[0]
        );
        const suffix = envelope.subarray(
            SLIP_EPH_PK_SIZE,
            SLIP_EPH_PK_SIZE + SLIP_NONCE_SUFFIX_SIZE
        );
        const plaintext = chacha20poly1305(
            deriveSlipKey(sharedSecret),
            buildSlipNonce(suffix)
        ).decrypt(envelope.subarray(SLIP_EPH_PK_SIZE + SLIP_NONCE_SUFFIX_SIZE));
        const parsed = JSON.parse(new TextDecoder().decode(plaintext)) as Record<string, unknown>;
        if (!isHexOfLength(parsed['commitmentHex'], 32)) return null;
        if (!isHexOfLength(parsed['encryptedMemo'], ENCRYPTED_MEMO_SIZE)) return null;
        const leafIndex = parsed['leafIndex'];
        if (leafIndex !== undefined && !isValidLeafIndex(leafIndex as number)) return null;
        const rawTxHash = parsed['txHash'];
        const txHash = isHexOfLength(rawTxHash, 32) ? (rawTxHash as string) : undefined;
        return {
            commitmentHex: parsed['commitmentHex'] as string,
            encryptedMemo: parsed['encryptedMemo'] as string,
            ...(leafIndex !== undefined ? { leafIndex: leafIndex as number } : {}),
            ...(txHash !== undefined ? { txHash } : {}),
        };
    } catch {
        return null;
    }
}
