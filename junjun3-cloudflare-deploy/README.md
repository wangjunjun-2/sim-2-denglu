# 电话卡销售统计系统 Cloudflare 在线版

这是 Cloudflare Pages + Pages Functions + Workers KV 版本。

## 文件结构

```text
index.html
functions/api/state.js
wrangler.toml
README.md
```

## 云端接口

- `GET /api/state`：读取全部系统数据
- `POST /api/state`：保存全部系统数据

数据存储在 Workers KV 的 `state.json` key 中。

## 部署步骤

1. 将本目录上传到 GitHub 仓库。
2. 登录 Cloudflare Dashboard。
3. 进入 `Workers & Pages`。
4. 创建一个 KV namespace，名称建议：`sim-card-system-state`。
5. 创建 Pages 项目，选择 `Connect to Git`。
6. 选择刚上传的 GitHub 仓库。
7. 构建设置：
   - Framework preset：`None`
   - Build command：留空
   - Build output directory：`.`
8. 部署完成后进入 Pages 项目设置。
9. 进入 `Settings -> Bindings`。
10. 添加 KV namespace 绑定：
    - Variable name：`APP_STATE`
    - KV namespace：选择 `sim-card-system-state`
11. 保存后重新部署一次 Pages 项目。

## 验证

部署完成后先打开：

```text
https://你的域名/api/state
```

正确返回应类似：

```json
{"ok":true,"state":{"seq":1,"companies":[]}}
```

然后打开首页，新增一条公司数据，刷新页面后数据仍存在，即表示云端存储已生效。

## 登录

系统已启用单密码登录。

- 固定登录密码：`wangjunjun`
- 浏览器登录成功后，会写入 HttpOnly cookie。
- `/api/state` 会在服务端校验登录状态，未登录无法读取或保存数据。
- 如需修改密码，改 `functions/api/auth/_shared.js` 中的 `APP_PASSWORD` 后重新部署。

## 数据备份与恢复

首页提供 `数据备份与恢复` 区域。

- `下载全部数据`：导出当前云端全部数据为 JSON 文件。
- `导入并覆盖`：选择之前导出的 JSON 文件，确认后覆盖当前云端全部数据。
- 备份文件包含公司、类型、手机号、制卡日期和系统序号。
- 导入前会检查基本格式，导入后会立即保存到 Workers KV。

## 注意事项

- 不需要 Netlify。
- 不需要 Flask。
- 不需要上传 `data.db`。
- Workers KV 适合低并发、人工维护的数据场景。
- 如果多人同时频繁编辑，可能出现最后一次保存覆盖前一次保存。
