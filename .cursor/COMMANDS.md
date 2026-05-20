# cloudweb 推荐 Cursor Commands

以下命令可在 Cursor 中配置为自定义 Slash Command（Cursor 设置 → Cursor Settings → General → 或项目内 .cursor/commands）。
配置时把「指令内容」作为该命令的 prompt 即可。

---

## 添加新页面

**指令名称建议**：`/newpage` 或「添加新页面」

**指令内容**：

```
请按 cloudweb 项目约定新增一个页面并加入路由。使用 skill：cloudweb-page。
说明：要放在哪个模块下、页面是列表还是表单、路由 path 和菜单 label。
```

---

## 封装新接口

**指令名称建议**：`/newapi` 或「封装新接口」

**指令内容**：

```
请在 src/services 下按现有写法封装一个新接口。使用 skill：cloudweb-request。
说明：接口 path、method、是否要 loading、放在哪个业务模块。
```

---

## 修改 dataproxy 页面

**指令名称建议**：`/dataproxy` 或「改 dataproxy」

**指令内容**：

```
修改 dataproxy 相关页面或组件。使用 skill：cloudweb-dataproxy。
说明：要改的是哪个页面/组件、具体需求（列表、表单、表达式等）。
```

---

## 只输出修改总结

**指令名称建议**：`/summary` 或「只要总结」

**指令内容**：

```
完成修改后只输出简洁的修改总结，不要写测试步骤或验证说明。
```

---

配置方式：在 Cursor 的 Custom Instructions 或 Slash Commands 中新建命令，将上面对应「指令内容」粘贴为 prompt 即可。
