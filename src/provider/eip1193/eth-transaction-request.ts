import type { HexString } from '../values';

/**
 * The transaction a dapp hands `eth_sendTransaction`, quantities as hex (EIP-1474); the
 * wallet fills what is left out (nonce, gas, fees) and shows the result to the user
 * before signing. `from` must be the account this origin is connected with; `to` is
 * absent to deploy `data` as a contract; `input` is calldata as some libraries send it,
 * and must equal `data` when both are given; `gasPrice` (legacy pricing) is read as both
 * fee caps of a type-2 transaction.
 */
export interface EthTransactionRequest {
    from: HexString;
    to?: HexString;
    value?: HexString;
    data?: HexString;
    input?: HexString;
    gas?: HexString;
    maxFeePerGas?: HexString;
    maxPriorityFeePerGas?: HexString;
    gasPrice?: HexString;
    nonce?: HexString;
    chainId?: HexString;
}
