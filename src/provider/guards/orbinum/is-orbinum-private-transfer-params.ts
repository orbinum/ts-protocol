import type { OrbinumPrivateTransferParams } from '../../orbinum';
import { isPlanckString } from '../values';
import { isPrivacyAddressShape } from '../values';
import { isRecord } from '../values';

export function isOrbinumPrivateTransferParams(
    value: unknown
): value is OrbinumPrivateTransferParams {
    return (
        isRecord(value) &&
        isPrivacyAddressShape(value['to']) &&
        isPlanckString(value['value']) &&
        value['value'] !== '0'
    );
}
