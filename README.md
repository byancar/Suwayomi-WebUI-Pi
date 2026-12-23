# Suwayomi-WebUI-Pi

Suwayomi-WebUI-Pi is an independently maintained fork of [Suwayomi-WebUI](https://github.com/Suwayomi/Suwayomi-WebUI) focused on use with [Suwayomi-Server-Pi](https://github.com/byancar/Suwayomi-Server-Pi) on **ARM64 (AArch64)** devices, especially Orange Pi boards running 64-bit Linux.

This fork complements the original WebUI and does not replace it. [Suwayomi-Server](https://github.com/Suwayomi/Suwayomi-Server) bundles the original WebUI by default. Cloning this repository does not change the interface served by your installation.

A [daily workflow](.github/workflows/sync-upstream.yml) keeps `master` in sync with the original repository and opens a pull request for review before upstream changes reach `release/orangepi`.

The fork's Node.js LTS pin is fork-specific and must not be overwritten by upstream updates: `.nvmrc` and `package.json` (`engines.node`) keep the fork's chosen LTS line, and the [Orange Pi workflow](.github/workflows/orangepi.yml) reads it from `.nvmrc`.

## Orange Pi WebUI

Open **About** in a published Pi build to see its release tag, revision and links to both forks. The server version is reported independently by the connected server.

The [Pi server images](https://github.com/byancar/Suwayomi-Server-Pi/tree/release/orangepi/orangepi) include a verified build of [Suwayomi-WebUI-Pi](https://github.com/byancar/Suwayomi-WebUI-Pi) alongside the standard client. The first Pi bundle is [r3611](https://github.com/byancar/Suwayomi-WebUI-Pi/releases/tag/orangepi-eb9a52e15448). Both clients use the same server, library and accounts. The choice applies to everyone using this server.

1. From the Pi server's `orangepi` directory, run `docker compose pull suwayomi` and `docker compose up -d suwayomi`. Keep the existing data mounts. If you already use a different custom client, set `ORANGEPI_WEBUI_DIR=` in your Compose `.env` before upgrading to keep using it.
2. Open **Settings → WebUI → Flavor** (`/settings/webui`) and select **Custom**. The Pi client calls this option **Orange Pi (Custom)**. The update channel does not select the Pi client.
3. Run `docker compose restart suwayomi` and reload the page. If needed, force a reload. Check `/orangepi-version.txt` on the same server for the WebUI commit. The first package reports `eb9a52e15448f8b4917a3170ca8b91b4baf299a0`.
4. To switch back, select **WebUI** and restart the server. The original files stay in place. To disable the Pi override without using the app, set `ORANGEPI_WEBUI_DIR=` in `.env` and run `docker compose up -d --force-recreate suwayomi`.

### Install a specific front-end release

The server image pins a tested client. The original WebUI updater is disabled in Custom mode. To use another [Pi release](https://github.com/byancar/Suwayomi-WebUI-Pi/releases), download its ZIP and checksum into a new directory. On Linux, run these commands from the Pi server's `orangepi` directory, adjusting `tag` as needed.

```bash
(
  set -eu
  tag=orangepi-eb9a52e15448
  base="https://github.com/byancar/Suwayomi-WebUI-Pi/releases/download/$tag"
  mkdir "$tag"
  cd "$tag"
  curl -fSL "$base/Suwayomi-WebUI-Pi.zip" -o Suwayomi-WebUI-Pi.zip
  curl -fSL "$base/SHA256SUMS" -o SHA256SUMS
  sha256sum -c SHA256SUMS
  unzip -q Suwayomi-WebUI-Pi.zip -d site
  test -s site/index.html && cat site/orangepi-version.txt
)
```

For Docker, mount the extracted `site` directory read-only at `/opt/webUI-Pi` in the `suwayomi` service and recreate the container. For example, add `- ./orangepi-eb9a52e15448/site:/opt/webUI-Pi:ro` under `volumes`. Remove the mount and recreate to restore the pinned build. For a native Pi server, set `ORANGEPI_WEBUI_DIR` to the absolute path of `site` in the server's environment before startup. The Debian package does not include this extra client. Only use a trusted release because the client runs with access to your server session.

## Features

- Library management
    - Library page - manga management
        - Filter/Sort/Search your manga
        - Use categories to categorize your manga
        - Select manga in your library and perform actions (e.g. download, change categories, mark as read, ...) on one or multiple manga
    - Manga page - chapter management
        - Filter/Sort the chapter list
        - Select chapters and perform actions (e.g. download, bookmark, mark as read, ...) on one or multiple manga
    - Select a range of manga/chapters by using shift + left click or long press
    - Overview of duplicated manga in your library (settings > library)
- Reader
    - Desktop and Mobile UI
    - Default settings per reading mode
    - Settings per manga
    - Reading modes (Single/Double Page, Continuous Vertical/Horizontal, Webtoon)
    - Page scale modes (limit by width/height/screen, scale small pages, custom reader width)
    - Image filters
    - Customizable keybinds
    - Auto scrolling
    - Infinite chapter scrolling
    - Option to ignore duplicated chapters while reading
    - Option to automatically download next chapters while reading
    - Option to automatically delete downloaded chapters after reading them
    - ...
- Download queue
- Reading history (**rudimentary**)
- Settings per device (e.g. different reader settings for pc, phone and tablet)
- Sources
    - Migration of manga between sources
    - Hide in library manga while browsing sources
    - Save source searches to easily reuse them
    - Duplication check when adding a new manga to your library
    - Quick add/remove a manga to your library in the source browse (hover with mouse on pc or long press on touch devices)
- App updates
    - Inform about available WebUI and Server updates
    - Inform about successful WebUI and Server updates since the last time the app was used
- Themes
    - Use predefined themes
    - Create your own themes
    - Dynamic theme on manga pages

## Preview

An ongoing changelog of all relevant changes since the last stable release can be found [here](https://github.com/Suwayomi/Suwayomi-WebUI/blob/master/CHANGELOG.md)

To use the preview version you can select the PREVIEW channel in the settings of your Suwayomi-Server.
The server is then able to download and also keep the version automatically up-to-date.

Keep in mind that the preview version might need a newer version than the stable server.
In case your server is outdated, it will automatically downgrade to the latest compatible WebUI version.

Minified builds of WebUI can be found here [Suwayomi-WebUI-preview](https://github.com/Suwayomi/Suwayomi-WebUI-preview).

Additionally, there is an online build of the WebUI preview version that is available [here](https://suwayomi-webui-preview.github.io/).
_Make sure to set your Suwayomi-Server hostname in Settings or you'll get infinite loading._ Also note that its the **latest** revision of WebUI and might not work correctly if you connect to a stable build of Suwayomi-Server.

## Contributing and Technical info

See [CONTRIBUTING.md](./CONTRIBUTING.md).

## Translation

Feel free to translate the project on [Weblate](https://hosted.weblate.org/projects/suwayomi/suwayomi-webui/)

<details><summary>Translation Progress</summary>
<a href="https://hosted.weblate.org/engage/suwayomi-webui/">
<img src="https://hosted.weblate.org/widgets/suwayomi/-/suwayomi-webui/multi-auto.svg" alt="Translation status" />
</a>
</details>

## License

    Copyright (C) Contributors to the Suwayomi project

    This Source Code Form is subject to the terms of the Mozilla Public
    License, v. 2.0. If a copy of the MPL was not distributed with this
    file, You can obtain one at http://mozilla.org/MPL/2.0/.
