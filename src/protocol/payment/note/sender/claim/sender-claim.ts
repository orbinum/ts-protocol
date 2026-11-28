/** What a note's `sourcePk` claims. An address claim is not verified by reading it. */
export type SenderClaim =
    | { kind: 'anonymous' }
    | { kind: 'pseudonym'; name: string }
    | { kind: 'address'; ownerPk: bigint; viewingKeySign: 0n | 1n };
