import { secp256k1 } from '@noble/curves/secp256k1.js';
import { describe, it, expect } from 'vitest';
import {
    PRIVATE_CALL_AUTH_VALIDATOR,
    PRIVATE_CALL_MAX_GAS,
    PRIVATE_CALL_MAX_INPUT,
    assertBoundAction,
    assertPrivateCallAuthorized,
    assertPrivateCallRequest,
    assertPrivateCallTerms,
    boundActionArg,
    boundSpendDigest,
    callAccountAddress,
    decodeBoundAction,
    encodeBoundAction,
    privateCallGasLimit,
    privateCallIntrinsicGas,
    privateCallAuthDigest,
    privateCallMinFee,
    signPrivateCall,
    type BoundAction,
    type PrivateCallRequest,
} from '../../../src/protocol';
import { boundActionCodec } from '../../../src/protocol/bound/action/bound-action-codec';
import { fromHex, toHex } from '../../../src/foundation';

/**
 * Tests for PrivateCall encoding, the call account's signature, gas and fee,
 * assertPrivateCallRequest, private call gas and terms, keys and the action. The key,
 * account, genesis and nullifier are the runtime's vector
 * (`the_signed_digest_is_what_clients_sign`).
 */
const key = (b: number) => new Uint8Array(32).fill(b);
const target = '0x' + 'aa'.repeat(20);
const secretKey = key(0x11);
const account = '0x19e7e376e7c213b7e7e7e46cc70a5dd086daff2a';
const genesis = '0x' + '22'.repeat(32);
const nullifier = '0x' + '33'.repeat(32);

const request = (over: Partial<PrivateCallRequest> = {}): PrivateCallRequest => ({
    account,
    deadline: 1_000,
    gasLimit: 21_000n + 32n,
    steps: [{ target, input: Uint8Array.from([0xde, 0xad]), value: 5n }],
    minReturn: 4n,
    ownerPk: key(7),
    blinding: key(8),
    ...over,
});
const action = (over?: Partial<PrivateCallRequest>): BoundAction => ({
    type: 'PrivateCall',
    value: { request: request(over), signature: new Uint8Array(65).fill(0x99) },
});

describe('PrivateCall encoding', () => {
    it('encodes as the runtime does (`the_action_encodes_as_clients_hash_it`)', () => {
        const runtimeVector =
            '0x02' +
            account.slice(2) +
            'e8030000' +
            '2852000000000000' +
            '04' +
            'aa'.repeat(20) +
            '08dead' +
            '05000000000000000000000000000000' +
            '04000000000000000000000000000000' +
            '07'.repeat(32) +
            '08'.repeat(32) +
            '99'.repeat(65);
        expect(toHex(encodeBoundAction(action()))).toBe(runtimeVector);
    });

    it("refuses index 1, the retired shared executor's call", () => {
        const encoded = encodeBoundAction(action());
        expect(boundActionCodec.dec(encoded).type).toBe('PrivateCall');
        encoded[0] = 1;
        expect(() => boundActionCodec.dec(encoded)).toThrow();
    });

    it('reads back the call argument, as PAPI or as JSON', () => {
        const a = action();
        expect(decodeBoundAction(boundActionArg(a))).toEqual(a);
        const json = JSON.parse(
            JSON.stringify(boundActionArg(a), (_k, v) =>
                typeof v === 'bigint' ? `${v}` : v instanceof Uint8Array ? toHex(v) : v
            )
        );
        expect(decodeBoundAction(json)).toEqual(a);
    });

    it('passes the target as hex and the calldata as bytes', () => {
        const arg = boundActionArg(action()) as {
            value: {
                request: { account: string; steps: { target: string; input: unknown }[] };
                signature: string;
            };
        };
        expect(arg.value.request.account).toBe(account);
        expect(arg.value.request.steps[0]!.target).toBe(target);
        expect(arg.value.request.steps[0]!.input).toBeInstanceOf(Uint8Array);
        expect(arg.value.signature).toBe('0x' + '99'.repeat(65));
    });

    it('binds the call in the digest', () => {
        const base = boundSpendDigest(genesis, action(), new Uint8Array());
        expect(boundSpendDigest(genesis, action({ minReturn: 5n }), new Uint8Array())).not.toBe(
            base
        );
        expect(boundSpendDigest(genesis, action({ deadline: 1_001 }), new Uint8Array())).not.toBe(
            base
        );
    });
});

describe("the call account's signature", () => {
    it('signs the digest the runtime recomputes, as the runtime does (its vector)', () => {
        expect(PRIVATE_CALL_AUTH_VALIDATOR).toBe(
            toHex(new TextEncoder().encode('orbinum/private-call'))
        );
        expect(callAccountAddress(secretKey)).toBe(account);
        expect(toHex(privateCallAuthDigest(genesis, nullifier, request()))).toBe(
            '0xea9091b7610b21dbe98509796397565f8a9f9e68d9be7f312442bd977948294b'
        );
        expect(toHex(signPrivateCall(secretKey, genesis, nullifier, request()).signature)).toBe(
            '0x6b36e4939abd933edb7953f4c049622b1d090f6f58e1b0c0bc60bcbf926531460fc4ab1db4afb914c46dc959818a7eac28e09eb2ef70b660e49e692c7af17c9f00'
        );
    });

    it('recovers the account from a low-s signature, its recovery id last', () => {
        const sig = signPrivateCall(secretKey, genesis, nullifier, request()).signature;
        const recovered = secp256k1.Signature.fromBytes(
            Uint8Array.of(sig[64]!, ...sig.subarray(0, 64)),
            'recovered'
        );
        expect(recovered.hasHighS()).toBe(false);
        const pub = recovered
            .recoverPublicKey(privateCallAuthDigest(genesis, nullifier, request()))
            .toBytes(false);
        expect(toHex(pub)).toBe(toHex(secp256k1.getPublicKey(secretKey, false)));
    });

    it('binds the chain, the spend and every field of the request', () => {
        const base = toHex(privateCallAuthDigest(genesis, nullifier, request()));
        const other = '0x' + '44'.repeat(32);
        expect(toHex(privateCallAuthDigest(other, nullifier, request()))).not.toBe(base);
        expect(toHex(privateCallAuthDigest(genesis, other, request()))).not.toBe(base);
        expect(toHex(privateCallAuthDigest(genesis, fromHex(nullifier), request()))).toBe(base);
        for (const over of [{ minReturn: 5n }, { ownerPk: key(9) }, { deadline: 1_001 }]) {
            expect(toHex(privateCallAuthDigest(genesis, nullifier, request(over)))).not.toBe(base);
        }
        expect(() => privateCallAuthDigest(genesis, '0x33', request())).toThrow(/nullifier/);
    });

    it("refuses to sign with a key that is not the account's", () => {
        expect(() => signPrivateCall(key(0x12), genesis, nullifier, request())).toThrow(
            /not the call account/
        );
        const upper = request({ account: account.toUpperCase().replace('0X', '0x') });
        expect(() => signPrivateCall(secretKey, genesis, nullifier, upper)).not.toThrow();
    });
});

describe('gas and fee', () => {
    it('charges 21 000 per step and 4 or 16 per calldata byte, as the runtime', () => {
        const steps = [
            { target, input: new Uint8Array(PRIVATE_CALL_MAX_INPUT).fill(0xff), value: 0n },
            { target, input: new Uint8Array(10), value: 0n },
        ];
        expect(privateCallIntrinsicGas(steps)).toBe(21_000n + 16n * 16_384n + 21_000n + 40n);
    });

    it('is the spend fee and the whole gas limit at the price', () => {
        expect(privateCallMinFee(100n, 7n, 1_000n)).toBe(1_700n);
    });
});

describe('assertPrivateCallRequest', () => {
    it('refuses what the runtime would, before any proof', () => {
        const bad: [Partial<PrivateCallRequest>, RegExp, bigint?][] = [
            [{ steps: [] }, /steps/],
            [{ steps: Array(9).fill(request().steps[0]) }, /steps/],
            [{ steps: [{ target: '0x12', input: new Uint8Array(), value: 0n }] }, /target/],
            [
                {
                    steps: [
                        { target, input: new Uint8Array(PRIVATE_CALL_MAX_INPUT + 1), value: 0n },
                    ],
                },
                /input/,
            ],
            [{ steps: [{ target, input: new Uint8Array(), value: -1n }] }, /value/],
            [{ gasLimit: 20_999n }, /intrinsic/],
            [{ gasLimit: 1n << 64n }, /uint64/],
            [{ deadline: -1 }, /deadline/],
            [{ minReturn: 1n << 128n }, /minReturn/],
            [{ account: '0x12' }, /account/],
            [{}, /more than the spend/, 4n],
        ];
        for (const [over, error, amount] of bad) {
            expect(() => assertPrivateCallRequest(request(over), 'call', amount)).toThrow(error);
        }
        expect(() => assertPrivateCallRequest(request(), 'call', 5n)).not.toThrow();
        expect(() => encodeBoundAction(action({ ownerPk: key(0) }))).toThrow(/ownerPk/);
    });
});

describe('private call gas', () => {
    it('refuses a gas limit above a quarter of a block', () => {
        expect(() =>
            assertPrivateCallRequest(request({ gasLimit: PRIVATE_CALL_MAX_GAS }), 'r')
        ).not.toThrow();
        expect(() =>
            assertPrivateCallRequest(request({ gasLimit: PRIVATE_CALL_MAX_GAS + 1n }), 'r')
        ).toThrow(/most gas/);
    });

    it('counts every step but the last with a quarter more, as the runtime shares the limit', () => {
        expect(privateCallGasLimit([])).toBe(0n);
        expect(privateCallGasLimit([100_000n])).toBe(100_000n);
        expect(privateCallGasLimit([100_000n, 40_000n, 60_000n])).toBe(
            125_000n + 50_000n + 60_000n
        );
    });
});

describe('terms, keys and the action', () => {
    it('checks the terms without the keys, and the request with them', () => {
        const { account: _account, ownerPk: _ownerPk, blinding: _blinding, ...terms } = request();
        expect(() => assertPrivateCallTerms(terms, 'call', 5n)).not.toThrow();
        expect(() => assertPrivateCallRequest(request({ ownerPk: key(0) }), 'call')).toThrow(
            /call\.ownerPk/
        );
        expect(() =>
            assertPrivateCallRequest(request({ blinding: new Uint8Array(31) }), 'call')
        ).toThrow(/call\.blinding/);
    });

    it('needs a 65-byte signature', () => {
        const call = { request: request(), signature: new Uint8Array(64) };
        expect(() => assertPrivateCallAuthorized(call, 'call')).toThrow(/call\.signature/);
        expect(() =>
            assertPrivateCallAuthorized({ ...call, signature: new Uint8Array(65) }, 'call')
        ).not.toThrow();
    });

    it('holds a call to its spend amount, and refuses an unknown action', () => {
        expect(() => assertBoundAction(action(), 'a', 5n)).not.toThrow();
        expect(() => assertBoundAction(action(), 'a', 4n)).toThrow(/more than/);
        expect(() => assertBoundAction({ type: 'Nope' } as never, 'a')).toThrow(/unknown action/);
    });
});
