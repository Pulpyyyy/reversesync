#!/bin/sh
# shellcheck disable=SC2034,SC2329  # the functions under test are loaded with eval
# Runs the name functions of reversesync without OpenWrt.
# nslookup is replaced by a stub that prints BusyBox's output format.
cd "$(dirname "$0")/.." || exit 1
eval "$(sed -n '/^norm_mac()/p;/^add_entry()/,/^}/p;/^lookup()/,/^}/p;/^clean_name()/,/^}/p;/^ptr_lookup()/,/^}/p;/^pick_name()/,/^}/p' reversesync/files/usr/sbin/reversesync)"
nslookup() {
	printf 'Server:\t\t%s\nAddress:\t%s:53\n\n' "$2" "$2"
	case "$1" in
		192.168.1.20) printf '20.1.168.192.in-addr.arpa\tname = nas.home.lan\n' ;;
		192.168.1.21) printf '21.1.168.192.in-addr.arpa\tname = D8-D6-68-00-00-01.home.lan\n' ;;
		*) printf "** server can't find %s: NXDOMAIN\n" "$1"; return 1 ;;
	esac
}
DNS_SERVER=192.168.1.2
W=$(mktemp -d)
WORK=$W
fail=0
check() { if [ "$2" = "$3" ]; then echo "ok   $1: [$2]"; else echo "FAIL $1: [$2] instead of [$3]"; fail=1; fi; }

STRIP=1
check mac        "$(norm_mac 'AA-BB-CC-0D-EE-F1')" "aa:bb:cc:0d:ee:f1"
check short      "$(clean_name 'nas.home.lan')" "nas"
check cleaned    "$(clean_name 'TV, "living"\x')" "TV livingx"
check markup     "$(clean_name "<img src=x onerror='a&b'>\`id\`")" "img src=x onerror=abid"
check 32chars    "$(clean_name 'a-name-that-is-much-too-long-for-the-router')" "a-name-that-is-much-too-long-for"
check ptr        "$(ptr_lookup 192.168.1.20)" "nas.home.lan"
check ptr_none   "$(ptr_lookup 192.168.1.50)" ""
SOURCES=ptr
check pick_ptr   "$(pick_name aa:bb 192.168.1.20)" "nas"
check pick_mac   "$(pick_name aa:bb 192.168.1.21)" ""
check pick_none  "$(pick_name aa:bb 192.168.1.50)" ""
STRIP=0
check fqdn       "$(pick_name aa:bb 192.168.1.20)" "nas.home.lan"
check fqdn_mac   "$(pick_name aa:bb 192.168.1.21)" ""
STRIP=1
add_entry "$W/lease" aa:bb "office-pc"; add_entry "$W/lease" cc:dd ""
SOURCES='lease ptr'
check order      "$(pick_name aa:bb 192.168.1.20)" "office-pc"
check fallback   "$(pick_name cc:dd 192.168.1.20)" "nas"
rm -rf "$W"
exit $fail
