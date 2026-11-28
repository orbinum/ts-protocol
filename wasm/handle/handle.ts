import { checkPaymentProof, decodePaymentProof } from '../../src/protocol';
import {
    commitmentLeafIndexKey,
    commitmentMemoKey,
    encodeCommitmentMemo,
} from '../../src/protocol/payment/verification';

const DIGITS = /^(0|[1-9]\d{0,77})$/;

const plain = (value: unknown): unknown =>
    JSON.parse(JSON.stringify(value, (_, v) => (typeof v === 'bigint' ? v.toString() : v)));

/**
 * What `orbinum-verify.wasm` computes, as a pure function: `checkPaymentProof` over
 * JSON, for backends that are not on Node (Python, Go, PHP, Ruby… through any WASI
 * runtime), kept apart from the stdin/stdout glue so it is tested as plain TypeScript.
 *
 *     in:  {"proof":"orbproof1:…","address":"orbpriv3:…","value":"1500","assetId":"0"}
 *     out: {"ok":true,"payment":{…},"storageKey":"0x…","memoStorageKey":"0x…","memoStorageValue":"0x…"}
 *        | {"ok":false,"reason":"invalid-proof"|"wrong-asset"|"wrong-amount","payment"?:…}
 *        | {"error":"…"}
 *
 * An `error` means the REQUEST is wrong (a missing field, a bad address): a bug to fix,
 * not a customer to refuse. There is no default asset: a host that forgets it must not
 * accept native payments for an order priced in another asset. Bigints come back as
 * decimal strings, since JSON has none and a float would round amounts. The chain check
 * stays with the host, which already talks to its node: on `ok: true` it reads, at the
 * same `head = chain_getFinalizedHead()`, `state_getStorage(storageKey, head)`
 * (non-null means paid and final, null not paid or not final yet: retry in a few
 * seconds) and `state_getStorage(memoStorageKey, head)`, which must equal
 * `memoStorageValue` exactly; any other answer means the proof's memo was rewritten
 * (its sender swapped) and the proof is refused. An RPC error means retry. Then it
 * stores `commitmentHex` with the order under a unique constraint: one payment, one
 * order.
 */
export function handle(input: unknown): unknown {
    if (typeof input !== 'object' || input === null)
        return { error: 'input must be a JSON object' };
    const { proof, address, value, assetId } = input as Record<string, unknown>;
    if (typeof proof !== 'string') return { error: 'proof must be a string' };
    if (typeof address !== 'string') return { error: 'address must be an orbpriv3 string' };
    if (typeof value !== 'string' || !DIGITS.test(value))
        return { error: 'value must be a decimal string of the smallest unit' };
    if (typeof assetId !== 'string' || !DIGITS.test(assetId))
        return { error: 'assetId must be a decimal string' };
    try {
        const result = checkPaymentProof(proof, {
            address,
            expected: { value: BigInt(value), assetId: BigInt(assetId) },
        });
        if (!result.ok) return plain(result);
        const { commitmentHex } = result.payment;
        return plain({
            ...result,
            storageKey: commitmentLeafIndexKey(commitmentHex),
            memoStorageKey: commitmentMemoKey(commitmentHex),
            memoStorageValue: encodeCommitmentMemo(decodePaymentProof(proof)!.encryptedMemo),
        });
    } catch (error) {
        return { error: error instanceof Error ? error.message : String(error) };
    }
}
