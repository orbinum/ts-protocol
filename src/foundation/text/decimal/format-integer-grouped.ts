/**
 * An integer part grouped in thousands with commas, whatever the runtime locale, so
 * every amount reads the same and matches what an amount input accepts back.
 */
export function formatIntegerGrouped(intPart: string): string {
    return (intPart || '0').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}
