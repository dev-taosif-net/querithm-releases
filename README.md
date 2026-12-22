<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="brand/querithm-wordmark-dark.svg">
    <img src="brand/querithm-wordmark.svg" alt="Querithm — Database &amp; SQL Development IDE" width="420">
  </picture>
</p>

# Querithm releases

Installers for [Querithm](https://querithm.app), an offline-first desktop SQL IDE for SQL Server,
PostgreSQL, MySQL / MariaDB, Oracle Database, CockroachDB, TiDB, ClickHouse, SQLite and DuckDB. The source code is at
[dev-taosif-net/querithm](https://github.com/dev-taosif-net/querithm), open source under GPL-3.0. This repository holds only the download page and the
installers published under [Releases](https://github.com/dev-taosif-net/querithm-releases/releases).

## Download

**https://querithm.app**

The links always point to the newest release:

| Platform | File |
|---|---|
| Windows 10/11 (installer) | [Querithm-windows-x64-setup.exe](https://github.com/dev-taosif-net/querithm-releases/releases/latest/download/Querithm-windows-x64-setup.exe) |
| Windows 10/11 (MSI) | [Querithm-windows-x64.msi](https://github.com/dev-taosif-net/querithm-releases/releases/latest/download/Querithm-windows-x64.msi) |
| macOS, Apple Silicon | [Querithm-macos-arm64.dmg](https://github.com/dev-taosif-net/querithm-releases/releases/latest/download/Querithm-macos-arm64.dmg) |
| macOS, Intel | [Querithm-macos-x64.dmg](https://github.com/dev-taosif-net/querithm-releases/releases/latest/download/Querithm-macos-x64.dmg) |
| Linux (AppImage) | [Querithm-linux-x64.AppImage](https://github.com/dev-taosif-net/querithm-releases/releases/latest/download/Querithm-linux-x64.AppImage) |
| Debian / Ubuntu | [Querithm-linux-x64.deb](https://github.com/dev-taosif-net/querithm-releases/releases/latest/download/Querithm-linux-x64.deb) |
| Fedora / RHEL | [Querithm-linux-x64.rpm](https://github.com/dev-taosif-net/querithm-releases/releases/latest/download/Querithm-linux-x64.rpm) |

Each release also includes `SHA256SUMS.txt`.

> Note: Oracle Database is available on Windows, Linux and Apple Silicon macOS (its driver has no Intel macOS build).

## In-app updates

Installed copies of Querithm update themselves: they read `latest.json` from the newest release
(`releases/latest/download/latest.json`) and show an **Update** button when a newer version exists. The update
packages are the installers above, plus `Querithm-macos-*.app.tar.gz` for macOS. Each has a `.sig` file, the minisign
signature the app checks before installing. Pre-releases have no effect on installed apps because they never become
"latest".

The current line started again at 0.1.0 with a new signing key. Builds from the earlier line (0.1.0–0.2.0) do not
update to it: uninstall them and install the new version from the page.

## How releases get here

Pushing a `v*` tag in the source repository runs its `release` workflow. The workflow builds the installers, renames them
to the stable names above, and creates the Release here using the `RELEASES_REPO_TOKEN` secret, a fine-grained token
limited to this repository with **Contents: read and write**. Tags with a suffix such as `v0.1.1-beta.1` are published as
pre-releases and do not replace the "latest" links.

## The page

`index.html`, `style.css`, `app.js`, `media/`, `fonts/`, `robots.txt`, `sitemap.xml`, `site.webmanifest` and `404.html` are
served by GitHub Pages from the root of `main`. The page is static and needs no build step. It reads the newest version, its
date and the file sizes from the public GitHub API. If the API is unreachable or rate-limited, the values written in
`index.html` stay and the download links still work. The page loads nothing else from third parties, sets no cookies and runs
no analytics. After changing `style.css` or `app.js`, raise the `?v=` number in `index.html` and `404.html`.

`media/` holds recordings of the real app on made-up data. `fonts/` holds Schibsted Grotesk and Cascadia Mono, both under the
SIL Open Font License (texts beside them).

At a release, update the version, date and sizes written in `index.html` (also `softwareVersion` in its structured data) and
`lastmod` in `sitemap.xml`: search engines and visitors without scripts read those.
