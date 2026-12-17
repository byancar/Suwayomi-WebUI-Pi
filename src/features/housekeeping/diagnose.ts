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
    categories: { nodes: { id: number }[] };
    chapters: { totalCount: number };
    hasDuplicateChapters: boolean;
};

export function diagnose(entries: Entry[]) {
    const groups = new Map<string, Entry[]>();
    for (const entry of entries) {
        const key = enhancedCleanup(entry.title);
        if (!key) {
            continue;
        }
        const group = groups.get(key) ?? [];
        group.push(entry);
        groups.set(key, group);
    }
    return {
        titles: Array.from(groups.values()).filter((group) => group.length > 1),
        chapters: entries.filter((entry) => entry.hasDuplicateChapters).map((entry) => [entry]),
        empty: entries.filter((entry) => !entry.chapters.totalCount).map((entry) => [entry]),
        uncategorized: entries.filter((entry) => !entry.categories.nodes.length).map((entry) => [entry]),
    };
}
export type Report = ReturnType<typeof diagnose>;
