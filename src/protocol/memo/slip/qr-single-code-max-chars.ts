/**
 * Characters a single QR code holds at error-correction level M. Not enforced here:
 * it is the bound a test checks the wire format against, since a slip that outgrows
 * a QR stops being scannable without any error naming why.
 */
export const QR_SINGLE_CODE_MAX_CHARS = 1800;
