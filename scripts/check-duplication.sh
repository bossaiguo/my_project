#!/bin/bash
# check-duplication.sh — 近似重复组件检测
#
# 使用 Levenshtein 距离检测编辑距离 ≤ 2 的组件名对
# 数据源：spec/components.yml 中注册的组件名

set -e

echo "=== Duplication Check (近似重复组件检测) ==="

COMPONENTS_YML="spec/components.yml"

if [ ! -f "$COMPONENTS_YML" ]; then
  echo "SKIP: $COMPONENTS_YML 不存在"
  exit 0
fi

# 提取活跃的组件名（非注释行）
COMP_NAMES=$(grep -E '^  [A-Z]' "$COMPONENTS_YML" 2>/dev/null | awk -F: '{print $1}' | tr -d ' ' || true)

if [ -z "$COMP_NAMES" ]; then
  echo "SKIP: components.yml 中暂无组件注册"
  exit 0
fi

# Levenshtein 距离函数（bash 实现）
levenshtein() {
  local s1="$1" s2="$2"
  local len1=${#s1} len2=${#s2}
  local d i j
  # 快速优化：长度差异 > 2 直接返回大数
  local len_diff=$((len1 - len2))
  [ ${len_diff#-} -gt 2 ] && echo 99 && return
  # 简单实现足够（组件名通常 ≤ 20 字符）
  for ((i=0; i<=len2; i++)); do eval "row_$i[0]=$i"; done
  for ((i=1; i<=len1; i++)); do
    eval "row_0[$i]=$i"
    for ((j=1; j<=len2; j++)); do
      local cost=1
      [ "${s1:i-1:1}" = "${s2:j-1:1}" ] && cost=0
      local prev_j=$((j-1))
      local prev_i=$((i-1))
      local del=$(( $(eval echo "\${row_$prev_j[$i]}") + 1 ))
      local ins=$(( $(eval echo "\${row_$j[$prev_i]}") + 1 ))
      local sub=$(( $(eval echo "\${row_$prev_j[$prev_i]}") + cost ))
      local min=$del; [ $ins -lt $min ] && min=$ins; [ $sub -lt $min ] && min=$sub
      eval "row_$j[$i]=$min"
    done
  done
  eval echo "\${row_$len2[$len1]}"
}

FOUND=0
NAME_ARRAY=($COMP_NAMES)
for ((i=0; i<${#NAME_ARRAY[@]}; i++)); do
  for ((j=i+1; j<${#NAME_ARRAY[@]}; j++)); do
    dist=$(levenshtein "${NAME_ARRAY[$i]}" "${NAME_ARRAY[$j]}")
    if [ "$dist" -le 2 ] 2>/dev/null; then
      echo "WARN: 近似重复组件: '${NAME_ARRAY[$i]}' 和 '${NAME_ARRAY[$j]}'（编辑距离=$dist）"
      FOUND=1
    fi
  done
done

if [ "$FOUND" -eq 0 ]; then
  echo "PASS: No near-duplicate components"
fi
