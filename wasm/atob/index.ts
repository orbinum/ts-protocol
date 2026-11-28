/**
 * `atob` for Javy's QuickJS, which has none: `poseidon-lite` decodes its round constants
 * from base64 with it when it loads. Node and browsers have their own; this is only in
 * the WASI module.
 */
export { atob } from './atob';
export { installAtob } from './install-atob';
