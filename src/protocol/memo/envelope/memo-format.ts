import { assertMemoSize } from './assert-memo-size';
import { dummyMemo } from './dummy-memo';

/** The memo boundary checks as one object: `validate` (`assertMemoSize`) and `dummy` (`dummyMemo`). */
export const MemoFormat = {
    validate: assertMemoSize,
    dummy: dummyMemo,
} as const;
