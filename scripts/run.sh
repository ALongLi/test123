#!/bin/sh
#一.先删除原文件夹中旧文件
rm -f -r /usr/local/nginx/html/*
#二.参数1:指定压缩包， 将压缩包中内容解压到指定目录
unzip /root/build/$1 -d  /usr/local/nginx/html
#三.重启nginx
cd /usr/local/nginx/sbin/
./nginx -s reload
