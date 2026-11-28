import { getSs58AddressInfo } from 'polkadot-api';
import { getTxCreatorFromPjs } from 'polkadot-api/pjs-signer';
import type { SignRaw } from 'polkadot-api/pjs-signer';
import { fromHex, toHex } from '../../../../foundation';
import type { SignEd25519 } from './sign-ed25519';
import { textSignPayload } from './text-sign-payload';

type Ed25519TextSigner = ReturnType<typeof getTxCreatorFromPjs>;

/**
 * The `SubstrateSigner` of an ed25519 account. polkadot-api's pjs creator does the rest
 * (nonce, mortality, tip, fee estimation, assembling the extrinsic), and the signature
 * it gets back becomes the extrinsic's signature byte for byte, tag included. It is
 * built per transaction so its `signPayload` names calls from that transaction's
 * runtime metadata. Pass `expectedGenesis` to refuse, unsigned, a transaction a node
 * built for another chain.
 */
export function getEd25519TextSigner(
    address: string,
    sign: SignEd25519,
    options: { expectedGenesis?: string } = {}
): Ed25519TextSigner {
    const info = getSs58AddressInfo(address);
    if (!info.isValid) throw new Error(`Not an SS58 address: ${address}`);
    const { publicKey } = info;
    const signRaw: SignRaw = async ({ data }) => ({
        id: 0,
        signature: toHex(await sign(fromHex(data))),
    });
    const creator = (...args: Parameters<Ed25519TextSigner>) =>
        getTxCreatorFromPjs(
            address,
            textSignPayload(args[0].context.metadata, publicKey, sign, options.expectedGenesis),
            signRaw,
            'ed25519'
        )(...args);
    return Object.assign(creator, { publicKey, signBytes: sign }) as Ed25519TextSigner;
}
