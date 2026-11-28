import type { EthTransactionRequest } from '../../eip1193';
import { MAX_TRANSACTION_DATA_BYTES } from '../limits';
import { isEvmAddressShape, isHexData, isHexQuantity, isRecord } from '../values';

const QUANTITIES = [
    'value',
    'gas',
    'maxFeePerGas',
    'maxPriorityFeePerGas',
    'gasPrice',
    'nonce',
    'chainId',
] as const;

/**
 * `eth_sendTransaction`'s params: `[transaction]`, every field it carries well formed,
 * and `data` and `input` equal when both are given (two different calldatas would leave
 * the user approving one of them unknowingly).
 */
export function isEthSendTransactionParams(value: unknown): value is [EthTransactionRequest] {
    if (!Array.isArray(value) || value.length !== 1 || !isRecord(value[0])) return false;
    const tx = value[0];
    if (!isEvmAddressShape(tx['from'])) return false;
    if (tx['to'] !== undefined && tx['to'] !== null && !isEvmAddressShape(tx['to'])) return false;
    if (!QUANTITIES.every((key) => tx[key] === undefined || isHexQuantity(tx[key]))) return false;
    const { data, input } = tx;
    if (data !== undefined && !isHexData(data, MAX_TRANSACTION_DATA_BYTES)) return false;
    if (input !== undefined && !isHexData(input, MAX_TRANSACTION_DATA_BYTES)) return false;
    return data === undefined || input === undefined || data.toLowerCase() === input.toLowerCase();
}
