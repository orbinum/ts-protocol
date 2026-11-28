import type { ReceivedPayment } from '../../read';

/**
 * A payment as `verifyPayment` vouches for it: the slip's own `txHash` and leaf index
 * left out, since anyone who paid once could reseal the slip with others. A payment
 * is its `commitmentHex`.
 */
export type VerifiedPayment = Omit<ReceivedPayment, 'txHash' | 'leafIndex'>;
