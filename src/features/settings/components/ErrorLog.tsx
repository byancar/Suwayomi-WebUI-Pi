/*
 * Copyright (C) Contributors to the Suwayomi project
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import { useSyncExternalStore } from 'react';
import { useLingui } from '@lingui/react/macro';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { clearErrors, getErrors, subscribeErrors } from '@/lib/ErrorLog.ts';

export function ErrorLog() {
    const { t } = useLingui();
    const entries = useSyncExternalStore(subscribeErrors, getErrors);

    return (
        <Stack component="details" sx={{ display: 'block', py: 1 }}>
            <Typography component="summary" sx={{ display: 'list-item', cursor: 'pointer' }}>
                {t`WebUI error log`} ({entries.length})
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ my: 1 }}>
                {t`The last 100 errors in this tab are cleared on reload.`}
            </Typography>
            {entries.length ? (
                <>
                    <Button size="small" onClick={clearErrors}>{t`Clear log`}</Button>
                    <Stack
                        component="pre"
                        tabIndex={0}
                        sx={{
                            maxHeight: '45vh',
                            overflow: 'auto',
                            whiteSpace: 'pre-wrap',
                            overflowWrap: 'anywhere',
                            bgcolor: 'action.hover',
                            p: 2,
                        }}
                    >
                        {entries.map(({ time, source, message }) => [time, source, message].join(' · ')).join('\n\n')}
                    </Stack>
                </>
            ) : (
                <Typography variant="body2">{t`No errors recorded.`}</Typography>
            )}
        </Stack>
    );
}
