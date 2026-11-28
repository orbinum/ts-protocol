import type { PlanckString } from '../../values';
import type { OrbinumPrivateCallStep } from './orbinum-private-call-step';

/**
 * `orbinum_privateCall`: contract calls paid from the account's shielded balance, which
 * no one can tie to the account. The wallet spends a note of `amount` (at least the
 * steps' values combined) to the executor, which makes each step in order (1 to 8,
 * `PRIVATE_CALL_MAX_STEPS`, each with at most 16 KiB of calldata); whatever the executor
 * holds afterwards comes back as a new private note. If a step fails, or less than
 * `minReturn` comes back, every step is undone and `amount` comes back, but the fee is
 * paid either way, so the wallet simulates the steps before the user approves. The
 * wallet chooses the note, the gas, the fee and the deadline.
 */
export interface OrbinumPrivateCallParams {
    steps: OrbinumPrivateCallStep[];
    amount: PlanckString;
    minReturn: PlanckString;
}
