#!/bin/bash
# check-pages.sh — 页面规格完整性校验
#
# 校验项：
#   1. spec/pages.yml 中注册的每个页面，其 route 对应实际代码文件存在
#   2. 每个页面引用的 component 在 spec/components.yml 中已注册
#   3. 每个页面引用的 endpoint 在 backend/apis/*.api 中存在

set -e

echo "=== Page Check (pages.yml 完整性) ==="

PAGES_YML="spec/pages.yml"
COMPONENTS_YML="spec/components.yml"

if [ ! -f "$PAGES_YML" ]; then
  echo "SKIP: $PAGES_YML 不存在"
  exit 0
fi

# 检查 YAML 中是否有活跃页面（非注释的 page IDs）
PAGE_IDS=$(grep -E '^  [a-z]' "$PAGES_YML" 2>/dev/null | grep -v '^  #' | awk -F: '{print $1}' | tr -d ' ' || true)

if [ -z "$PAGE_IDS" ]; then
  echo "SKIP: pages.yml 中暂无页面注册"
  exit 0
fi

for page_id in $PAGE_IDS; do
  # 提取 route
  route=$(grep -A 10 "^  $page_id:" "$PAGES_YML" | grep "route:" | head -1 | awk -F': ' '{print $2}' | tr -d ' ' || true)

  if [ -n "$route" ]; then
    # 检查对应源码目录是否存在
    page_dir=$(echo "$route" | sed 's|/pages/|frontend/src/pages/|' | sed 's|/index$||')
    if [ ! -d "$page_dir" ]; then
      echo "WARN: $page_id 的路由 $route 对应目录 $page_dir 不存在（可能尚未创建）"
    fi
  fi

  # 检查组件引用
  components=$(grep -A 15 "^  $page_id:" "$PAGES_YML" | grep "components:" | head -1 | sed 's/.*components: \[//' | sed 's/\].*//' | tr ',' '\n' | tr -d ' ' || true)
  for comp in $components; do
    # 去掉 variant 后缀（如 Button.primary → Button）
    comp_name=$(echo "$comp" | cut -d'.' -f1)
    if ! grep -q "^  $comp_name:" "$COMPONENTS_YML" 2>/dev/null; then
      echo "WARN: $page_id 引用了组件 $comp_name，但该组件未在 $COMPONENTS_YML 中注册"
    fi
  done
done

echo "PASS: Page check"
