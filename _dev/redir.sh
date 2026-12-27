python redirect.py >/tmp/requests 2>&1 &
pid=$!
trap 'kill $pid 2>/dev/null || true' EXIT
sleep .3
node "$1"
