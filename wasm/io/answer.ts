import { handle } from '../handle';
import { MAX_INPUT } from './max-input';
import { readStdin } from './read-stdin';

/** The answer to the request on stdin: `handle`'s, or an error when the input is too large or not JSON. */
export function answer(): unknown {
    const bytes = readStdin();
    if (!bytes) return { error: `input larger than ${MAX_INPUT} bytes` };
    let input: unknown;
    try {
        input = JSON.parse(new TextDecoder().decode(bytes));
    } catch {
        return { error: 'input is not JSON' };
    }
    return handle(input);
}
