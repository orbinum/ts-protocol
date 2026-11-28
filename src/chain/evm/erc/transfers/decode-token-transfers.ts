import { decodeAbiAddressWord as addressOf, decodeAbiUint } from '../abi-words';
import { ERC_EVENT_TOPICS } from '../erc-event-topics';
import type { DecodedTokenTransfer } from './decoded-token-transfer';
import type { EvmLogLike } from './evm-log-like';

const words = (data: string): string[] => {
    const clean = data.startsWith('0x') ? data.slice(2) : data;
    const out: string[] = [];
    for (let i = 0; i + 64 <= clean.length; i += 64) out.push(clean.slice(i, i + 64));
    return out;
};

const word = (w: string | undefined) => (w === undefined ? null : BigInt(`0x${w}`));

/**
 * The token transfers one log records: one for `Transfer` (ERC-20 with 3 topics,
 * ERC-721 with 4) and `TransferSingle`, one per id for `TransferBatch`. Empty for any
 * other log, or a malformed one.
 */
export function decodeTokenTransfers(log: EvmLogLike): DecodedTokenTransfer[] {
    const token = log.address.toLowerCase();
    const [t0, t1, t2, t3] = log.topics.map((t) => t.toLowerCase());
    try {
        if (t0 === ERC_EVENT_TOPICS.Transfer && log.topics.length === 3) {
            const amount = decodeAbiUint(log.data);
            return [
                {
                    token,
                    standard: 'erc20',
                    from: addressOf(t1),
                    to: addressOf(t2),
                    amount,
                    tokenId: null,
                },
            ];
        }
        if (t0 === ERC_EVENT_TOPICS.Transfer && log.topics.length === 4) {
            return [
                {
                    token,
                    standard: 'erc721',
                    from: addressOf(t1),
                    to: addressOf(t2),
                    amount: 1n,
                    tokenId: decodeAbiUint(t3),
                },
            ];
        }
        if (log.topics.length !== 4) return [];
        const from = addressOf(t2);
        const to = addressOf(t3);
        const w = words(log.data);
        if (t0 === ERC_EVENT_TOPICS.TransferSingle) {
            const [id, value] = [word(w[0]), word(w[1])];
            if (id === null || value === null) return [];
            return [{ token, standard: 'erc1155', from, to, amount: value, tokenId: id }];
        }
        if (t0 === ERC_EVENT_TOPICS.TransferBatch) {
            if (w.length < 2) return [];
            const ids = Number(BigInt(`0x${w[0]}`)) / 32;
            const values = Number(BigInt(`0x${w[1]}`)) / 32;
            const count = Number(word(w[ids]) ?? -1n);
            if (count < 0 || count !== Number(word(w[values]) ?? -1n)) return [];
            return Array.from({ length: count }, (_, i) => ({
                token,
                standard: 'erc1155' as const,
                from,
                to,
                amount: word(w[values + 1 + i]) ?? 0n,
                tokenId: word(w[ids + 1 + i]) ?? 0n,
            }));
        }
    } catch {
        return [];
    }
    return [];
}
