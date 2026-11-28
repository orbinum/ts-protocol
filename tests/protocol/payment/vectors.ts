import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fromHex } from '../../../src';
import { decodePaymentProof } from '../../../src/protocol';
import type { PaymentViewingKey } from '../../../src/protocol';
import { openSlipPayment } from '../../../src/protocol/payment/verification/read';

/**
 * Reference vectors: real notes built the way a private transfer builds them
 * (stealth address, sealed memo, slip), with the answer of the wallet's own
 * `importPaymentSlip` for each. Regenerate them with the wallet, never by hand.
 */
export interface PaymentVector {
    name: string;
    slip: string;
    expected: null | {
        commitmentHex: string;
        value: string;
        assetId: string;
        leafIndex?: number;
        txHash?: string;
        senderAddress: string | null;
        sourcePk: string;
    };
}

const FILE: {
    recipient: { viewingSecretKey: string; ownerPk: string; viewingPublicKey: string };
    cases: PaymentVector[];
} = JSON.parse(
    readFileSync(join(import.meta.dirname, '../../vectors/payment-verification.json'), 'utf8')
);

export const VECTORS = FILE.cases;
export const KEY: PaymentViewingKey = {
    viewingSecretKey: fromHex(FILE.recipient.viewingSecretKey),
    ownerPk: BigInt(FILE.recipient.ownerPk),
};
export const RECIPIENT_IVK = fromHex(FILE.recipient.viewingPublicKey);
export const vector = (name: string): PaymentVector => {
    const found = VECTORS.find((v) => v.name === name);
    if (!found) throw new Error(`no vector ${name}`);
    return found;
};

export interface ProofVector {
    name: string;
    proof: string;
    expected: null | {
        value: string;
        assetId: string;
        sender: { kind: 'anonymous' } | { kind: 'pseudonym'; name: string };
    };
}

const PROOF_FILE: {
    recipient: { address: string; ownerPk: string; viewingSecretKey: string };
    otherAddress: string;
    cases: ProofVector[];
} = JSON.parse(readFileSync(join(import.meta.dirname, '../../vectors/payment-proof.json'), 'utf8'));

export const PROOF_VECTORS = PROOF_FILE.cases;
export const ADDRESS = PROOF_FILE.recipient.address;
export const OTHER_ADDRESS = PROOF_FILE.otherAddress;
export const ADDRESS_IVSK = fromHex(PROOF_FILE.recipient.viewingSecretKey);
export const proofVector = (name: string): ProofVector => {
    const found = PROOF_VECTORS.find((v) => v.name === name);
    if (!found) throw new Error(`no proof vector ${name}`);
    return found;
};

const CHAIN_MEMOS = new Map<string, string>([
    ...VECTORS.flatMap((v) => {
        const read = openSlipPayment(v.slip, KEY);
        return read ? [[read.payment.commitmentHex, read.encryptedMemo] as const] : [];
    }),
    ...PROOF_VECTORS.flatMap((v) => {
        const proof = decodePaymentProof(v.proof);
        return proof ? [[proof.commitmentHex.toLowerCase(), proof.encryptedMemo] as const] : [];
    }),
]);

/** The memo an honest chain stored with each vector's note: what `getCommitmentMemo` answers. */
export const chainMemo = async (commitmentHex: string): Promise<string | null> =>
    CHAIN_MEMOS.get(commitmentHex.toLowerCase()) ?? null;
