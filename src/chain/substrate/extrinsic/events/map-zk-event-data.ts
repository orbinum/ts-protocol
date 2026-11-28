import type { FieldGet } from '../field-get';
import { eventGetter } from './event-getter';
import {
    balancesEvents,
    evmEvents,
    operationalEvents,
    shieldedPoolEvents,
    systemEvents,
    zkVerifierEvents,
} from './groups';

const GROUPS: Array<
    (e: string, get: FieldGet, section?: string) => Record<string, unknown> | null
> = [
    shieldedPoolEvents,
    zkVerifierEvents,
    evmEvents,
    systemEvents,
    balancesEvents,
    operationalEvents,
];

/**
 * An event's raw data under the field names its pallet declares, for the
 * shielded-pool, zk-verifier, EVM, Ethereum, System, Balances, Sudo, GRANDPA and
 * transaction-payment events; the data as given for any other. `method` is the event
 * name (e.g. `shielded`); `section`, its pallet when known, tells apart two pallets
 * declaring the same name (`Executed`).
 */
export function mapZkEventData(
    method: string,
    data: Record<string, unknown>,
    section?: string
): Record<string, unknown> {
    const event = method.toLowerCase().replace(/_/g, '');
    const get = eventGetter(data);
    for (const group of GROUPS) {
        const mapped = group(event, get, section);
        if (mapped) return mapped;
    }
    return data;
}
