#!/bin/bash
# check-tokens.sh — 硬编码样式值检测
#
# 阻断条件：
#   1. 页面/组件文件中的 # + 6/3/8 位十六进制颜色值
#   2. rgb( / rgba( / hsl( / hsla( 函数
#   3. .scss / .css import 语句
#   4. <div|span|img|button|input|p|h[1-6] HTML 元素
#   5. margin|padding|fontSize|borderRadius + px 硬编码
#
# 允许出现裸值的文件：spec/tokens.json, frontend/src/tokens/index.ts, 本脚本自身, node_modules, .git

set -e

# 排除路径
EXCLUDE_DIRS="node_modules\|\.git\|docs"
# Token 定义文件 — 允许在这些文件中出现视觉原始值
TOKEN_FILES="spec/tokens\.json\|frontend/src/tokens/"

echo "=== Token Check (硬编码样式值检测) ==="

# 1. 硬编码十六进制颜色
HEX_MATCHES=$(grep -rn '#[0-9a-fA-F]\{3,8\}' frontend/src/ --include='*.tsx' --include='*.ts' 2>/dev/null | grep -v "$TOKEN_FILES" || true)
if [ -n "$HEX_MATCHES" ]; then
  echo "FAIL: Hardcoded hex colors found in page/component files:"
  echo "$HEX_MATCHES"
  echo "All colors must come from the token system (import { tokens } from '@/tokens')."
  exit 1
fi

# 2. rgb/rgba/hsl/hsla 函数
RGB_MATCHES=$(grep -rn 'rgb\s*(\|rgba\s*(\|hsl\s*(\|hsla\s*(' frontend/src/ --include='*.tsx' --include='*.ts' 2>/dev/null | grep -v "$TOKEN_FILES" || true)
if [ -n "$RGB_MATCHES" ]; then
  echo "FAIL: rgb/rgba/hsl/hsla found in page/component files:"
  echo "$RGB_MATCHES"
  exit 1
fi

# 3. CSS/SCSS import
CSS_IMPORTS=$(grep -rn "import.*['\"].*\.\(scss\|css\)['\"]" frontend/src/ --include='*.tsx' --include='*.ts' 2>/dev/null | grep -v "$EXCLUDE_DIRS" || true)
if [ -n "$CSS_IMPORTS" ]; then
  echo "FAIL: CSS/SCSS imports found:"
  echo "$CSS_IMPORTS"
  exit 1
fi

# 4. HTML 元素
HTML_ELEMENTS=$(grep -rn '<\(div\|span\|img\|button\|input\|p\|h[1-6]\)[>\s]' frontend/src/ --include='*.tsx' 2>/dev/null | grep -v "$EXCLUDE_DIRS" || true)
if [ -n "$HTML_ELEMENTS" ]; then
  echo "FAIL: HTML elements found (use @tarojs/components):"
  echo "$HTML_ELEMENTS"
  exit 1
fi

# 5. 硬编码 px（排除 0px）
PX_MATCHES=$(grep -rn '\(margin\|padding\|fontSize\|borderRadius\|gap\)['\''": ]*\d\+px' frontend/src/pages/ frontend/src/components/ --include='*.tsx' --include='*.ts' 2>/dev/null | grep -v '0px' | grep -v "$EXCLUDE_DIRS" || true)
if [ -n "$PX_MATCHES" ]; then
  echo "FAIL: Hardcoded px values found:"
  echo "$PX_MATCHES"
  exit 1
fi

echo "PASS: Token compliance"
