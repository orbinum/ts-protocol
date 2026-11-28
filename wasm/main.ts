import { installAtob } from './atob';
import { answer } from './io';

/**
 * `orbinum-verify.wasm`: a WASI command built with Javy. Reads one JSON request on
 * stdin and writes one JSON answer on stdout (`handle`). `./atob` is imported first and
 * by name: the modules after it need `atob` while they load, and a named import keeps
 * the package's `sideEffects: false` from dropping it.
 */
installAtob();
Javy.IO.writeSync(1, new TextEncoder().encode(`${JSON.stringify(answer())}\n`));
