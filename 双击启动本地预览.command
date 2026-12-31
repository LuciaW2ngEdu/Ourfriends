#!/bin/bash
cd "$(dirname "$0")"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

if ! command -v node &> /dev/null; then
  echo "未检测到 Node.js，请先安装 Node.js (https://nodejs.org)"
  read -p "按回车键退出..."
  exit 1
fi

PORT=3456
if lsof -Pi :$PORT -sTCP:LISTEN -t >/dev/null 2>&1 ; then
  echo "检测到服务已在端口 $PORT 运行，正在直接打开浏览器..."
  open "http://localhost:$PORT"
  exit 0
fi

(sleep 1.2 && open "http://localhost:$PORT") &
node server.mjs
