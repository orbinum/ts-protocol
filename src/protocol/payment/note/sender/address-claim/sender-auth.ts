/**
 * The two static secrets that authenticate an address claim: `viewing`,
 * `ECDH(sender ivk, recipient ivk)`, binding the viewing key, and `owner`,
 * `ECDH(sender spending key, recipient ivk)`, binding the owner key.
 */
export interface SenderAuth {
    viewing: Uint8Array;
    owner: Uint8Array;
}
