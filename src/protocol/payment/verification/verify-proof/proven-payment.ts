import type { ReceivedPayment } from '../read';

/** A payment as its proof shows it: only what the verification checked. */
export type ProvenPayment = Omit<ReceivedPayment, 'leafIndex' | 'txHash'>;
