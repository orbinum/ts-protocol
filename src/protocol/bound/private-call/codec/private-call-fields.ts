import type { PrivateCallRequest } from '../types';

/**
 * The request with the runtime's field names: `key` renders the 32-byte keys and
 * `address` a step's 20-byte target; calldata stays bytes.
 */
export function privateCallFields<K, A>(
    call: PrivateCallRequest,
    key: (bytes: Uint8Array) => K,
    address: (hex: string) => A
) {
    return {
        deadline: call.deadline,
        gas_limit: call.gasLimit,
        steps: call.steps.map((step) => ({
            target: address(step.target.toLowerCase()),
            input: step.input,
            value: step.value,
        })),
        min_return: call.minReturn,
        owner_pk: key(call.ownerPk),
        blinding: key(call.blinding),
    };
}
