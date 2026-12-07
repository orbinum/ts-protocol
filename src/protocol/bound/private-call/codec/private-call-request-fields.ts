import type { PrivateCallRequest } from '../types';

/**
 * The request with the runtime's field names: `bytes` renders the fixed-size byte
 * arrays (the keys) and `address` the 20-byte account and step targets; calldata
 * stays bytes.
 */
export function privateCallRequestFields<K, A>(
    request: PrivateCallRequest,
    bytes: (bytes: Uint8Array) => K,
    address: (hex: string) => A
) {
    return {
        account: address(request.account.toLowerCase()),
        deadline: request.deadline,
        gas_limit: request.gasLimit,
        steps: request.steps.map((step) => ({
            target: address(step.target.toLowerCase()),
            input: step.input,
            value: step.value,
        })),
        min_return: request.minReturn,
        owner_pk: bytes(request.ownerPk),
        blinding: bytes(request.blinding),
    };
}
