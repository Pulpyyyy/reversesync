# ReverseSync

**Real device names on your GL.iNet router, taken from your own DNS server.**

When DHCP and DNS run on another machine (Technitium DNS, Pi-hole, AdGuard Home, Unbound, Windows Server…), the router only sees MAC addresses and made-up host names on its **Clients** page. ReverseSync looks up the reverse DNS name (PTR) of each client's IP on your DNS server and writes it on the Clients page. It runs on the router and adds a page under **Applications**.

![ReverseSync page in the admin panel](docs/page.png)

*Screenshot with fictional devices.*

## How it works

Every few minutes (5 by default) the service:

1. reads the client list of the router through its local admin API;
2. asks your DNS server for the PTR record of each client's IP (`nslookup <ip> <dns server>`);
3. renames the clients whose name differs, and keeps the icon (device type) chosen in the admin panel.

Your DNS server is the only reference. A name typed by hand on the Clients page is replaced at the next pass: rename the device on your DHCP/DNS server instead. Only the icon is set by hand.

Names are cleaned up for the admin panel: domain removed (`nas` rather than `nas.home.lan`, optional), 32 characters at most, unsafe characters removed (see [Security](#security)). Names that are only a MAC address (`D8-D6-68-00-00-01`, as some DHCP servers create for devices without a name) are skipped.

## Requirements

- A GL.iNet router on firmware 4.x based on **OpenWrt 25** (package manager `apk`), in **router mode**.
- A DNS server that answers reverse lookups for your LAN addresses. Check from any computer:
  ```sh
  nslookup 192.168.1.20 192.168.1.2   # a client IP, then your DNS server
  ```
  It should print `name = something`. DHCP servers that register their leases in DNS create these records for you (Technitium does it when the DHCP scope has a domain name).

**Tested on:** Flint 4 (GL-BE14000), firmware 4.11.0 beta 7. Other models on OpenWrt 25 firmware should work, but are untested: reports are welcome.

## Install

Over SSH on the router:

```sh
cd /tmp
curl -fLO https://github.com/Pulpyyyy/reversesync/releases/latest/download/reversesync.apk
curl -fLO https://github.com/Pulpyyyy/reversesync/releases/latest/download/reversesync.apk.sha256
sha256sum -c reversesync.apk.sha256
apk add --allow-untrusted reversesync.apk
```

- These links always point to the latest release. Each release also has the same package under its versioned name (`reversesync-<version>.apk`) with `SHA256SUMS`.
- The release is built by GitHub Actions from the tagged source; `sha256sum -c` checks that the file downloaded intact.
- `--allow-untrusted` is needed because the package is not signed with a key the router knows.
- The admin panel restarts during the first install (2-3 seconds) to load the new page.

Then set it up: see [Set up](#set-up).

## Updates

Two ways, and your settings in `/etc/config/reversesync` are kept with both:

- **From the page** (version 1.0.2 and later). When you open the page, the router asks GitHub for the latest stable release (pre-releases are ignored). If it is newer than the installed version, the page shows it with an **Update** button: the router downloads the release, checks its SHA-256 and installs it, then the page reloads.
- **Over SSH**, with the same commands as [Install](#install). This is the way to update from 1.0.1 or earlier, which have no **Update** button.

During an update, the admin panel restarts (2-3 seconds) only when the page's backend changed.

After a firmware upgrade, ReverseSync reinstalls itself: see [Firmware upgrades](#firmware-upgrades).

## Set up

1. Open **Applications → ReverseSync** in the admin panel (reload the page if the menu entry is missing).
2. Enter the IPv4 address of your DNS server and click **Apply**.
3. Click **Run simulation**: the table shows which devices would be renamed. Nothing is changed.
4. If the result looks right, turn on the switch at the top right of the page.

The **Status** card shows the result of the last pass and the time of the next one, with **Sync now**. The interval and the reinstall after a firmware upgrade are under **Advanced** in the settings. After a simulation, **Apply renames** makes the renames it found. The **Log** card shows every rename and error, newest first. The page follows the admin panel's language: English, Deutsch, Español, Français, Gaeilge, Italiano, Lietuvių, Magyar, Nederlands, Polski, Türkçe, Русский, Українська, 日本語, 한국어, 简体中文, 繁體中文.

![The same page in German](docs/page-de.png)

From an SSH session:

```sh
reversesync check   # dry run
reversesync run     # one pass now
logread -e reversesync
```

## Configuration

Settings live in `/etc/config/reversesync`, created at the first install and never replaced by an update. The page covers the first five; the others are for special cases.

| Option | Default | Meaning |
| --- | --- | --- |
| `enabled` | `0` | Service on or off |
| `dns_server` | *(empty)* | IPv4 address of the DNS server queried for PTR records |
| `interval` | `300` | Seconds between two passes (30 minimum) |
| `strip_domain` | `1` | Keep only the short name |
| `persist` | `1` | Reinstall after a firmware upgrade (see [Firmware upgrades](#firmware-upgrades)) |
| `source` (list) | `ptr` | Name sources, in order (see below) |
| `url`, `token`, `zone` (list) | | Technitium HTTP API, for the `reservation`, `lease` and `dns` sources |
| `router_url` | `https://127.0.0.1` | Admin API of the router |
| `username` | `root` | Admin account used to rename clients |
| `password` | | Only if the service runs off the router (see Security) |
| `verbose` | `0` | Log every pass |

**Technitium DNS users** can add sources that read the Technitium HTTP API with a token: `reservation` (DHCP reservations, by MAC), `lease` (current leases, by MAC) and `dns` (A records of your zones, by IP). The first source that knows a device wins:

```
	list source 'reservation'
	list source 'ptr'
	option url 'http://192.168.1.2:5380'
	option token '…'
```

## Security

- The service runs as root on the router, like the admin panel.
- It logs into the router's local admin API the same way the login page does. On the router it reads the root password hash from `/etc/shadow`: **no password is stored** in the configuration.
- It only calls two admin API functions: `clients.get_list` and `clients.set_info` (name and icon of a client).
- Any device on the LAN can choose its own DHCP host name, which your DNS server may publish. Names are therefore filtered before they reach the admin panel: control characters, quotes, backticks, commas, backslashes, `&`, `<` and `>` are removed, and the length is capped at 32.
- DNS lookups are plain PTR queries to the server you set. No data leaves your network.
- The only connections outside your network go to this GitHub repository, over HTTPS: when you open the page (latest release number), when you click **Update**, and for the reinstall after a firmware upgrade (option `persist`). The package is downloaded like with the install commands, and checked against the release's SHA-256 file. Turn the option off to reinstall by hand instead.
- The router's self-signed HTTPS certificate is not checked: keep `router_url` on the router itself (`127.0.0.1`).
- The page's backend (`/usr/lib/oui-httpd/rpc/reversesync`) runs fixed commands only: no value sent by the page is passed to a shell. It is reachable only with an admin session, like every other page of the admin panel.

## Firmware upgrades

A firmware upgrade removes packages installed by hand, even with "Keep Settings". With "Keep Settings", your settings in `/etc/config/reversesync` are kept, and ReverseSync reinstalls itself:

1. While the option **Reinstall after a firmware upgrade** (`persist`, on by default) is on, the service keeps a small script in `/etc/uci-defaults/99-reversesync-restore`, and `/lib/upgrade/keep.d/reversesync` adds it to the backup that the upgrade restores.
2. At every boot, the router runs the scripts of `/etc/uci-defaults`. When ReverseSync is installed, this one does nothing and stays for the next upgrade.
3. At the first boot after an upgrade, ReverseSync is missing: in the background, the script waits for the network, downloads the latest release from GitHub (the links of [Install](#install)), checks its SHA-256 and installs it. It tries once a minute for an hour, then again at the next boot. `logread -e reversesync` shows the result.

Without "Keep Settings", or with the option off, reinstall the package by hand with the commands of [Install](#install).

## Uninstall

```sh
apk del reversesync
```

Your settings stay in `/etc/config/reversesync` for a later install: delete that file to forget them.

## Coming from technitium-sync

ReverseSync is the public version of `technitium-sync`, an earlier build. Install ReverseSync **before** removing the old package: the install takes over the settings of `technitium-sync` (once, while ReverseSync has no DNS server set) and stops the old service. Then remove the old package:

```sh
apk del technitium-sync
```

## Build

GitHub Actions builds the package with the OpenWrt SDK on every push, and attaches it to the release on every `v*` tag. The package is architecture independent. To build it locally with Docker:

```sh
mkdir -p out && chmod -R a+rwX reversesync out
docker run --rm -v "$PWD/reversesync:/builder/package/reversesync" -v "$PWD/out:/builder/bin" \
  openwrt/sdk:x86-64-25.12.6 bash -c './setup.sh && make defconfig && make package/reversesync/compile'
find out -name 'reversesync-*.apk'
```

`sh tests/test_functions.sh` tests the name functions without OpenWrt; `sh tests/test_daemon.sh` checks that the service stops at once when procd stops it.

The screenshots come from `docs/mock.html`: the real page, with look-alikes of the admin panel's components and fictional devices (the commands are at the top of the file).

## Disclaimer

Independent project, not affiliated with or endorsed by GL.iNet. It uses the admin panel's internal API, which may change with future firmware. Use at your own risk.

## License

[MIT](LICENSE)
