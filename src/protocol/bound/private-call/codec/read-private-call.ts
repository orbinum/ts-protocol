import { readBytes, readStruct } from '../../fields';
import type { PrivateCallAuthorized } from '../types';
import { readPrivateCallRequest } from './read-private-call-request';

/** The authorized call from its decoded form, or null; not checked. */
export function readPrivateCall(raw: unknown): PrivateCallAuthorized | null {
    const body = readStruct(raw);
    const request = readPrivateCallRequest(body['request']);
    const signature = readBytes(body['signature'], 65);
    return request && signature && { request, signature };
}
