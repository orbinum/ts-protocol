import type { PlanckString } from '../../values';

/**
 * `orbinum_privateTransfer`: a private payment of `value` (more than zero) to the
 * recipient's `orbpriv3:` address, from the account's shielded balance. Nothing on chain
 * links it to the payer; the dapp gets a payment proof instead. Any origin may ask,
 * connected or not: a site not connected, or connected privately, learns nothing about
 * who paid. The user, never the site, chooses what the recipient is told about the
 * sender when approving: nothing (the default) or a pseudonym, not the `orbpriv3:`
 * address (a merchant checks the proof with its public address alone, which cannot
 * prove a sender named by address); a site that wants the payer's private address asks
 * for the `privacy` permission instead.
 */
export interface OrbinumPrivateTransferParams {
    to: string;
    value: PlanckString;
}
