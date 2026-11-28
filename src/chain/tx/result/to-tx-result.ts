import type { TxFinalizedPayload } from 'polkadot-api';
import type { TxResult } from '../../client/types';
import { feePaidFrom } from './fee-paid-from';
import { formatDispatchError } from './format-dispatch-error';

/** A finalized (or best-block) payload as a `TxResult`: hash, block, outcome, the fee paid and the error. */
export function toTxResult(payload: TxFinalizedPayload): TxResult {
    const base = {
        txHash: payload.txHash,
        blockHash: payload.block.hash,
        blockNumber: payload.block.number,
        ok: payload.ok,
    };
    const fee = feePaidFrom(payload);
    const paid = fee === null ? base : { ...base, fee };
    if (!payload.ok) {
        return { ...paid, error: formatDispatchError(payload.dispatchError) };
    }
    return paid;
}
