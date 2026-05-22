#!/bin/sh
# 激活conda环境
echo "push $1 tag"

git tag -d $1
git push origin :refs/tags/$1 # 删除远程tag

git tag $1
git push origin $1 # 推送tag到远程

echo "push $1 tag end"



docker run -dit \
  -v $PWD/ql/data:/ql/data \
  -p 5700:5700 \
  -e QlBaseUrl="/" \
  -e QlPort="5700" \
  --name qinglong \
  --hostname qinglong \
  --restart unless-stopped \
  whyour/qinglong:latest