#!/bin/sh
# 激活conda环境
echo "push tag"
git tag -d deploy-tag
git push origin :refs/tags/deploy-tag # 删除远程tag
git tag deploy-tag
git push origin deploy-tag # 推送tag到远程

echo "push tag end"
