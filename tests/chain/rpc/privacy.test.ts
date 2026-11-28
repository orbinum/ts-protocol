import { describe, expect, it, vi } from 'vitest';
import { PrivacyModule } from '../../../src/chain/rpc';
import type { SubstrateClient } from '../../../src/chain/substrate/client';
import { BN254_R, bigintTo32Le, toHex } from '../../../src/foundation';
import { hashPair, MERKLE_DEPTH, zeroHash } from '../../../src/protocol';

/**
 * Tests for `PrivacyModule`: `getMerkleRoot`, `getMerkleProof`, `getNullifierStatus`,
 * `getPoolStats`, `getMerkleProofByCommitment` and `getSubtreeRoots`, each node answer
 * checked before it is believed.
 */
const le = (v: bigint) => toHex(bigintTo32Le(v));
const LEAVES = [11n, 22n, 33n, 44n];
const nodeProof = (local: number) => {
    const layers: bigint[][] = [LEAVES];
    for (let l = 0; l < MERKLE_DEPTH; l++) {
        const cur = layers[l]!;
        const next: bigint[] = [];
        for (let i = 0; i < cur.length; i += 2)
            next.push(hashPair(cur[i]!, cur[i + 1] ?? zeroHash(l)));
        layers.push(next);
    }
    return {
        root: le(layers[MERKLE_DEPTH]![0]!),
        path: Array.from({ length: MERKLE_DEPTH }, (_, l) =>
            le(layers[l]![(local >> l) ^ 1] ?? zeroHash(l))
        ),
        leaf_index: local,
        tree_depth: MERKLE_DEPTH,
    };
};
const camel = (raw: ReturnType<typeof nodeProof>) => ({
    path: raw.path,
    leafIndex: raw.leaf_index,
    treeDepth: raw.tree_depth,
    root: raw.root,
});
function makeSubstrate(responses: Record<string, unknown>): SubstrateClient {
    return {
        request: vi.fn(async (method: string, _params: unknown[]) => {
            if (method in responses) return responses[method];
            throw new Error(`Unexpected RPC method: ${method}`);
        }),
    } as unknown as SubstrateClient;
}

describe('PrivacyModule.getMerkleRoot', () => {
    it('calls the rpc-v2 merkle root endpoint', async () => {
        const substrate = makeSubstrate({ privacy_getMerkleRoot: '0xroot' });
        const root = await new PrivacyModule(substrate).getMerkleRoot();
        expect(root).toBe('0xroot');
        expect(substrate.request).toHaveBeenCalledWith('privacy_getMerkleRoot', []);
    });
});

describe('PrivacyModule.getMerkleProof', () => {
    it('maps the snake_case answer, sending the index as is', async () => {
        const substrate = makeSubstrate({ privacy_getMerkleProof: nodeProof(3) });
        expect(await new PrivacyModule(substrate).getMerkleProof(3)).toEqual(camel(nodeProof(3)));
        expect(substrate.request).toHaveBeenCalledWith('privacy_getMerkleProof', [3]);
    });

    it('maps tree_id, and leaves it undefined against a pre-forest node', async () => {
        const withTree = makeSubstrate({ privacy_getMerkleProof: { ...nodeProof(3), tree_id: 0 } });
        expect((await new PrivacyModule(withTree).getMerkleProof(3)).treeId).toBe(0);
        const without = makeSubstrate({ privacy_getMerkleProof: nodeProof(3) });
        expect((await new PrivacyModule(without).getMerkleProof(3)).treeId).toBeUndefined();
    });

    it.each([
        ['no proof', null],
        ['another leaf', nodeProof(2)],
        ['a tree id that is not the leaf’s', { ...nodeProof(3), tree_id: 1 }],
        ['another depth', { ...nodeProof(3), tree_depth: 32 }],
        ['a short path', { ...nodeProof(3), path: nodeProof(3).path.slice(1) }],
        ['a short sibling', { ...nodeProof(3), path: ['0xaa', ...nodeProof(3).path.slice(1)] }],
        [
            'a sibling past r',
            { ...nodeProof(3), path: [le(BN254_R), ...nodeProof(3).path.slice(1)] },
        ],
        ['a malformed root', { ...nodeProof(3), root: '0xr' }],
        ['a negative index', { ...nodeProof(3), leaf_index: -1 }],
    ])('refuses %s', async (_case, answer) => {
        const substrate = makeSubstrate({ privacy_getMerkleProof: answer });
        await expect(new PrivacyModule(substrate).getMerkleProof(3)).rejects.toThrow(
            /merkle proof/
        );
    });
});

describe('PrivacyModule.getNullifierStatus', () => {
    it('maps snake_case response to camelCase shape', async () => {
        const substrate = makeSubstrate({
            privacy_getNullifierStatus: { nullifier: '0xDEAD', is_spent: true },
        });
        const status = await new PrivacyModule(substrate).getNullifierStatus('0xdead');
        expect(status).toEqual({ nullifier: '0xDEAD', isSpent: true });
        expect(substrate.request).toHaveBeenCalledWith('privacy_getNullifierStatus', ['0xdead']);
    });

    it.each([
        ['a non-boolean is_spent', { nullifier: '0xdead', is_spent: 'false' }],
        ['no is_spent', { nullifier: '0xdead' }],
        ['another nullifier', { nullifier: '0xbeef', is_spent: false }],
        ['nothing', null],
    ])('refuses %s', async (_case, answer) => {
        const substrate = makeSubstrate({ privacy_getNullifierStatus: answer });
        await expect(new PrivacyModule(substrate).getNullifierStatus('0xdead')).rejects.toThrow(
            /nullifier status/
        );
    });
});

describe('PrivacyModule.getPoolStats', () => {
    it('preserves u128 values as decimal strings and maps balances', async () => {
        const substrate = makeSubstrate({
            privacy_getPoolStats: {
                merkle_root: '0xroot',
                commitment_count: 12,
                nullifier_count: 7,
                total_balance: '1000000000000000000',
                asset_balances: [
                    { asset_id: 0, balance: '900000000000000000' },
                    { asset_id: 1, balance: 1000 },
                ],
                tree_depth: 20,
            },
        });
        const stats = await new PrivacyModule(substrate).getPoolStats();
        expect(stats).toEqual({
            merkleRoot: '0xroot',
            commitmentCount: 12,
            nullifierCount: 7,
            totalBalance: '1000000000000000000',
            assetBalances: [
                { assetId: 0, balance: '900000000000000000' },
                { assetId: 1, balance: '1000' },
            ],
            treeDepth: 20,
        });
        expect(substrate.request).toHaveBeenCalledWith('privacy_getPoolStats', []);
    });

    it('exposes nullifierCount for active-notes estimation', async () => {
        const substrate = makeSubstrate({
            privacy_getPoolStats: {
                merkle_root: '0xroot',
                commitment_count: 20,
                nullifier_count: 8,
                total_balance: 0,
                asset_balances: [],
                tree_depth: 20,
            },
        });
        const stats = await new PrivacyModule(substrate).getPoolStats();
        expect(stats.nullifierCount).toBe(8);
        expect(stats.commitmentCount - stats.nullifierCount).toBe(12);
    });

    it('still reports the counts when the node omits the balance fields', async () => {
        const substrate = makeSubstrate({
            privacy_getPoolStats: {
                merkle_root: '0xroot',
                commitment_count: 12,
                nullifier_count: 7,
                tree_depth: 20,
            },
        });

        const stats = await new PrivacyModule(substrate).getPoolStats();

        expect(stats.commitmentCount).toBe(12);
        expect(stats.totalBalance).toBe('0');
        expect(stats.assetBalances).toEqual([]);
    });
});

describe('PrivacyModule.getMerkleProofByCommitment', () => {
    it('takes root and path from the one atomic endpoint, checked against the commitment', async () => {
        const substrate = makeSubstrate({ privacy_getMerkleProofByCommitment: nodeProof(2) });
        const proof = await new PrivacyModule(substrate).getMerkleProofByCommitment(le(33n));
        expect(proof).toEqual(camel(nodeProof(2)));
        expect(substrate.request).toHaveBeenCalledWith('privacy_getMerkleProofByCommitment', [
            le(33n),
        ]);
        expect(substrate.request).not.toHaveBeenCalledWith('privacy_getMerkleRoot', []);
    });

    it('refuses a path that does not take the commitment to the root', async () => {
        const substrate = makeSubstrate({ privacy_getMerkleProofByCommitment: nodeProof(1) });
        await expect(
            new PrivacyModule(substrate).getMerkleProofByCommitment(le(33n))
        ).rejects.toThrow(/does not take the commitment/);
    });

    it('refuses a commitment that is not 32-byte hex before asking', async () => {
        const substrate = makeSubstrate({});
        await expect(
            new PrivacyModule(substrate).getMerkleProofByCommitment('0x01')
        ).rejects.toThrow(TypeError);
        expect(substrate.request).not.toHaveBeenCalled();
    });
});

describe('PrivacyModule.getSubtreeRoots', () => {
    const root = (b: string) => '0x' + b.repeat(31) + '00';
    const raw = {
        tree_id: 1,
        level: 6,
        tree_leaves: 130,
        sealed: false,
        root: root('09'),
        start: 0,
        roots: [root('0a'), root('0b'), root('0c')],
    };

    it('maps the response and passes tree, start and count', async () => {
        const substrate = makeSubstrate({ privacy_getSubtreeRoots: raw });
        const page = await new PrivacyModule(substrate).getSubtreeRoots(1, 0, 4096);
        expect(page).toEqual({
            treeId: 1,
            level: 6,
            treeLeaves: 130,
            sealed: false,
            root: root('09'),
            start: 0,
            roots: [root('0a'), root('0b'), root('0c')],
        });
        expect(substrate.request).toHaveBeenCalledWith('privacy_getSubtreeRoots', [1, 0, 4096]);
    });

    it('refuses a response that does not answer the request', async () => {
        const substrate = makeSubstrate({ privacy_getSubtreeRoots: { ...raw, start: 7 } });
        await expect(new PrivacyModule(substrate).getSubtreeRoots(1, 0, 4096)).rejects.toThrow(
            /invalid subtree roots/
        );
    });

    it('retries a busy node', async () => {
        let calls = 0;
        const substrate = {
            request: vi.fn(async () => {
                if (++calls < 2)
                    throw Object.assign(new Error('Merkle proof queue is full'), { code: -32009 });
                return raw;
            }),
        } as unknown as SubstrateClient;
        await new PrivacyModule(substrate).getSubtreeRoots(1, 0, 4096);
        expect(calls).toBe(2);
    });
});

describe('PrivacyModule — a busy node', () => {
    it('retries the proof by commitment until the node has room', async () => {
        let calls = 0;
        const substrate = {
            request: vi.fn(async () => {
                if (++calls < 3)
                    throw Object.assign(new Error('Merkle proof queue is full'), { code: -32009 });
                return { ...nodeProof(1), tree_id: 0 };
            }),
        } as unknown as SubstrateClient;
        const proof = await new PrivacyModule(substrate).getMerkleProofByCommitment(le(22n));
        expect(proof.leafIndex).toBe(1);
        expect(calls).toBe(3);
    });

    it('does not retry a missing commitment', async () => {
        const substrate = {
            request: vi.fn(async () => {
                throw new Error('commitment not found');
            }),
        } as unknown as SubstrateClient;
        await expect(
            new PrivacyModule(substrate).getMerkleProofByCommitment(le(22n))
        ).rejects.toThrow('not found');
        expect(substrate.request).toHaveBeenCalledTimes(1);
    });
});
