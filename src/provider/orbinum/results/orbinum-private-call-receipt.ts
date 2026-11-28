import type { HexString, PlanckString } from '../../values';

/**
 * A private call, landed: the chain's `PrivateCall.Executed` outcome. `success`: every
 * step ran and at least `minReturn` came back; `gasUsed`: decimal, the fee having
 * covered the whole gas limit regardless; `returned`: what came back as a private note,
 * the calls' return, or `amount` on failure.
 */
export interface OrbinumPrivateCallReceipt {
    txHash: HexString;
    success: boolean;
    gasUsed: string;
    returned: PlanckString;
}
