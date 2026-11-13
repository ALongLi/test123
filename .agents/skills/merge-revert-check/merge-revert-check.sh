#!/bin/bash

# Git Merge Code Revert Analyzer - Data Collection Mode
# 收集合并提交的原始数据，交由 AI 进行智能分析

set -e

MERGE_COMMIT="$1"

if [ -z "$MERGE_COMMIT" ]; then
  echo "用法: merge-revert-check.sh <merge-commit-hash>"
  echo "示例: merge-revert-check.sh 39676db2"
  exit 1
fi

MERGE_COMMIT_SHORT=$(echo "$MERGE_COMMIT" | cut -c1-7)

if ! git cat-file -e "$MERGE_COMMIT" 2>/dev/null; then
  echo "❌ 合并提交不存在: $MERGE_COMMIT"
  exit 1
fi

PARENT_COUNT=$(git rev-list --parents -n 1 "$MERGE_COMMIT" | wc -w)
PARENT_COUNT=$((PARENT_COUNT - 1))
if [ "$PARENT_COUNT" -ne 2 ]; then
  echo "❌ 不是合并提交"
  exit 1
fi

# 获取合并的两个分支
PARENTS=$(git rev-list --parents -n 1 "$MERGE_COMMIT")
OURS=$(echo "$PARENTS" | awk '{print $2}')
THEIRS=$(echo "$PARENTS" | awk '{print $3}')
MERGE_BASE=$(git merge-base "$OURS" "$THEIRS")

echo "🔍 分析合并提交: $MERGE_COMMIT_SHORT"
echo "📊 OURS:  $(git rev-parse --short $OURS)"
echo "📊 THEIRS: $(git rev-parse --short $THEIRS)"
echo ""

# 获取所有修改的 JS/TS 文件
MODIFIED_FILES=$(git diff --name-only $MERGE_BASE..$MERGE_COMMIT | grep -E '\.(js|ts|jsx|tsx)$' || echo "")

FILE_COUNT=$(echo "$MODIFIED_FILES" | grep -c . || echo 0)
echo "📁 修改的 JS/TS 文件: $FILE_COUNT"
echo ""

if [ $FILE_COUNT -eq 0 ]; then
  echo "✓ 无修改"
  exit 0
fi

# 生成原始数据报告（供 AI 分析）
REPORT_FILE="merge-revert-check-report.md"
cat > "$REPORT_FILE" << REPORT_EOF
# Git 合并代码修改数据报告

**分析时间**: $(date '+%Y-%m-%d %H:%M:%S')
**合并提交**: $MERGE_COMMIT_SHORT
**OURS**: $(git rev-parse --short $OURS)
**THEIRS**: $(git rev-parse --short $THEIRS)
**修改文件数**: $FILE_COUNT

---

## 🤖 AI 智能分析总结

*数据已收集，正在进行 AI 分析...*

---

## 📊 汇总统计

REPORT_EOF

# 收集统计数据
TOTAL_ADDED=0
TOTAL_REMOVED=0
LARGE_FILES=""

# 先遍历所有文件计算统计
for FILE in $MODIFIED_FILES; do
  # 统计修改
  ADDED_LINES=$(git diff $MERGE_BASE..$MERGE_COMMIT -- "$FILE" 2>/dev/null | grep '^+' | grep -v '^+++' | wc -l || echo 0)
  REMOVED_LINES=$(git diff $MERGE_BASE..$MERGE_COMMIT -- "$FILE" 2>/dev/null | grep '^-' | grep -v '^---' | wc -l || echo 0)

  TOTAL_ADDED=$((TOTAL_ADDED + ADDED_LINES))
  TOTAL_REMOVED=$((TOTAL_REMOVED + REMOVED_LINES))

  # 标记大型文件
  if [ $ADDED_LINES -gt 200 ] || [ $REMOVED_LINES -gt 200 ]; then
    LARGE_FILES="$LARGE_FILES
- **$FILE** (+$ADDED_LINES, -$REMOVED_LINES)"
  fi
done

# 补充汇总统计部分
cat >> "$REPORT_FILE" << EOF

- **总新增**: $TOTAL_ADDED 行
- **总删除**: $TOTAL_REMOVED 行
- **净增长**: $((TOTAL_ADDED - TOTAL_REMOVED)) 行

### 🔴 大型文件（>200行改动）
$LARGE_FILES

---

## 数据收集

EOF

# 现在输出详细的文件修改信息
for FILE in $MODIFIED_FILES; do
  # 统计修改
  ADDED_LINES=$(git diff $MERGE_BASE..$MERGE_COMMIT -- "$FILE" 2>/dev/null | grep '^+' | grep -v '^+++' | wc -l || echo 0)
  REMOVED_LINES=$(git diff $MERGE_BASE..$MERGE_COMMIT -- "$FILE" 2>/dev/null | grep '^-' | grep -v '^---' | wc -l || echo 0)

  # 提取删除的函数和变量
  DELETED_ITEMS=$(git diff $MERGE_BASE..$MERGE_COMMIT -- "$FILE" 2>/dev/null | grep -E '^\-.*\b(function|const|let|var|async|export)\s+[a-zA-Z_$][a-zA-Z0-9_$]*' | sed 's/^-//' | sed 's/\s*{$//' | sed 's/\s*=.*//' | sort -u || echo "")

  # 提取新增的函数和变量
  ADDED_ITEMS=$(git diff $MERGE_BASE..$MERGE_COMMIT -- "$FILE" 2>/dev/null | grep -E '^\+.*\b(function|const|let|var|async|export)\s+[a-zA-Z_$][a-zA-Z0-9_$]*' | sed 's/^+//' | sed 's/\s*{$//' | sed 's/\s*=.*//' | sort -u || echo "")

  cat >> "$REPORT_FILE" << EOF

### $FILE

**统计**: +$ADDED_LINES 行, -$REMOVED_LINES 行

EOF

  if [ ! -z "$DELETED_ITEMS" ] || [ ! -z "$ADDED_ITEMS" ]; then
    cat >> "$REPORT_FILE" << EOF
**变更内容**:

EOF
    if [ ! -z "$DELETED_ITEMS" ]; then
      cat >> "$REPORT_FILE" << EOF
- 删除: $(echo "$DELETED_ITEMS" | tr '\n' ',' | sed 's/,$//' | sed 's/,/, /g')
EOF
    fi

    if [ ! -z "$ADDED_ITEMS" ]; then
      cat >> "$REPORT_FILE" << EOF
- 新增: $(echo "$ADDED_ITEMS" | tr '\n' ',' | sed 's/,$//' | sed 's/,/, /g')
EOF
    fi
  else
    cat >> "$REPORT_FILE" << EOF
**变更内容**: 格式化或其他修改
EOF
  fi

  echo "📄 已收集: $FILE"
done

echo ""
echo "✅ 数据已收集: $REPORT_FILE"
echo ""
echo "📋 报告已生成，包含以下部分："
echo "  • 🤖 AI 智能分析总结（待填充）"
echo "  • 📊 汇总统计（已生成）"
echo "  • 📁 数据收集（已生成）"
echo ""
echo "⏳ 等待 AI 工具执行分析阶段..."
echo ""
echo "💡 提示："
echo "  当前 AI 工具应该自动执行分析并更新报告"
echo "  如未自动执行，可运行："
echo "    $0:analyze $REPORT_FILE"
echo ""
