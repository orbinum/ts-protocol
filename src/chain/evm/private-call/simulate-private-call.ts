import type { PrivateCallStep } from '../../../protocol';
import type { RpcRequester } from '../../rpc';
import { callFromExecutor } from './call-from-executor';
import { errorMessage } from './error-message';
import type { PrivateCallStepResult } from './private-call-step-result';

/** Calls each step from the executor holding `amount`. */
export async function simulatePrivateCall(
    evm: RpcRequester,
    steps: readonly PrivateCallStep[],
    amount: bigint
): Promise<PrivateCallStepResult[]> {
    return Promise.all(
        steps.map(async (step): Promise<PrivateCallStepResult> => {
            try {
                return { ok: true, returnData: await callFromExecutor(evm, step, amount) };
            } catch (e) {
                return { ok: false, error: errorMessage(e) };
            }
        })
    );
}
