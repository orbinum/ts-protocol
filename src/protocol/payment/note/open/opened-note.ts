import type { PaymentSender } from '../sender';

/** What a consistent note says: its amount, its asset and who sent it. */
export interface OpenedNote {
    value: bigint;
    assetId: bigint;
    sender: PaymentSender;
}
