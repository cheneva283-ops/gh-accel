# GitHub 加速下载 · 自建中转 + 镜像兜底

在线使用：https://merry-valkyrie-37056c.netlify.app/

粘贴 GitHub 的 Release、raw 或 archive 链接，一键生成加速下载链接。**以本站自建中转为主**：文件优先由本站自己的 Netlify 函数从 GitHub 流式转发到你的浏览器；自建中转不可用（免费额度耗尽等）时，页面还提供第三方公开镜像作为**兜底**，并保留原链接。

> [!WARNING]
> 本站自建中转跑在 Netlify 免费额度上，函数用量和带宽都有限。下载大文件、或多人同时使用时，可能变慢、耗尽额度甚至暂时不可用；这时请改用页面标注「兜底」的第三方公开镜像链接。它适合个人和小流量使用，不是无限量的公共加速站。

> [!IMPORTANT]
> 下载后请自行核对文件完整性，建议与 Release 页公布的 SHA256 等校验值对比；重要文件请优先使用原链接下载。

## 功能

- 支持三类链接，并做域名校验（只接受 `github.com` / `raw.githubusercontent.com` / `codeload.github.com`，且只接受 https）：
  - Release 文件：`https://github.com/用户/仓库/releases/download/版本/文件`
  - 原始文件：`https://raw.githubusercontent.com/…`；`github.com/…/blob/…` 页面链接会自动转成 raw 直链
  - 源码压缩包：`https://github.com/…/archive/…` 或 `https://codeload.github.com/…`
- 生成一条本站自建中转链接（优先使用）+ 标注「兜底」的第三方公开镜像链接 + 原链接，都有「复制」和「下载」按钮
- 一键粘贴剪贴板（浏览器允许时），回车也能生成
- 历史记录存在浏览器本地（localStorage，最多 10 条），点一下再用一次，可一键清空；页面不上传任何数据
- 黑白 GitHub 风格界面，手机和电脑都能用

## 用法

1. 在 GitHub 上复制要下载文件的链接（Release 资产、raw 文件或 archive 压缩包）。
2. 粘贴到页面输入框，点「生成加速链接」。
3. 优先点「自建加速」下载，或者「复制」链接贴到下载工具里；自建打不开时用标注「兜底」的镜像链接，最后还有原链接。

> [!IMPORTANT]
> 仓库主页等不可下载的链接会被拦截并给出明确报错；请复制具体文件的下载链接，而不是仓库或 Release 列表页地址。

## 自建中转与兜底说明

- **自建为主**：中转是本站自己的 Netlify 函数（`netlify/functions/proxy.js`），页面和函数代码均为原创实现，未复制任何现有加速站的代码、文案或样式。
- **第三方兜底**：页面同时生成标注「兜底」的第三方公开镜像链接（gh-proxy.com、ghfast.top、ghproxy.net、mirror.ghproxy.com），仅在自建中转不可用时使用；这些镜像由第三方运营，本项目不运营、不保证可用性与速度，文件经第三方中转，完整性请自行核对。
- **流式转发**：函数把 GitHub 的响应流直接转给浏览器，不把整个文件读进内存，也不保存文件内容；支持 `Range` 透传，下载工具可断点续传/分片。
- **SSRF 防护**：只允许 https + 上述三个 GitHub 域名 + 可下载路径（Release/archive/raw），拒绝带账号密码、自定义端口的链接；GitHub 的重定向逐跳校验，只放行官方资产域名（`release-assets.githubusercontent.com`、`objects.githubusercontent.com`、`media.githubusercontent.com`），最多 5 跳。
- **额度限制**：Netlify 免费计划的函数用量和带宽有限，大文件和多人下载会更快耗掉额度，超额后站点可能暂时不可用，额度重置后恢复。

> [!WARNING]
> 中转只转发公开可访问的 GitHub 文件。私有仓库文件、需要登录才能下载的内容无法通过本站中转，也不要把带令牌（token）的链接粘贴到本站。

> [!WARNING]
> 请勿滥用本站中转批量下载或分发文件；滥用会耗尽免费额度，导致站点对所有人不可用。

## 部署

需要 Netlify（静态页面 + 函数一起部署）：

1. 把本仓库导入 Netlify（或运行 `netlify deploy`），构建设置已写在 `netlify.toml`，无需修改。
2. 部署完成后打开站点域名即可用；加速链接形如 `https://你的站点/.netlify/functions/proxy?url=<编码后的 GitHub 链接>`。
3. 本地调试可用 `netlify dev`。

> [!WARNING]
> 纯静态托管（如 GitHub Pages）或直接双击打开 `index.html` 没有自建中转后端，自建链接点下载会失败，只能用兜底镜像或原链接。部署到 Netlify 才能使用自建加速。

> [!IMPORTANT]
> Netlify 每次生产部署都会消耗 credits，建议攒批修改后再部署，避免频繁发布浪费额度。

## 许可

[MIT](LICENSE)

## 请作者喝杯奶茶

最近要死鱼了，如果这个工具帮到了你，有能力的话可以请作者喝杯奶茶，不捐也完全没关系，点个 Star 也很开心。

USDT（TRC20）：`TQeLTmvy2UdTZgmjM48YZR9ZvXontHFJhS`

> [!WARNING]
> 转账时请务必选择 TRC20 网络，选错网络可能无法到账。
