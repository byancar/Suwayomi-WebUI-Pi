/*
 * Copyright (C) Contributors to the Suwayomi project
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import { enhancedCleanup } from '@/base/utils/Strings.ts';

export type Entry = {
    id: number;
    title: string;
    author: string | null;
    genre: string[];
    unreadCount: number;
    lastReadChapter: { lastReadAt: string } | null;
    source: { id: string } | null;
    thumbnailUrl: string | null;
    categories: { nodes: { id: number }[] };
    chapters: { totalCount: number };
    hasDuplicateChapters: boolean;
};

export function chapterGaps(numbers: number[]) {
    const sorted = [...new Set(numbers.filter((value) => Number.isSafeInteger(value) && value > 0))].sort(
        (a, b) => a - b,
    );
    const gaps: string[] = [];
    for (let i = 1; i < sorted.length; i += 1) {
        const start = sorted[i - 1] + 1;
        const end = sorted[i] - 1;
        if (start <= end) {
            gaps.push(start === end ? String(start) : `[${start} - ${end}]`);
        }
    }
    return gaps;
}

const readAt = (entry: Entry) => Number(entry.lastReadChapter?.lastReadAt ?? 0);

export function diagnose(entries: Entry[], days = 90, now = Date.now()) {
    const cutoff = now / 1000 - days * 86400;
    const variants = new Map<string, Entry[]>();
    const singles = (matches: (entry: Entry) => boolean) => entries.filter(matches).map((entry) => [entry]);

    const groups = new Map<string, Entry[]>();
    for (const entry of entries) {
        const key = enhancedCleanup(entry.title);
        if (!key) {
            continue;
        }
        const loose = key.normalize('NFD').replaceAll(/[\u0300-\u036f ]/gu, '');
        if (loose.length >= 4) {
            const candidates = variants.get(loose) ?? [];
            candidates.push(entry);
            variants.set(loose, candidates);
        }
        const group = groups.get(key) ?? [];
        group.push(entry);
        groups.set(key, group);
    }
    return {
        titles: Array.from(groups.values()).filter((group) => group.length > 1),
        similar: [...variants.values()].filter(
            (group) => new Set(group.map((entry) => enhancedCleanup(entry.title))).size > 1,
        ),
        never: singles(
            (entry) =>
                entry.chapters.totalCount > 0 && entry.unreadCount === entry.chapters.totalCount && !readAt(entry),
        ),
        paused: singles((entry) => entry.unreadCount > 0 && readAt(entry) > 0 && readAt(entry) <= cutoff),
        metadata: singles((entry) => !entry.author?.trim() || !entry.genre.length),
        missingSource: singles((entry) => !entry.source),
        missingCover: singles((entry) => !entry.thumbnailUrl),
        chapters: entries.filter((entry) => entry.hasDuplicateChapters).map((entry) => [entry]),
        empty: entries.filter((entry) => !entry.chapters.totalCount).map((entry) => [entry]),
        uncategorized: entries.filter((entry) => !entry.categories.nodes.length).map((entry) => [entry]),
    };
}
export type Report = ReturnType<typeof diagnose>;
