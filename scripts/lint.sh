#!/bin/bash
# lint.sh — 主入口，依次调所有 check 脚本，任一失败即阻断
# 用法: ./scripts/lint.sh      # 全量检查
#       ./scripts/lint.sh --quick  # 只跑 token check (快速模式)

set -e

echo "========================================"
echo "  Lint Check"
echo "========================================"

if [ "$1" = "--quick" ]; then
  ./scripts/check-tokens.sh
  echo ""
  echo "=== Quick check passed ==="
  exit 0
fi

# Token check (必须)
./scripts/check-tokens.sh

# 以下检查在脚本就绪后自动启用
# Type sync check
if [ -f "./scripts/check-types.sh" ]; then
  ./scripts/check-types.sh
else
  echo "=== Type Check — SKIP (check-types.sh 未就绪) ==="
fi

# Page spec integrity
if [ -f "./scripts/check-pages.sh" ]; then
  ./scripts/check-pages.sh
else
  echo "=== Page Check — SKIP (check-pages.sh 未就绪) ==="
fi

# Component duplication
if [ -f "./scripts/check-duplication.sh" ]; then
  ./scripts/check-duplication.sh
else
  echo "=== Duplication Check — SKIP (check-duplication.sh 未就绪) ==="
fi

echo ""
echo "========================================"
echo "  ALL CHECKS PASSED"
echo "========================================"
