import type { PaymentSender } from '../../note';

/**
 * A payment read from its slip: the received note's `commitmentHex` (its identity,
 * canonical lowercase), `value` and `assetId`, its declared `sender`, and the slip's
 * own `leafIndex` and `txHash`, informational and NOT checked: never key an order on
 * them.
 */
export interface ReceivedPayment {
    commitmentHex: string;
    value: bigint;
    assetId: bigint;
    leafIndex?: number;
    txHash?: string;
    sender: PaymentSender;
}
