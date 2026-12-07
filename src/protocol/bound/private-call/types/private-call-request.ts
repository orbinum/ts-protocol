import type { FieldKey } from '../../fields';
import type { PrivateCallTerms } from './private-call-terms';

/**
 * A private call (`evm::private_call::Request`): each step's call is made from
 * `account`, the call account (`0x`, 20 bytes) whose key signs it, then everything
 * the account holds in ORB is minted as one note to `ownerPk`/`blinding`: what came
 * back, or the whole spend when a step fails or less than `minReturn` came back.
 */
export interface PrivateCallRequest extends PrivateCallTerms {
    account: string;
    ownerPk: FieldKey;
    blinding: FieldKey;
}
