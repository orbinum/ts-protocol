import { fromHex, isHexOfLength } from '../../../../foundation';
import { assertShieldParams } from '../../../pallet/shielded-pool/calls/index';
import type { ShieldParams } from '../../../pallet/shielded-pool/types/index';
import { encodeHex } from '../abi';
import { SP_SEL } from '../addresses';

const bytes32 = (hex: string, field: string): Uint8Array => {
    if (!isHexOfLength(hex, 32)) {
        throw new Error(`${field}: expected a 0x-prefixed 32-byte hex string, got ${hex}`);
    }
    return fromHex(hex);
};

const uint32 = (value: number, field: string): bigint => {
    if (!Number.isInteger(value) || value < 0 || value > 0xffff_ffff) {
        throw new Error(`${field}: expected a uint32 (0..4294967295), got ${value}`);
    }
    return BigInt(value);
};

/**
 * Calldata for `shield(uint32, bytes32, bytes, bytes, uint32)`, a pure function of the
 * params. The amount is not here: it rides as `msg.value`, so EVM wallets show the
 * amount actually sent, and the proof binds the commitment to it. Every value is
 * checked here, the last point where its field name is known: the ABI encoder is
 * total, so an empty string would become 32 zero bytes and a number past 2^32 a word
 * the chain reads back truncated (a `circuitVersion` silently selecting a different
 * verifying key). A bad value is the caller's bug and throws, naming the field.
 */
export function buildShieldCalldata(params: ShieldParams): string {
    assertShieldParams(params, 'buildShieldCalldata');
    const commitment = bytes32(params.commitment, 'buildShieldCalldata.commitment');

    return encodeHex(
        SP_SEL.SHIELD,
        { type: 'uint', value: uint32(params.assetId, 'buildShieldCalldata.assetId') },
        { type: 'bytes32', value: commitment },
        { type: 'bytes', value: params.encryptedMemo },
        { type: 'bytes', value: params.proof },
        { type: 'uint', value: uint32(params.circuitVersion, 'buildShieldCalldata.circuitVersion') }
    );
}
