import { PRIVATE_CALL_EXECUTOR } from './private-call-executor';

/** The executor's account, the bound spend's recipient: its address and 12 zero bytes. */
export const PRIVATE_CALL_EXECUTOR_ACCOUNT_ID = PRIVATE_CALL_EXECUTOR + '00'.repeat(12);
