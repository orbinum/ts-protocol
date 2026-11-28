/**
 * Function selectors of the `ShieldedPoolPrecompile` (0x0801, source
 * frame/evm/precompile/shielded-pool/src/lib.rs): `SHIELD` is
 * `shield(uint32,bytes32,bytes,bytes,uint32)`, `0xf25897e0`, payable, the amount
 * being `msg.value`.
 */
export const SP_SEL = {
    SHIELD: new Uint8Array([0xf2, 0x58, 0x97, 0xe0]),
} as const;
