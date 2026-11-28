import { chacha20poly1305 } from '@noble/ciphers/chacha.js';
import { describe, expect, it, vi } from 'vitest';
import {
    bigintTo32Le,
    decodePaymentAddress,
    decodePaymentSlip,
    encodePaymentProof,
    encodePaymentSlip,
    fromHex,
    openPaymentSlip,
    sealPaymentSlip,
    toHex,
} from '../../../../src';
import {
    checkPaymentProof,
    decodePaymentProof,
    readPaymentSlip,
    verifyPayment,
    verifyPaymentProof,
    type NoteTreeLookup,
} from '../../../../src/protocol';
import {
    encodeSenderPseudonym,
    memoEncryptionKey,
    memoSharedSecret,
    proofSharedSecret,
} from '../../../../src/protocol/payment/note';
import { ADDRESS, KEY, RECIPIENT_IVK, chainMemo, proofVector, vector } from '../vectors';

/**
 * Threat: whoever holds a proof or slip rewrites its sender.
 *
 * The note commitment does not cover the memo's sender field, and the memo key
 * is derivable by anyone holding the proof (or the recipient's viewing key), so
 * the memo can be re-encrypted under another sender name and still open to the
 * same commitment. The chain, though, stores each note's memo exactly as the
 * spender's proof bound it (`memo_hash`), so verification compares the two and
 * refuses any other memo.
 */
const SOURCE_PK_AT = 84;
const CIPHERTEXT = [12, 148] as const;

const rewriteSender = (memo: Uint8Array, sharedSecret: Uint8Array, commitmentHex: string) => {
    const key = memoEncryptionKey(sharedSecret, fromHex(commitmentHex));
    const nonce = memo.slice(0, CIPHERTEXT[0]);
    const plaintext = chacha20poly1305(key, nonce).decrypt(memo.slice(...CIPHERTEXT));
    plaintext.set(bigintTo32Le(encodeSenderPseudonym('Mallory')), SOURCE_PK_AT);
    const forged = memo.slice();
    forged.set(chacha20poly1305(key, nonce).encrypt(plaintext), CIPHERTEXT[0]);
    return forged;
};

const honestTree = (calls: string[] = []): NoteTreeLookup => ({
    getFinalizedLeafIndex: async () => 5,
    getMerkleProofByCommitment: async () => ({ leafIndex: 5 }),
    getCommitmentMemo: async (hex, finality) => (calls.push(finality), chainMemo(hex)),
});

const forgedProof = () => {
    const v = proofVector('pseudonym');
    const proof = decodePaymentProof(v.proof)!;
    const memo = fromHex(proof.encryptedMemo);
    const shared = proofSharedSecret(
        memo,
        fromHex(proof.ephemeralSecretKey),
        decodePaymentAddress(ADDRESS)!.viewingKey
    )!;
    const encryptedMemo = toHex(rewriteSender(memo, shared, proof.commitmentHex));
    return { original: v.proof, forged: encodePaymentProof({ ...proof, encryptedMemo }) };
};

const forgedSlip = () => {
    const slip = vector('anonymous').slip;
    const fields = openPaymentSlip(KEY.viewingSecretKey, decodePaymentSlip(slip)!)!;
    const memo = fromHex(fields.encryptedMemo);
    const shared = memoSharedSecret(memo, KEY.viewingSecretKey)!;
    const encryptedMemo = toHex(rewriteSender(memo, shared, fields.commitmentHex));
    return encodePaymentSlip(sealPaymentSlip(RECIPIENT_IVK, { ...fields, encryptedMemo }));
};

const expectedProof = { value: 2500n, assetId: 0n };
const expectedSlip = { value: BigInt(vector('anonymous').expected!.value), assetId: 0n };

describe('Threat: a proof holder rewrites the declared sender', () => {
    it('offline, the rewritten proof still opens to the same commitment under the new name', () => {
        const { original, forged } = forgedProof();
        const a = checkPaymentProof(original, { address: ADDRESS, expected: expectedProof });
        const b = checkPaymentProof(forged, { address: ADDRESS, expected: expectedProof });
        if (!a.ok || !b.ok) throw new Error('both open offline');
        expect(b.payment.sender).toEqual({ kind: 'pseudonym', name: 'Mallory' });
        expect(b.payment.commitmentHex).toBe(a.payment.commitmentHex);
    });

    it('against the chain, the rewritten proof is invalid and the honest one verifies', async () => {
        const { original, forged } = forgedProof();
        const options = { address: ADDRESS, tree: honestTree(), expected: expectedProof };
        expect(await verifyPaymentProof(forged, options)).toEqual({
            ok: false,
            reason: 'invalid-proof',
        });
        expect(await verifyPaymentProof(original, options)).toMatchObject({ ok: true });
    });

    it('a note the chain holds no memo for is refused', async () => {
        const tree = { ...honestTree(), getCommitmentMemo: async () => null };
        expect(
            await verifyPaymentProof(proofVector('pseudonym').proof, {
                address: ADDRESS,
                tree,
                expected: expectedProof,
            })
        ).toEqual({ ok: false, reason: 'invalid-proof' });
    });
});

describe('Threat: a slip holder rewrites the declared sender', () => {
    it('the rewritten slip reads, but does not verify', async () => {
        const forged = forgedSlip();
        expect(readPaymentSlip(forged, KEY)?.sender).toEqual({
            kind: 'pseudonym',
            name: 'Mallory',
        });
        expect(
            await verifyPayment(forged, { key: KEY, tree: honestTree(), expected: expectedSlip })
        ).toEqual({ ok: false, reason: 'not-accepted' });
        expect(
            await verifyPayment(vector('anonymous').slip, {
                key: KEY,
                tree: honestTree(),
                expected: expectedSlip,
            })
        ).toMatchObject({ ok: true });
    });
});

describe('the memo is read where the leaf was found', () => {
    it('finalized when final; the best block for a note not final yet', async () => {
        const finalCalls: string[] = [];
        await verifyPaymentProof(proofVector('pseudonym').proof, {
            address: ADDRESS,
            tree: honestTree(finalCalls),
            expected: expectedProof,
        });
        expect(finalCalls).toEqual(['finalized']);
        const pendingCalls: string[] = [];
        const pending = { ...honestTree(pendingCalls), getFinalizedLeafIndex: async () => null };
        const result = await verifyPaymentProof(proofVector('pseudonym').proof, {
            address: ADDRESS,
            tree: pending,
            expected: expectedProof,
        });
        expect(result).toMatchObject({ ok: false, reason: 'not-final' });
        expect(pendingCalls).toEqual(['best']);
    });

    it('a node answering a malformed memo throws instead of refusing a paid order', async () => {
        const tree = { ...honestTree(), getCommitmentMemo: vi.fn(async () => 'nope') };
        await expect(
            verifyPaymentProof(proofVector('pseudonym').proof, {
                address: ADDRESS,
                tree,
                expected: expectedProof,
            })
        ).rejects.toThrow(/malformed memo/);
    });

    it('a tree that cannot read memos is a wiring bug, thrown before any query', async () => {
        const { getCommitmentMemo: _gone, ...tree } = honestTree();
        await expect(
            verifyPaymentProof(proofVector('pseudonym').proof, {
                address: ADDRESS,
                tree: tree as NoteTreeLookup,
                expected: expectedProof,
            })
        ).rejects.toThrow(TypeError);
    });
});
