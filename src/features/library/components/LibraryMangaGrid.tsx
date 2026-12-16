/*
 * Copyright (C) Contributors to the Suwayomi project
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import Skeleton from '@mui/material/Skeleton';
import Box from '@mui/material/Box';
import { MANGA_COVER_ASPECT_RATIO } from '@/features/manga/Manga.constants.ts';
import React, { useLayoutEffect } from 'react';
import { useLingui } from '@lingui/react/macro';
import type { IMangaGridProps } from '@/features/manga/components/MangaGrid.tsx';
import { MangaGrid } from '@/features/manga/components/MangaGrid.tsx';
import { GridLayout } from '@/base/Base.types.ts';
import { useMetadataServerSettings } from '@/features/settings/services/ServerSettingsMetadata.ts';

interface LibraryMangaGridProps
    extends
        Required<Pick<IMangaGridProps, 'isSelectModeActive' | 'selectedMangaIds' | 'handleSelection' | 'mangas'>>,
        Pick<IMangaGridProps, 'retry' | 'message' | 'messageExtra'> {
    showFilteredOutMessage: boolean;
    isLoading: boolean;
}

export function LibrarySkeleton() {
    const {
        settings: { gridLayout, mangaGridItemWidth },
    } = useMetadataServerSettings();
    const list = gridLayout === GridLayout.List;
    return (
        <Box
            role="status"
            aria-busy="true"
            sx={{
                display: 'grid',
                p: 1,
                gap: 1,
                gridTemplateColumns: list
                    ? '1fr'
                    : `repeat(auto-fit, minmax(min(100%, ${mangaGridItemWidth * 0.8}px), 1fr))`,
            }}
        >
            {Array.from({ length: 12 }, (_, index) => (
                <Skeleton
                    key={index}
                    variant="rounded"
                    sx={list ? { height: 72 } : { aspectRatio: MANGA_COVER_ASPECT_RATIO, height: 'auto' }}
                />
            ))}
        </Box>
    );
}

const loadMoreNoop = () => undefined;

export const LibraryMangaGrid: React.FC<LibraryMangaGridProps> = ({
    showFilteredOutMessage,
    message,
    messageExtra,
    ...gridProps
}) => {
    const { t } = useLingui();

    const {
        settings: { gridLayout },
    } = useMetadataServerSettings();

    useLayoutEffect(() => {
        document.body.style.overflowY = gridLayout === GridLayout.List ? 'auto' : 'scroll';
        return () => {
            document.body.style.overflowY = 'auto';
        };
    }, []);

    if (gridProps.isLoading && !gridProps.mangas.length) {
        return <LibrarySkeleton />;
    }

    return (
        <MangaGrid
            gridWrapperProps={{ sx: { p: 1 } }}
            {...gridProps}
            hasNextPage={false}
            loadMore={loadMoreNoop}
            message={showFilteredOutMessage ? t`No manga matches this filter` : message}
            messageExtra={showFilteredOutMessage ? undefined : messageExtra}
            gridLayout={gridLayout}
        />
    );
};
