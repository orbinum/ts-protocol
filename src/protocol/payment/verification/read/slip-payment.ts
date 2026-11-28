import type { ReceivedPayment } from './received-payment';

/** A slip's payment together with the memo it carries, as lowercase hex. */
export interface SlipPayment {
    payment: ReceivedPayment;
    encryptedMemo: string;
}
