import { bigintTo32Le } from '../../../../../foundation/encoding';
import { SOURCE_PK_LAYOUT } from './source-pk-layout';

/** The packed viewing key an address claim names, from its sign and the memo's y. */
export function claimedViewingKey(viewingKeySign: 0n | 1n, viewingKeyY: bigint): Uint8Array {
    return bigintTo32Le((viewingKeySign << 255n) | (viewingKeyY & SOURCE_PK_LAYOUT.yMask));
}
