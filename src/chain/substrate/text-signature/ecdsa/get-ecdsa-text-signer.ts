import { getTxCreatorFromPjs } from 'polkadot-api/pjs-signer';
import type { SignRaw } from 'polkadot-api/pjs-signer';
import { evmToSubstrate, fromHex } from '../../../../foundation';
import { ecdsaTextSignPayload } from './ecdsa-text-sign-payload';
import type { PersonalSign } from './personal-sign';

type EcdsaTextSigner = ReturnType<typeof getTxCreatorFromPjs>;

const EVM_ADDRESS = /^0x[0-9a-fA-F]{40}$/;

/**
 * The `SubstrateSigner` of an EVM account, for the Substrate account its address maps
 * to; polkadot-api's pjs creator does the rest (nonce, mortality, fee estimation). Its
 * `signBytes` (pjs `signRaw`) has the wallet sign arbitrary bytes with `personal_sign`:
 * the raw primitive, so bytes that are a transaction text sign that transaction, and
 * it must only be handed bytes the person has seen.
 */
export function getEcdsaTextSigner(evmAddress: string, sign: PersonalSign): EcdsaTextSigner {
    if (!EVM_ADDRESS.test(evmAddress)) throw new Error(`Not a 0x EVM address: ${evmAddress}`);
    const address = evmToSubstrate(evmAddress);
    if (!address) throw new Error(`Not an EVM address: ${evmAddress}`);
    const signRaw: SignRaw = async ({ data }) => ({ id: 0, signature: await sign(fromHex(data)) });
    const creator = (...args: Parameters<EcdsaTextSigner>) =>
        getTxCreatorFromPjs(
            address,
            ecdsaTextSignPayload(args[0].context.metadata, evmAddress, sign),
            signRaw,
            'ecdsa'
        )(...args);
    const signer = getTxCreatorFromPjs(
        address,
        async () => ({ signature: '0x' }),
        signRaw,
        'ecdsa'
    );
    return Object.assign(creator, {
        publicKey: signer.publicKey,
        signBytes: signer.signBytes,
    }) as EcdsaTextSigner;
}
