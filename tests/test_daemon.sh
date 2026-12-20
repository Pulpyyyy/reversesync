#!/bin/sh
# Checks that the daemon stops at once on SIGTERM, as procd sends it, both
# during a pass and during the pause between two passes, and that it leaves
# no process behind. Usage: sh tests/test_daemon.sh [shell], e.g. "busybox sh".
cd "$(dirname "$0")/.." || exit 1
SH=${1:-sh}
T=$(mktemp -d)
fail=0

# A pass that lasts 20 s (or none at all), and the daemon loop with stubs
cat > "$T/run-slow" <<EOF
#!/bin/sh
echo \$\$ > "$T/run.pid"
sleep 20
EOF
cat > "$T/run-fast" <<'EOF'
#!/bin/sh
exit 0
EOF
chmod +x "$T/run-slow" "$T/run-fast"
{
	echo 'NAME=reversesync'
	echo 'uci() { echo 30; }'
	sed -n '/^daemon_loop()/,/^}/p' reversesync/files/usr/sbin/reversesync
	# shellcheck disable=SC2016  # $1 is for the generated script
	echo 'SELF=$1'
	echo 'daemon_loop'
} > "$T/daemon"

# stop_test <name> <pass script>: starts the daemon, sends SIGTERM after 1 s
stop_test() {
	rm -f "$T/run.pid"
	$SH "$T/daemon" "$2" &
	pid=$!
	sleep 1
	kill -TERM "$pid"
	n=0
	while kill -0 "$pid" 2>/dev/null && [ $n -lt 20 ]; do sleep 0.1; n=$((n + 1)); done
	if kill -0 "$pid" 2>/dev/null; then
		echo "FAIL $1: still running 2 s after SIGTERM"; fail=1
		kill -KILL "$pid" 2>/dev/null
	else
		echo "ok   $1: stopped in $((n * 100)) ms"
	fi
	if [ -s "$T/run.pid" ] && kill -0 "$(cat "$T/run.pid")" 2>/dev/null; then
		echo "FAIL $1: the pass is still running"; fail=1
		kill -KILL "$(cat "$T/run.pid")" 2>/dev/null
	fi
	wait "$pid" 2>/dev/null
}

stop_test during_pass "$T/run-slow"
stop_test during_pause "$T/run-fast"
rm -rf "$T"
exit $fail
