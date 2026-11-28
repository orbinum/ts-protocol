import { scalarToHex, toHex } from '../../../../foundation/encoding';
import { textChecksum } from '../checksum';
import { PRIVACY_ADDRESS_SCHEME } from './privacy-address-scheme';

/** The `orbpriv3:` address of an owner key and a packed viewing public key. */
export function encodePrivacyAddress(ownerPk: bigint, viewingPublicKey: Uint8Array): string {
    const body = `${PRIVACY_ADDRESS_SCHEME}${scalarToHex(ownerPk)}:${toHex(viewingPublicKey)}`;
    return `${body}:${textChecksum(body)}`;
}
