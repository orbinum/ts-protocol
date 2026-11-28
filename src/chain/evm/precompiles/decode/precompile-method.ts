/**
 * Which operation a precompile call performs: a shield through the shielded pool, or
 * an ORB transfer to an AccountId32 through Balances. Named rather than left to the
 * caller to derive from `fnSig`.
 */
export type PrecompileMethod = 'shield' | 'transfer' | 'transferKeepAlive';
