#!/bin/bash
# 双击打开 YÙ 寓 · W4 晕染分区官网（本地）。关掉这个终端窗口即停止。
cd "$(dirname "$0")"
PORT=8800
while lsof -i :$PORT >/dev/null 2>&1; do PORT=$((PORT+1)); done
echo "YÙ 官网（W4 晕染分区）：http://localhost:$PORT"
(sleep 1; open "http://localhost:$PORT/index.html") &
exec python3 -m http.server $PORT --bind 127.0.0.1
