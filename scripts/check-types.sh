#!/bin/bash
# check-types.sh — 前后端类型同步校验
#
# 阻断条件：frontend/src/types/api.ts 与 backend/apis/*.api 不同步
# 调用 make types:check 执行校验

set -e

echo "=== Type Check (.api ↔ api.ts 同步) ==="

# 检查是否有 .api 文件变更
API_CHANGED=$(git diff --cached --name-only 2>/dev/null | grep 'backend/apis/.*\.api' || true)

if [ -n "$API_CHANGED" ]; then
  echo "检测到 .api 文件变更，正在校验类型同步..."
  make types-check
else
  echo "SKIP: 本次提交无 .api 变更"
fi

echo "PASS: Type sync"
