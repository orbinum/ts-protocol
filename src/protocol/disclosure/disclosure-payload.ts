/**
 * A disclosure key's JSON body: version `v` and the hex of the commitment `c`, value
 * `val`, asset `aid`, owner key `opk` and blinding `bld`.
 */
export interface DisclosurePayload {
    v: number;
    c: string;
    val: string;
    aid: string;
    opk: string;
    bld: string;
}
