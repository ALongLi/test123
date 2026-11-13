#!/bin/bash

# Git Merge Code Revert Analyzer - AI Analysis Mode
# 读取收集的数据，进行AI智能分析，更新报告

set -e

REPORT_FILE="${1:-merge-revert-check-report.md}"

if [ ! -f "$REPORT_FILE" ]; then
  echo "❌ 报告文件不存在: $REPORT_FILE"
  echo "请先运行数据收集: merge-revert-check.sh <commit-hash>"
  exit 1
fi

echo "📖 正在读取数据报告: $REPORT_FILE"
echo ""

# 验证文件中包含必要的数据
if ! grep -q "## 📊 汇总统计" "$REPORT_FILE"; then
  echo "❌ 报告格式不正确，缺少汇总统计部分"
  exit 1
fi

if ! grep -q "## 🤖 AI 智能分析总结" "$REPORT_FILE"; then
  echo "❌ 报告格式不正确，缺少AI分析部分"
  exit 1
fi

echo "✅ 报告验证通过"
echo ""
echo "🤖 准备进行 AI 分析..."
echo "   - 分析关键发现"
echo "   - 识别风险等级"
echo "   - 生成测试建议"
echo ""
echo "💡 Claude/Cursor 现在应该自动读取报告并执行分析"
echo "   更新 merge-revert-check-report.md 中的 AI 分析部分"
echo ""
