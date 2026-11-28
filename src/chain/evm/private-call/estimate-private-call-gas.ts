import { PRIVATE_CALL_MAX_GAS, privateCallIntrinsicGas } from '../../../protocol';
import type { PrivateCallStep } from '../../../protocol';
import type { RpcRequester } from '../../rpc';
import { callFromExecutor } from './call-from-executor';
import { errorMessage } from './error-message';
import type { PrivateCallStepGas } from './private-call-step-gas';

const leastGas = async (
    evm: RpcRequester,
    step: PrivateCallStep,
    amount: bigint
): Promise<PrivateCallStepGas> => {
    try {
        await callFromExecutor(evm, step, amount, PRIVATE_CALL_MAX_GAS);
    } catch (e) {
        return { ok: false, error: errorMessage(e) };
    }
    let low = privateCallIntrinsicGas([step]) - 1n;
    let high = PRIVATE_CALL_MAX_GAS;
    while (high - low > high / 64n) {
        const mid = (low + high) / 2n;
        try {
            await callFromExecutor(evm, step, amount, mid);
            high = mid;
        } catch {
            low = mid;
        }
    }
    return { ok: true, gas: high };
};

/**
 * The least gas each step succeeds with, called from the executor holding `amount`:
 * a search over `eth_call`'s gas (`low` always fails, below the intrinsic gas; `high`
 * succeeds), since `eth_estimateGas` takes no state override. The result is within
 * 1/64 above the least (a contract may need more as its gas runs low). Measure the
 * steps with the values they will send: a call that carries value costs more.
 * `privateCallGasLimit` turns the result into the call's gas limit.
 */
export async function estimatePrivateCallGas(
    evm: RpcRequester,
    steps: readonly PrivateCallStep[],
    amount: bigint
): Promise<PrivateCallStepGas[]> {
    return Promise.all(steps.map((step) => leastGas(evm, step, amount)));
}
