import { SENDER_PSEUDONYM_MAX } from './sender-pseudonym-max';

const PSEUDONYM_PATTERN = new RegExp(`^[A-Za-z0-9]{1,${SENDER_PSEUDONYM_MAX}}$`);

/** Whether `name` is a pseudonym a payment can carry: 1–24 ASCII letters or digits. */
export function isValidSenderPseudonym(name: unknown): name is string {
    return typeof name === 'string' && PSEUDONYM_PATTERN.test(name);
}
