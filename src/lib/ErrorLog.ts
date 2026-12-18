/*
 * Copyright (C) Contributors to the Suwayomi project
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

type LogEntry = { time: string; source: string; message: string };

let entries: LogEntry[] = [];
const listeners = new Set<() => void>();

export function subscribeErrors(listener: () => void) {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

export const getErrors = () => entries;

function publish(next: LogEntry[]) {
    entries = next;
    listeners.forEach((listener) => listener());
}

export const clearErrors = () => publish([]);

export function recordError(source: string, error: unknown) {
    if (error instanceof Error && error.name === 'AbortError') {
        return;
    }
    const value = error instanceof Error ? error.message : error;
    const text = typeof value === 'string' ? value : 'Unknown error';
    const message = text
        .slice(0, 1000)
        .replaceAll(/https?:\/\/\S+/gi, '[URL]')
        .replaceAll(/(?:authorization|password|cookie|token|secret|api[-_]?key|bearer)\b.*$/gis, '[redacted]');
    publish([{ time: new Date().toLocaleString(), source, message }, ...entries.slice(0, 99)]);
}

window.addEventListener('error', (event) => recordError('WebUI', event.error ?? event.message));
window.addEventListener('unhandledrejection', (event) => recordError('Promise', event.reason));
