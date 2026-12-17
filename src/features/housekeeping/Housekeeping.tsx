/*
 * Copyright (C) Contributors to the Suwayomi project
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLingui } from '@lingui/react/macro';
import gql from 'graphql-tag';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Pagination from '@mui/material/Pagination';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { AppRoutes } from '@/base/AppRoute.constants.ts';
import { useAppTitle } from '@/features/navigation-bar/hooks/useAppTitle.ts';
import { requestManager } from '@/lib/requests/RequestManager.ts';
import { Mangas } from '@/features/manga/services/Mangas.ts';
import { MANGA_MIGRATION_FIELDS } from '@/lib/graphql/manga/MangaFragments.ts';
import type { MangaMigrationFieldsFragment } from '@/lib/graphql/generated/graphql.ts';
import { chapterGaps, type Entry, type Report } from '@/features/housekeeping/diagnose.ts';

const PAGE_SIZE = 250;
const RESULTS = 20;
const SCAN = gql`
    query HousekeepingScan($filter: MangaFilterInput, $first: Int!) {
        mangas(condition: { inLibrary: true }, filter: $filter, first: $first, order: [{ by: ID, byType: ASC }]) {
            nodes {
                id
                title
                author
                genre
                thumbnailUrl
                source {
                    id
                }
                unreadCount
                lastReadChapter {
                    lastReadAt
                }
                hasDuplicateChapters
                chapters {
                    totalCount
                }
                categories {
                    nodes {
                        id
                    }
                }
            }
        }
    }
`;

const COMPARE = gql`
    ${MANGA_MIGRATION_FIELDS}
    query HousekeepingCompare($filter: MangaFilterInput!) {
        mangas(condition: { inLibrary: true }, filter: $filter) {
            nodes {
                ...MANGA_MIGRATION_FIELDS
                source {
                    lang
                }
                chapters {
                    totalCount
                }
                unreadCount
                downloadCount
                bookmarkCount
            }
        }
    }
`;

type Detail = MangaMigrationFieldsFragment & {
    source: { lang: string } | null;
    chapters: { totalCount: number };
    unreadCount: number;
    downloadCount: number;
    bookmarkCount: number;
};

const NUMBERS = gql`
    query HousekeepingNumbers($id: Int!) {
        chapters(condition: { mangaId: $id }) {
            totalCount
            nodes {
                chapterNumber
            }
        }
    }
`;

function NumberCheck({ id }: { id: number }) {
    const { t } = useLingui();
    const [enabled, setEnabled] = useState(false);
    const { data, error, loading } = requestManager.useGetChapters<
        { chapters: { nodes: { chapterNumber: number }[]; totalCount: number } },
        { id: number }
    >(NUMBERS, { id }, { skip: !enabled, fetchPolicy: 'no-cache' });
    if (!enabled) {
        return <Button onClick={() => setEnabled(true)}>{t`Check chapter gaps`}</Button>;
    }
    if (loading) {
        return <LinearProgress />;
    }
    if (error || !data || data.chapters.nodes.length !== data.chapters.totalCount) {
        return <Alert severity="warning">{t`Could not check all chapters`}</Alert>;
    }
    const gaps = chapterGaps(data.chapters.nodes.map((chapter) => chapter.chapterNumber));
    return (
        <Typography variant="body2">
            {gaps.length ? t`Possible gaps in whole chapter numbers` : t`No gaps between whole chapter numbers`}{' '}
            {gaps.join(', ')}
        </Typography>
    );
}

function Comparison({ group }: { group: Entry[] }) {
    const { t } = useLingui();
    const [failed, setFailed] = useState(false);
    const { data, loading, error } = requestManager.useGetMangas<{ mangas: { nodes: Detail[] } }>(
        COMPARE,
        { filter: { id: { in: group.map((entry) => entry.id) } } },
        { fetchPolicy: 'network-only' },
    );
    if (loading) {
        return <LinearProgress />;
    }
    if (error || !data) {
        return <Alert severity="error">{t`Unable to load data`}</Alert>;
    }
    return (
        <Stack spacing={1}>
            {failed && <Alert severity="error">{t`Unable to start migration`}</Alert>}
            {data.mangas.nodes.length !== group.length && (
                <Alert severity="info">{t`Library changed. Scan again.`}</Alert>
            )}
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%, 240px),1fr))', gap: 1 }}>
                {data.mangas.nodes.map((manga) => (
                    <Paper variant="outlined" key={manga.id} sx={{ p: 2 }}>
                        <Typography variant="subtitle1">{manga.title}</Typography>
                        <Typography color="text.secondary">
                            {manga.source?.displayName ?? manga.sourceId} · {manga.source?.lang ?? '—'}
                        </Typography>
                        <Typography>
                            {t`Read`} {manga.chapters.totalCount - manga.unreadCount} / {manga.chapters.totalCount}
                        </Typography>
                        <Typography>
                            {t`Highest chapter`} {manga.highestNumberedChapter?.chapterNumber ?? '—'}
                        </Typography>
                        <Typography>
                            {t`Downloads`} {manga.downloadCount} · {t`Bookmarks`} {manga.bookmarkCount}
                        </Typography>
                        <NumberCheck id={manga.id} />
                        <Button component={Link} to={AppRoutes.manga.path(manga.id)}>{t`Open`}</Button>
                        <Button
                            onClick={() => Mangas.migrate([manga.id]).catch(() => setFailed(true))}
                        >{t`Migrate`}</Button>
                    </Paper>
                ))}
            </Box>
        </Stack>
    );
}

const keyFor = (key: keyof Report, group: Entry[]) => [key, ...group.map((item) => item.id)].join(':');

export function Housekeeping() {
    const { t } = useLingui();
    useAppTitle(t`Housekeeping`);
    const [days, setDays] = useState(90);
    const [ignored, setIgnored] = useState<string[]>([]);
    const labels = {
        similar: t`Similar titles (spacing or accents)`,
        never: t`No recorded reading progress`,
        paused: t`Unfinished reading inactive for at least ${days} days`,
        metadata: t`Missing author or genres`,
        missingSource: t`Missing source information`,
        missingCover: t`Missing cover URL`,
        titles: t`Duplicate title groups`,
        chapters: t`Manga with repeated chapter numbers`,
        empty: t`Manga without chapters`,
        uncategorized: t`Uncategorized manga`,
    };
    const [report, setReport] = useState<Report>();
    const [count, setCount] = useState(0);
    const [busy, setBusy] = useState(false);
    const [failed, setFailed] = useState(false);
    const [section, setSection] = useState<keyof Report>('titles');
    const [page, setPage] = useState(1);
    const [expanded, setExpanded] = useState<number>();
    const active = useRef<AbortController | null>(null);
    useEffect(() => () => active.current?.abort(), []);

    const scan = async () => {
        active.current?.abort();
        const controller = new AbortController();
        active.current = controller;
        const { signal } = controller;
        setBusy(true);
        setReport(undefined);
        setCount(0);
        setFailed(false);
        setPage(1);
        setExpanded(undefined);
        try {
            const entries: Entry[] = [];
            let last: number | undefined;
            for (;;) {
                const request = requestManager.getMangas<{ mangas: { nodes: Entry[] } }>(
                    SCAN,
                    { filter: last === undefined ? {} : { id: { greaterThan: last } }, first: PAGE_SIZE },
                    { fetchPolicy: 'no-cache' },
                );
                signal.addEventListener('abort', request.abortRequest, { once: true });
                // The next page depends on the final ID of this page.
                // eslint-disable-next-line no-await-in-loop
                const result = await request.response;
                signal.removeEventListener('abort', request.abortRequest);
                if (signal.aborted) {
                    return;
                }
                if (!result.data || result.error) {
                    throw new Error('Incomplete library scan');
                }
                const batch: Entry[] = result.data.mangas.nodes;
                for (const entry of batch) {
                    if (last !== undefined && entry.id <= last) {
                        throw new Error('Invalid scan order');
                    }
                    last = entry.id;
                    entries.push(entry);
                }
                setCount(entries.length);
                if (batch.length < PAGE_SIZE) {
                    break;
                }
            }
            const worker = new Worker(new URL('./HousekeepingWorker.ts', import.meta.url), { type: 'module' });
            try {
                const result = await new Promise<Report>((resolve, reject) => {
                    signal.addEventListener('abort', () => reject(signal.reason), { once: true });
                    worker.onmessage = ({ data }: MessageEvent<Report>) => resolve(data);
                    worker.onerror = reject;
                    worker.onmessageerror = reject;
                    worker.postMessage({ entries, days });
                });
                if (!signal.aborted) {
                    setReport(result);
                }
            } finally {
                worker.terminate();
            }
        } catch {
            if (!signal.aborted) {
                setFailed(true);
            }
        } finally {
            if (!signal.aborted) {
                active.current = null;
                setBusy(false);
            }
        }
    };
    const hidden = new Set(ignored);
    const visible = (key: keyof Report) =>
        !hidden.size ? (report?.[key] ?? []) : (report?.[key] ?? []).filter((group) => !hidden.has(keyFor(key, group)));
    const groups = visible(section);
    return (
        <Stack spacing={2} sx={{ p: 2, maxWidth: 960, mx: 'auto' }}>
            <Typography variant="h6">{t`Library health`}</Typography>
            <Typography color="text.secondary">{t`Review possible duplicates and missing information. Scanning never changes your library.`}</Typography>
            <TextField
                select
                size="small"
                disabled={busy}
                label={t`Reading inactivity (days)`}
                value={days}
                onChange={(event) => {
                    setDays(Number(event.target.value));
                    setReport(undefined);
                    setIgnored([]);
                }}
            >
                {[30, 90, 180, 365].map((value) => (
                    <MenuItem value={value} key={value}>
                        {value}
                    </MenuItem>
                ))}
            </TextField>
            {ignored.length > 0 && (
                <Button
                    onClick={() => {
                        setIgnored([]);
                        setPage(1);
                    }}
                >
                    {t`Restore hidden results`} ({ignored.length})
                </Button>
            )}
            <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
                {busy ? (
                    <Button
                        variant="outlined"
                        onClick={() => {
                            active.current?.abort();
                            setBusy(false);
                        }}
                    >{t`Cancel`}</Button>
                ) : (
                    <Button variant="contained" onClick={scan}>
                        {report ? t`Refresh` : t`Scan library`}
                    </Button>
                )}
                {(busy || report) && (
                    <Typography>
                        {t`Scanned`} {count}
                    </Typography>
                )}
            </Stack>
            {busy && <LinearProgress />}
            {failed && <Alert severity="error">{t`Scan failed. Please try again.`}</Alert>}
            {report && (
                <>
                    <Paper variant="outlined">
                        <List disablePadding>
                            {(Object.keys(labels) as (keyof Report)[]).map((key) => (
                                <ListItemButton
                                    key={key}
                                    selected={section === key}
                                    onClick={() => {
                                        setPage(1);
                                        setExpanded(undefined);
                                        setSection(key);
                                    }}
                                >
                                    <ListItemText primary={labels[key]} />
                                    <Chip size="small" label={visible(key).length} />
                                </ListItemButton>
                            ))}
                        </List>
                    </Paper>
                    <Typography variant="subtitle1">{labels[section]}</Typography>
                    {(section === 'titles' || section === 'similar') && (
                        <Typography variant="body2">{t`Matching titles may be different translations or editions.`}</Typography>
                    )}
                    {!groups.length && <Typography>{t`No results`}</Typography>}
                    {groups.slice((page - 1) * RESULTS, page * RESULTS).map((group) => {
                        const [{ id, title }] = group;
                        return (
                            <Box key={id}>
                                <ListItemButton
                                    divider
                                    aria-expanded={expanded === id}
                                    onClick={() => setExpanded(expanded === id ? undefined : id)}
                                >
                                    <ListItemText
                                        primary={title}
                                        secondary={group.length > 1 ? t`Compare versions` : t`View details`}
                                    />
                                    {group.length > 1 && <Chip label={group.length} />}
                                </ListItemButton>
                                {expanded === id && (
                                    <>
                                        <Comparison group={group} />
                                        <Button
                                            onClick={() => {
                                                setIgnored((previous) => [...previous, keyFor(section, group)]);
                                                setExpanded(undefined);
                                                setPage(
                                                    Math.max(
                                                        1,
                                                        Math.min(page, Math.ceil((groups.length - 1) / RESULTS)),
                                                    ),
                                                );
                                            }}
                                        >{t`Hide until leaving Housekeeping`}</Button>
                                    </>
                                )}
                            </Box>
                        );
                    })}
                    {groups.length > RESULTS && (
                        <Pagination
                            size="small"
                            siblingCount={0}
                            page={page}
                            count={Math.ceil(groups.length / RESULTS)}
                            onChange={(_, value) => {
                                setExpanded(undefined);
                                setPage(value);
                            }}
                        />
                    )}
                </>
            )}
            <Button
                component={Link}
                to={AppRoutes.settings.children.library.children.duplicates.path}
            >{t`Check alternative titles`}</Button>
        </Stack>
    );
}
