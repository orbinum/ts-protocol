import { atob } from './atob';

/**
 * Installs `atob` when the runtime lacks it; returns whether it was missing. Also run
 * once when this module loads, so it is in place before any module imported after it
 * evaluates.
 */
export function installAtob(): boolean {
    const scope = globalThis as { atob?: (input: string) => string };
    if (typeof scope.atob === 'function') return false;
    scope.atob = atob;
    return true;
}

installAtob();
