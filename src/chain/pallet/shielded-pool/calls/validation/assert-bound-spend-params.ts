import { assertBoundAction } from '../../../../../protocol';
import { NATIVE_ASSET_ID } from '../../constants';
import type { BoundSpendParams } from '../../types';
import { assertUnshieldParams } from './assert-unshield-params';

/**
 * `bound_spend`: an unshield's arguments, without a recipient (the action's executor),
 * and an action the runtime accepts (`assertBoundAction`). A private call spends ORB,
 * and its steps send no more than the amount.
 */
export function assertBoundSpendParams(params: BoundSpendParams, where: string): void {
    assertUnshieldParams({ ...params, recipientAddress: '' }, where);
    const { action } = params;
    if (action?.type === 'PrivateCall' && BigInt(params.assetId) !== NATIVE_ASSET_ID) {
        throw new Error(`${where}.assetId: a private call spends ORB (asset ${NATIVE_ASSET_ID})`);
    }
    assertBoundAction(action, `${where}.action`, params.amount);
}
