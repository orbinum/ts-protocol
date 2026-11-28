import type { FieldKey } from '../../fields';
import type { PrivateCallTerms } from './private-call-terms';

/**
 * A private call (`evm::private_call::Request`): the executor makes each step's call,
 * then everything it holds is minted as one note to `ownerPk`/`blinding`, what came
 * back, or the whole spend when a step fails or less than `minReturn` came back.
 */
export interface PrivateCallRequest extends PrivateCallTerms {
    ownerPk: FieldKey;
    blinding: FieldKey;
}
