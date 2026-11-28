import { hkdf } from '@noble/hashes/hkdf.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { BN254_R } from '../../../../../foundation/crypto';
import { bigintTo32Le, bytesToBigintLE } from '../../../../../foundation/encoding';
import type { SenderAuth } from './sender-auth';

const IDENTITY_BLINDING_DOMAIN = new TextEncoder().encode('orbinum-sender-identity-v1');

/**
 * The blinding of a payment that names its sender by address, bound to the payment's
 * ephemeral secret, to both static secrets and to the claimed address: a recipient
 * that recomputes the commitment has checked all of them. 48 bytes reduced mod `r`
 * keep the bias below 2^-128; never zero.
 */
export function deriveSenderAddressBlinding(
    sharedSecret: Uint8Array,
    auth: SenderAuth,
    senderOwnerPk: bigint,
    senderViewingPublicKey: Uint8Array
): bigint {
    const ikm = new Uint8Array(96);
    ikm.set(sharedSecret.subarray(0, 32));
    ikm.set(auth.viewing.subarray(0, 32), 32);
    ikm.set(auth.owner.subarray(0, 32), 64);
    const info = new Uint8Array(IDENTITY_BLINDING_DOMAIN.length + 64);
    info.set(IDENTITY_BLINDING_DOMAIN);
    info.set(bigintTo32Le(senderOwnerPk), IDENTITY_BLINDING_DOMAIN.length);
    info.set(senderViewingPublicKey.subarray(0, 32), IDENTITY_BLINDING_DOMAIN.length + 32);
    const value = bytesToBigintLE(hkdf(sha256, ikm, undefined, info, 48)) % BN254_R;
    return value === 0n ? 1n : value;
}
