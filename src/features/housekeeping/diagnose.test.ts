/*
 * Copyright (C) Contributors to the Suwayomi project
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import assert from 'node:assert/strict';
import { diagnose, type Entry } from '@/features/housekeeping/diagnose.ts';

function entry(id: number, title: string): Entry {
    return { id, title, categories: { nodes: [{ id: 1 }] }, chapters: { totalCount: 2 }, hasDuplicateChapters: false };
}
assert.deepEqual(diagnose([]), { titles: [], chapters: [], empty: [], uncategorized: [] });
const names = [
    'Été!',
    'été',
    'ＡＢＣ',
    'abc',
    '東京',
    '東京',
    '漫画',
    '漫画',
    '서울',
    '서울',
    '!!!',
    '...',
    'Tokyo 2',
    'Tokyo 3',
];
const report = diagnose(names.map((title, id) => entry(id, title)));
assert.deepEqual(
    report.titles.map((group) => group.map((item) => item.id)),
    [
        [0, 1],
        [2, 3],
        [4, 5],
        [6, 7],
        [8, 9],
    ],
);
for (const size of [100, 1000, 10000]) {
    const rows = Array.from({ length: size }, (_, id) => entry(id, `Series ${id}`));
    rows[size - 1].title = 'Series 0';
    rows[5].hasDuplicateChapters = true;
    rows[4].categories.nodes = [];
    rows[4].chapters.totalCount = 0;
    const result = diagnose(rows);
    assert.deepEqual(result.titles, [[rows[0], rows[size - 1]]]);
    assert.deepEqual(result.chapters, [[rows[5]]]);
    assert.deepEqual(result.empty, [[rows[4]]]);
    assert.deepEqual(result.uncategorized, [[rows[4]]]);
}
