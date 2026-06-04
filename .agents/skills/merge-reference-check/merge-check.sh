#!/bin/bash

# Merge Reference Check Implementation Script
# 用于检测和修复合并时被静默回退的引用
# 支持指定合并提交哈希进行离线检测

set -e

RED='\033[0;31m'
YELLOW='\033[1;33m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

print_header() {
  echo ""
  echo "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
  echo "${BLUE}$1${NC}"
  echo "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
}

print_success() {
  echo "${GREEN}✓ $1${NC}"
}

print_error() {
  echo "${RED}✗ $1${NC}"
}

print_warning() {
  echo "${YELLOW}⚠ $1${NC}"
}

print_info() {
  echo "${CYAN}ℹ $1${NC}"
}

# 使用说明
usage() {
  cat << EOF
Usage: $0 [MERGE_COMMIT_HASH]

检测合并提交中的引用完整性问题

参数：
  MERGE_COMMIT_HASH   要检测的合并提交哈希（可选）
                      如果不提供，则检测当前合并状态

示例：
  $0                          # 检测当前合并状态
  $0 39676db2                 # 检测指定合并提交
  $0 39676db248c55dc725ea49e # 检测完整哈希

EOF
  exit 0
}

# 解析参数
MERGE_COMMIT="$1"

# 帮助信息
if [ "$MERGE_COMMIT" = "-h" ] || [ "$MERGE_COMMIT" = "--help" ]; then
  usage
fi

# 模式 1: 检测当前合并状态
if [ -z "$MERGE_COMMIT" ]; then
  if [ ! -f .git/MERGE_HEAD ]; then
    print_warning "Not in a merge state. 提供合并提交哈希，或在合并过程中运行此脚本。"
    exit 0
  fi

  MERGE_HEAD=$(cat .git/MERGE_HEAD)
  OURS=$(git rev-parse HEAD)
  MERGE_BASE=$(git merge-base HEAD $MERGE_HEAD)
  MERGED_VERSION=$(git rev-parse HEAD)

  MODE="current-merge"
else
  # 模式 2: 检测指定的合并提交
  MERGE_COMMIT_SHORT=$(echo "$MERGE_COMMIT" | cut -c1-7)

  # 验证合并提交是否存在
  if ! git cat-file -e "$MERGE_COMMIT" 2>/dev/null; then
    print_error "合并提交不存在: $MERGE_COMMIT"
    exit 1
  fi

  # 检查是否为合并提交（必须有两个父节点）
  PARENT_COUNT=$(git rev-list --parents -n 1 "$MERGE_COMMIT" | wc -w)
  PARENT_COUNT=$((PARENT_COUNT - 1))

  if [ "$PARENT_COUNT" -ne 2 ]; then
    print_error "不是合并提交（需要2个父节点，实际有 $PARENT_COUNT 个）"
    exit 1
  fi

  # 提取两个父节点
  PARENTS=$(git rev-list --parents -n 1 "$MERGE_COMMIT")
  OURS=$(echo "$PARENTS" | awk '{print $2}')
  THEIRS=$(echo "$PARENTS" | awk '{print $3}')
  MERGE_BASE=$(git merge-base "$OURS" "$THEIRS")
  MERGED_VERSION="$MERGE_COMMIT"

  MODE="specific-commit"
fi

print_header "Git Merge Reference Integrity Analyzer"

echo ""
if [ "$MODE" = "current-merge" ]; then
  echo "${CYAN}模式: 当前合并状态${NC}"
  echo ""
  echo "Merge Information:"
  echo "  OURS:       $(echo $OURS | cut -c1-7)"
  echo "  THEIRS:     $(echo $MERGE_HEAD | cut -c1-7)"
  echo "  Merge Base: $(echo $MERGE_BASE | cut -c1-7)"
else
  echo "${CYAN}模式: 离线检测指定合并提交${NC}"
  echo ""
  echo "Merge Information:"
  echo "  Merge Commit: $MERGE_COMMIT_SHORT"
  echo "  OURS:         $(echo $OURS | cut -c1-7)"
  echo "  THEIRS:       $(echo $THEIRS | cut -c1-7)"
  echo "  Merge Base:   $(echo $MERGE_BASE | cut -c1-7)"
fi

echo ""

# Step 1: Check for conflicts
print_header "Step 1: Checking merge structure"

if [ "$MODE" = "specific-commit" ]; then
  print_success "This is a valid merge commit"
else
  CONFLICT_FILES=$(git diff --name-only --diff-filter=U 2>/dev/null || echo "")

  if [ ! -z "$CONFLICT_FILES" ]; then
    print_warning "Found files with explicit merge conflicts:"
    echo "$CONFLICT_FILES" | while read -r file; do
      echo "  • $file"
    done
  else
    print_success "No explicit merge conflicts found"
  fi
fi

echo ""

# Step 2: Check modified files
print_header "Step 2: Analyzing modified files"

if [ "$MODE" = "specific-commit" ]; then
  MODIFIED_FILES=$(git diff --name-only $MERGE_BASE..$MERGED_VERSION | grep -E '\.(js|ts|jsx|tsx)$' || echo "")
else
  MODIFIED_FILES=$(git diff --cached --name-only --diff-filter=ACM 2>/dev/null | grep -E '\.(js|ts|jsx|tsx)$' || echo "")
fi

if [ -z "$MODIFIED_FILES" ]; then
  print_success "No JS/TS files modified"
  exit 0
fi

echo "Modified JavaScript/TypeScript files:"
echo "$MODIFIED_FILES" | while read -r file; do
  echo "  • $file"
done

echo ""

# Step 3: Run detailed analysis
print_header "Step 3: Analyzing references"

ISSUES=()
CHECKED_FILES=0

for FILE in $MODIFIED_FILES; do
  if [ "$MODE" = "specific-commit" ]; then
    # 从git中获取内容
    if ! git cat-file -e "$MERGE_BASE:$FILE" 2>/dev/null; then
      continue
    fi
    if ! git cat-file -e "$OURS:$FILE" 2>/dev/null; then
      continue
    fi
    if ! git cat-file -e "$MERGED_VERSION:$FILE" 2>/dev/null; then
      continue
    fi

    BASE_CONTENT=$(git show $MERGE_BASE:"$FILE" 2>/dev/null || echo "")
    OURS_CONTENT=$(git show $OURS:"$FILE" 2>/dev/null || echo "")
    THEIRS_CONTENT=$(git show $THEIRS:"$FILE" 2>/dev/null || echo "")
    CURRENT_CONTENT=$(git show $MERGED_VERSION:"$FILE" 2>/dev/null || echo "")
  else
    if [ ! -f "$FILE" ]; then
      continue
    fi

    BASE_CONTENT=$(git show $MERGE_BASE:"$FILE" 2>/dev/null || echo "")
    OURS_CONTENT=$(git show $OURS:"$FILE" 2>/dev/null || echo "")
    THEIRS_CONTENT=$(git show $THEIRS:"$FILE" 2>/dev/null || echo "")
    CURRENT_CONTENT=$(cat "$FILE")
  fi

  CHECKED_FILES=$((CHECKED_FILES + 1))

  # Extract exports
  BASE_EXPORTS=$(echo "$BASE_CONTENT" | grep -oE '\bexport\s+\{[^}]*\}|export\s+(const|let|var|function|class)\s+[a-zA-Z_$][a-zA-Z0-9_$]*' | grep -oE '[a-zA-Z_$][a-zA-Z0-9_$]*' | grep -vE '^(export|const|let|var|function|class)$' | sort -u || echo "")

  # Pattern 1: 检查导出被丢失的情况
  if [ ! -z "$BASE_EXPORTS" ]; then
    while IFS= read -r ID; do
      [ -z "$ID" ] && continue

      BASE_COUNT=$(echo "$BASE_CONTENT" | grep -c "\b$ID\b" 2>/dev/null | tr -d ' \n' || echo 0)
      OURS_COUNT=$(echo "$OURS_CONTENT" | grep -c "\b$ID\b" 2>/dev/null | tr -d ' \n' || echo 0)
      THEIRS_COUNT=$(echo "$THEIRS_CONTENT" | grep -c "\b$ID\b" 2>/dev/null | tr -d ' \n' || echo 0)
      CURRENT_COUNT=$(echo "$CURRENT_CONTENT" | grep -c "\b$ID\b" 2>/dev/null | tr -d ' \n' || echo 0)

      if [ "$BASE_COUNT" -gt 0 ] && [ "$OURS_COUNT" -gt 0 ] && [ "$THEIRS_COUNT" -gt 0 ] && [ "$CURRENT_COUNT" -eq 0 ]; then
        ISSUES+=("$FILE: export '$ID' was lost during merge")
        print_error "$FILE: export '$ID' was lost"
        echo "    Base: $BASE_COUNT, Ours: $OURS_COUNT, Theirs: $THEIRS_COUNT, Current: 0"
        echo ""
      fi
    done <<< "$BASE_EXPORTS"
  fi

  # Pattern 2: 检查导入被回退的情况
  # 策略：提取所有 import 语句中的标识符列表（用 sed 处理多行导入）
  # 先将所有连续的导入行合并成一行，再提取标识符

  OURS_ALL_IMPORTS=$(echo "$OURS_CONTENT" | sed -n '/^import/,/;$/p' | tr '\n' ' ' | grep -oE "import\s*\{[^}]*\}" || echo "")
  CURRENT_ALL_IMPORTS=$(echo "$CURRENT_CONTENT" | sed -n '/^import/,/;$/p' | tr '\n' ' ' | grep -oE "import\s*\{[^}]*\}" || echo "")

  if [ ! -z "$OURS_ALL_IMPORTS" ]; then
    # 提取 OURS 中的所有导入标识符
    OURS_IDS=$(echo "$OURS_ALL_IMPORTS" | grep -oE '\{[^}]*\}' | tr -d '{},' | xargs -n1 2>/dev/null | sed 's/^[[:space:]]*//;s/[[:space:]]*$//' | sort -u)
    # 提取 CURRENT 中的所有导入标识符
    CURRENT_IDS=$(echo "$CURRENT_ALL_IMPORTS" | grep -oE '\{[^}]*\}' | tr -d '{},' | xargs -n1 2>/dev/null | sed 's/^[[:space:]]*//;s/[[:space:]]*$//' | sort -u)

    # 检查在 OURS 中但不在 CURRENT 中的导入
    while IFS= read -r ID; do
      [ -z "$ID" ] && continue

      CURRENT_HAS_ID=$(echo "$CURRENT_IDS" | grep -c "^$ID$" 2>/dev/null | tr -d ' \n' || echo 0)

      if [ "$CURRENT_HAS_ID" -eq 0 ]; then
        # 检查代码中是否仍在使用（排除注释和方法调用）
        # 使用 awk 追踪注释块的开始和结束
        ACTIVE_CODE=$(echo "$CURRENT_CONTENT" | awk '
          BEGIN { in_block_comment = 0 }
          {
            # 检查多行注释块
            if ($0 ~ /\/\*/) { in_block_comment = 1 }
            if ($0 ~ /\*\//) { in_block_comment = 0; next }
            if (in_block_comment) next

            # 跳过导入/导出行
            if ($0 ~ /^import/ || $0 ~ /^export/) next

            # 移除单行注释
            gsub(/\/\/.*$/, "")

            print
          }
        ')

        # 计算总使用次数
        USAGE_COUNT=$(echo "$ACTIVE_CODE" | grep -c "\b$ID\b" 2>/dev/null | tr -d ' \n' || echo 0)

        # 计算排除方法调用后的使用次数
        # 排除模式: .ID( 或 ID. 或 /.ID( （正则表达式方法调用如 /.../ID() ）
        REAL_USAGE_COUNT=$(echo "$ACTIVE_CODE" | grep "\b$ID\b" | grep -v "\.$ID\s*(" | grep -v "\b$ID\s*\." | grep -v "/[^/]*\.$ID\s*(" | wc -l | tr -d ' \n' || echo 0)

        if [ "$REAL_USAGE_COUNT" -gt 0 ]; then
          ISSUES+=("$FILE: import '$ID' was removed but still used ($REAL_USAGE_COUNT times)")
          print_error "$FILE: import '$ID' removed but still used"
          echo "    Usage count: $REAL_USAGE_COUNT (actual references, excluding method calls)"
          echo ""
        fi
      fi
    done <<< "$OURS_IDS"
  fi


done

# Step 4: Report findings
print_header "Step 4: Summary"

if [ ${#ISSUES[@]} -eq 0 ]; then
  print_success "No reference integrity issues detected!"
  echo ""
  echo "Files checked: $CHECKED_FILES"
  echo ""

  # 生成报告文件
  REPORT_FILE="merge-reference-check-report.md"
  cat > "$REPORT_FILE" << REPORT_EOF
# Git 合并引用完整性检测报告

**检测时间**: $(date '+%Y-%m-%d %H:%M:%S')
**检测模式**: $MODE
**检测提交**: $MERGE_COMMIT_SHORT

## 检测结果

✅ **未发现引用完整性问题**

- 检测文件数: $CHECKED_FILES
- 检测状态: 通过

---

*报告由 merge-reference-check skill 自动生成*
REPORT_EOF

  echo "✓ 报告已生成: $REPORT_FILE"
  echo ""
else
  print_warning "Found ${#ISSUES[@]} potential issue(s)"
  echo ""
  echo "Issues:"
  for issue in "${ISSUES[@]}"; do
    echo "  • $issue"
  done
  echo ""
  echo "Recommended actions:"
  echo "  1. Review the affected files"
  echo "  2. Compare versions to understand the issue"
  echo "  3. Decide on the correct resolution"
  echo "  4. If in merge state: fix and commit"
  echo "  5. If analyzing past commit: create a new fix commit"
  echo ""

  # 生成报告文件
  REPORT_FILE="merge-reference-check-report.md"
  cat > "$REPORT_FILE" << REPORT_EOF
# Git 合并引用完整性检测报告

**检测时间**: $(date '+%Y-%m-%d %H:%M:%S')
**检测模式**: $MODE
**检测提交**: $MERGE_COMMIT_SHORT
**检测文件数**: $CHECKED_FILES

## 检测结果

⚠️ **发现 ${#ISSUES[@]} 个问题**

### 问题列表

REPORT_EOF

  for issue in "${ISSUES[@]}"; do
    echo "- $issue" >> "$REPORT_FILE"
  done

  cat >> "$REPORT_FILE" << REPORT_EOF

## 修复建议

1. **查看具体问题** - 上述列表中的每一项都需要逐一检查
2. **对比各版本** - 使用以下命令对比不同版本的代码：
   \`\`\`bash
   git show HEAD:FILE | grep 'import\|export'
   git show MERGE_HEAD:FILE | grep 'import\|export'
   \`\`\`
3. **修复缺失引用** - 根据问题类型恢复缺失的导入或导出
4. **验证修复** - 确保所有引用都已正确解决
5. **提交修复** - 使用 \`git add . && git commit\` 提交修复

---

*报告由 merge-reference-check skill 自动生成*
REPORT_EOF

  echo "✓ 报告已生成: $REPORT_FILE"
  echo ""
fi

echo ""

# 根据是否有问题返回不同的退出码
if [ ${#ISSUES[@]} -gt 0 ]; then
  exit 1
else
  exit 0
fi
