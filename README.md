# GitHub 加速下载 · 链接生成器

> ⚠️ 提醒：加速节点是第三方公开镜像服务，可用性和速度不保证；下载后请自行核对文件完整性，重要文件建议优先用原链接下载。

粘贴 GitHub 的 Release、raw 或 archive 链接，一键生成多个公开镜像的加速链接，哪个快用哪个。单文件页面，打开 `index.html` 就能用，也可以部署到 GitHub Pages 等任意静态托管。

## 功能

- 支持三类链接，并做域名校验（只接受 `github.com` / `raw.githubusercontent.com` / `codeload.github.com`）：
  - Release 文件：`https://github.com/用户/仓库/releases/download/版本/文件`
  - 原始文件：`https://raw.githubusercontent.com/…`，`github.com/…/blob/…` 页面链接会自动转成 raw 直链
  - 源码压缩包：`https://github.com/…/archive/…` 或 `https://codeload.github.com/…`
- 一次生成多个镜像加速链接 + 原链接，每条都有「复制」和「下载」按钮
- 一键粘贴剪贴板（浏览器允许时），回车也能生成
- 历史记录存在浏览器本地（localStorage，最多 10 条），点一下再用一次，可一键清空
- 粉白简洁界面，手机和电脑都能用

## 用法

1. 在 GitHub 上复制要下载文件的链接（Release 资产、raw 文件或 archive 压缩包）。
2. 粘贴到页面输入框，点「生成加速链接」。
3. 选一个镜像点「下载」，或者「复制」链接贴到下载工具里。某个镜像打不开就换一个；都不行时用最下面的原链接。

## 原创与第三方说明

- **页面代码原创**：本仓库的 HTML/CSS/JS 为原创实现，未复制任何现有加速站的代码、文案或样式。
- **加速节点是第三方公开镜像服务**：页面只是把公开镜像的前缀拼到你的 GitHub 链接前面，本项目不运营这些节点，与其运营方无关。
- **可用性不保证**：镜像可能限速、失效或随时关闭，速度也因地区和时间而异。
- **文件完整性自行核对**：镜像属于第三方中转，下载后建议与 Release 页公布的 SHA256 等校验值对比；重要文件请优先使用原链接下载。

## 部署

纯静态单页，无构建步骤：把 `index.html` 放到 GitHub Pages、Netlify、Vercel 或任意静态服务器即可；本地双击打开也能用。

## 许可

[MIT](LICENSE)
