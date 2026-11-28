/** Who a payment came from, as reported: an address only once its claim verified. */
export type PaymentSender =
    | { kind: 'anonymous' }
    | { kind: 'pseudonym'; name: string }
    | { kind: 'address'; address: string };
