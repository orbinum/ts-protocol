import type { ProviderRpcErrorShape } from '../../errors';
import type { OrbinumAccount, OrbinumChainInfo, OrbinumPermissions } from '../results';

/** `window.orbinum`'s events and what each listener receives; `accountsChanged` is empty once the user disconnects the origin. */
export interface OrbinumEventMap {
    connect: OrbinumChainInfo;
    disconnect: ProviderRpcErrorShape;
    accountsChanged: OrbinumAccount[];
    chainChanged: OrbinumChainInfo;
    permissionsChanged: OrbinumPermissions;
}
