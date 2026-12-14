#!/usr/bin/env bash
# 把作者（crosswk/SayIt）的新代码合并进 custom 分支，然后推送到你的 fork。
#
# 用法（在仓库根目录执行）：
#   bash custom/sync-upstream.sh            # 合并上游 main 分支的最新代码
#   bash custom/sync-upstream.sh v0.3.0     # 合并某个指定的版本标签
#
# 推送成功后，GitHub Actions 会自动开始编译，完成后到仓库的 Actions 页面下载安装包。
#
# 如果提示 CONFLICT（冲突）：说明作者改到了和定制功能相同的代码。
# 1. 运行 git status 看哪些文件冲突（通常是 client/src-tauri/src/commands/tray.rs、
#    client/src/features/update/autoUpdate.ts 这几个）。
# 2. 打开文件，搜索 <<<<<<<，两边都保留后再保存。
# 3. 运行 git add -A && git commit，然后 bash custom/sync-upstream.sh --push-only。
set -euo pipefail

cd "$(dirname "$0")/.."

if [[ "${1:-}" == "--push-only" ]]; then
  git push origin custom
  exit 0
fi

REMOTE_NAME="upstream"
if ! git remote get-url "$REMOTE_NAME" >/dev/null 2>&1; then
  git remote add "$REMOTE_NAME" https://github.com/crosswk/SayIt.git
fi

echo "==> 拉取作者的最新代码"
git fetch "$REMOTE_NAME" --tags

echo "==> 切换到 custom 分支"
git checkout custom

TARGET="${1:-main}"
echo "==> 合并 upstream/$TARGET"
if ! git merge --no-edit "upstream/$TARGET"; then
  echo
  echo "合并出现冲突，请按本文件顶部的说明处理后，再运行："
  echo "    git add -A && git commit && bash custom/sync-upstream.sh --push-only"
  exit 1
fi

echo "==> 推送到你的 fork（会触发云端编译）"
git push origin custom

echo
echo "完成。到你的仓库 Actions 页面等待编译结束（约 30-60 分钟），再下载安装包。"
