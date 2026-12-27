python -m http.server 8101 --bind 127.0.0.1 >/tmp/requests 2>&1 &
pid=$!
trap 'kill $pid 2>/dev/null || true' EXIT
sleep .3
node "$1"
