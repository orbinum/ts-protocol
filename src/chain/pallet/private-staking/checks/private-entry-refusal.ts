import type { SubstrateClient } from '../../../substrate/client';
import {
    readIsPoolMember,
    readMinJoinBond,
    readPool,
    readPoolsConfig,
} from '../../nomination-pools/storage/reads';
import { privateMemberAddress } from '../account';
import {
    readActiveEra,
    readEntryQueueFull,
    readMaxPointsToBalance,
    readMinPrivateEntry,
    readPrivatePool,
} from '../storage';
import type { PrivateEntryRefusal } from '../types';

/**
 * What the chain would refuse an entry of `amount` into pool `poolId` with, or null,
 * checked before proving: the pool open to private members and to new members, not
 * slashed past `MaxPointsToBalance`, the private minimum, for its first private member
 * the pool's join minimum and member limits, and room in this era's entries.
 */
export async function privateEntryRefusal(
    substrate: SubstrateClient,
    poolId: number,
    amount: bigint
): Promise<PrivateEntryRefusal | null> {
    const [privatePool, pool, minEntry, maxPointsToBalance] = await Promise.all([
        readPrivatePool(substrate, poolId),
        readPool(substrate, poolId),
        readMinPrivateEntry(substrate),
        readMaxPointsToBalance(substrate),
    ]);
    if (!pool) return 'NoSuchPool';
    if (!privatePool?.enabled || privatePool.windDown) return 'NotPrivate';
    if (pool.state !== 'Open') return 'PoolNotOpen';
    if (
        pool.points > 0n &&
        (pool.balance === 0n || pool.points / pool.balance >= BigInt(maxPointsToBalance))
    ) {
        return 'PoolSlashed';
    }
    if (amount < minEntry) return 'BelowMinimum';
    if (!(await readIsPoolMember(substrate, privateMemberAddress(poolId)))) {
        const [minJoinBond, config] = await Promise.all([
            readMinJoinBond(substrate),
            readPoolsConfig(substrate),
        ]);
        if (amount < minJoinBond) return 'BelowMinimum';
        const perPool = config.maxPoolMembersPerPool;
        const total = config.maxPoolMembers;
        if (
            (perPool !== null && pool.memberCount >= perPool) ||
            (total !== null && config.memberCount >= total)
        ) {
            return 'TooManyMembers';
        }
    }
    const era = await readActiveEra(substrate);
    return (await readEntryQueueFull(substrate, poolId, era)) ? 'QueueFull' : null;
}
