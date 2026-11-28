import { MAX_SLIP_ENVELOPE_SIZE } from '../layout';
import { PAYMENT_SLIP_SCHEME } from './payment-slip-scheme';

/** The longest `orbslip1:` string a maximum-size envelope encodes to; anything longer is refused unhashed. */
export const MAX_SLIP_TEXT_LENGTH =
    PAYMENT_SLIP_SCHEME.length + Math.ceil(((2 + MAX_SLIP_ENVELOPE_SIZE * 2) * 4) / 3) + 1 + 8;
