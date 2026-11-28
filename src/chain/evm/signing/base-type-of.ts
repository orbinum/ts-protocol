/** An EIP-712 array type's element type, recursively: `T[]` and `T[3]` give `T`. */
export function baseTypeOf(type: string): string {
    return type.replace(/(\[\d*\])+$/, '');
}
