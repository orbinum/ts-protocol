/**
 * Note disclosure: proving what one note holds without any power to spend it. An
 * `orbdisc:` key carries a commitment's plaintext preimage; whoever holds it can check
 * the note's value and asset, and nothing else. It proves knowledge of the preimage,
 * not ownership: the note's sender knows the same preimage.
 */
export { createNoteDisclosureKey } from './create-note-disclosure-key';
export { decodeNoteDisclosureKey } from './decode-note-disclosure-key';
export type { NoteDisclosure } from './note-disclosure';
export type { NoteDisclosureInput } from './note-disclosure-input';
