/*
 * Copyright (C) Contributors to the Suwayomi project
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import assert from 'node:assert/strict';
import { chapterGaps, diagnose, type Entry } from '@/features/housekeeping/diagnose.ts';

function entry(id: number, title: string): Entry {
    return {
        id,
        title,
        author: 'Author',
        genre: ['Drama'],
        source: { id: '1' },
        thumbnailUrl: 'cover',
        unreadCount: 1,
        lastReadChapter: null,
        categories: { nodes: [{ id: 1 }] },
        chapters: { totalCount: 2 },
        hasDuplicateChapters: false,
    };
}

assert.ok(Object.values(diagnose([])).every((groups) => !groups.length));
assert.deepEqual(chapterGaps([-1, 0, 1, 2, 2, 2.5, 4, 9]), ['3', '[5 - 8]']);
assert.deepEqual(chapterGaps([10, 11, 11]), []);
const old = { ...entry(1, 'Cafe noir'), lastReadChapter: { lastReadAt: '86400' } };
const fresh = { ...entry(2, 'Caf\u00e9Noir'), unreadCount: 2, source: null, author: null, thumbnailUrl: null };
const insights = diagnose([old, fresh], 90, 91 * 86400000);
assert.deepEqual(insights.similar, [[old, fresh]]);
assert.deepEqual(insights.paused, [[old]]);
assert.deepEqual(insights.never, [[fresh]]);
assert.deepEqual(insights.metadata, [[fresh]]);
assert.deepEqual(insights.missingSource, [[fresh]]);
assert.deepEqual(insights.missingCover, [[fresh]]);
assert.deepEqual(diagnose([old], 180, 91 * 86400000).paused, []);
assert.deepEqual(diagnose([{ ...old, unreadCount: 0 }], 30, 91 * 86400000).paused, []);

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
