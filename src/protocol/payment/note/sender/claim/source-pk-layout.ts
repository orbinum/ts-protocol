const TAG_SHIFT = 254n;

/**
 * How `sourcePk` packs its claim: the form tag above bit `tagShift`, the body
 * (`bodyMask`) below it, the pseudonym and address tags, and `yMask`, a packed
 * viewing key without its sign bit.
 */
export const SOURCE_PK_LAYOUT = {
    tagShift: TAG_SHIFT,
    bodyMask: (1n << TAG_SHIFT) - 1n,
    tagPseudonym: 1n,
    tagAddress: 2n,
    yMask: (1n << 255n) - 1n,
} as const;
