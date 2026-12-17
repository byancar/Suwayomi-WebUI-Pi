/*
 * Copyright (C) Contributors to the Suwayomi project
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

export const PI_SERVER = 'https://github.com/byancar/Suwayomi-Server-Pi';
export const PI_WEBUI = 'https://github.com/byancar/Suwayomi-WebUI-Pi';

const sha = import.meta.env.VITE_PI_SHA;
const revision = import.meta.env.VITE_PI_REVISION;
export const piTag = sha && /^[a-f0-9]{40}$/.test(sha) ? `orangepi-${sha.slice(0, 12)}` : undefined;
export const piVersion = piTag && revision ? `${piTag} (${revision})` : piTag;
