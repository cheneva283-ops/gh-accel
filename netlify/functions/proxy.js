// gh-accel 自建中转：只流式转发 GitHub 公开文件，不依赖第三方镜像。
// 安全边界：https + 域名白名单 + 路径白名单 + 逐跳校验重定向，防 SSRF。

const ENTRY_HOSTS = new Set([
  "github.com",
  "raw.githubusercontent.com",
  "codeload.github.com",
]);

// GitHub Release 下载会 302 到这些官方资产域名，只允许作为重定向目标。
const REDIRECT_HOSTS = new Set([
  ...ENTRY_HOSTS,
  "release-assets.githubusercontent.com",
  "objects.githubusercontent.com",
  "media.githubusercontent.com",
]);

const MAX_URL_LENGTH = 4096;
const MAX_REDIRECTS = 5;

function fail(status, message) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

// 入口 URL 校验：返回 URL 对象或错误字符串。
function validateEntry(raw) {
  if (!raw) return { error: "缺少 url 参数" };
  if (raw.length > MAX_URL_LENGTH) return { error: "链接太长" };
  let u;
  try { u = new URL(raw); } catch { return { error: "链接格式不正确" }; }
  if (u.protocol !== "https:") return { error: "只支持 https 链接" };
  if (u.username || u.password) return { error: "链接不能带账号密码" };
  if (u.port && u.port !== "443") return { error: "不允许自定义端口" };
  const host = u.hostname.toLowerCase();
  if (!ENTRY_HOSTS.has(host)) return { error: "只允许 github.com / raw.githubusercontent.com / codeload.github.com" };
  if (host === "github.com") {
    // 只放行可下载路径，仓库主页、API 等一律拒绝。
    const ok = /^\/[^/]+\/[^/]+\/(releases\/download\/[^/]+\/.+|archive\/.+)$/.test(u.pathname);
    if (!ok) return { error: "只支持 Release 文件或 archive 压缩包链接" };
  }
  u.hash = "";
  return { url: u };
}

// 重定向目标校验：https + 官方资产域名白名单 + 无凭据/自定义端口。
function validateRedirect(raw, base) {
  let u;
  try { u = new URL(raw, base); } catch { return null; }
  if (u.protocol !== "https:") return null;
  if (u.username || u.password) return null;
  if (u.port && u.port !== "443") return null;
  if (!REDIRECT_HOSTS.has(u.hostname.toLowerCase())) return null;
  u.hash = "";
  return u;
}

function fileNameFrom(url, upstream) {
  const cd = upstream.headers.get("content-disposition") || "";
  const m = cd.match(/filename\*?=(?:UTF-8''|")?([^";]+)/i);
  let name = m ? decodeURIComponent(m[1].replace(/"$/, "")) : "";
  if (!name) {
    const last = url.pathname.split("/").filter(Boolean).pop() || "download";
    try { name = decodeURIComponent(last); } catch { name = last; }
  }
  // 去掉路径分隔符和控制字符，防止响应头注入。
  return name.replace(/[\/\\\r\n"]/g, "_").slice(0, 200) || "download";
}

export default async (req) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    return fail(405, "只支持 GET / HEAD");
  }
  const target = new URL(req.url).searchParams.get("url");
  const checked = validateEntry(target);
  if (checked.error) return fail(400, checked.error);

  // 透传 Range / 条件请求头，支持断点续传和下载工具分片。
  const fwdHeaders = { "user-agent": "gh-accel/1.0 (+https://github.com/cheneva283-ops/gh-accel)" };
  for (const h of ["range", "if-range", "if-none-match", "if-modified-since"]) {
    const v = req.headers.get(h);
    if (v) fwdHeaders[h] = v;
  }

  let current = checked.url;
  let upstream = null;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
      upstream = await fetch(current, {
        method: req.method,
        headers: fwdHeaders,
        redirect: "manual",
        signal: controller.signal,
      });
    } catch {
      clearTimeout(timer);
      return fail(502, "连接 GitHub 失败，请稍后再试或用原链接");
    }
    clearTimeout(timer); // 只限制等响应头的时间，不掐断大文件流式传输

    if (upstream.status >= 300 && upstream.status < 400) {
      const loc = upstream.headers.get("location");
      if (!loc) break;
      if (hop === MAX_REDIRECTS) return fail(502, "重定向次数太多");
      const next = validateRedirect(loc, current);
      if (!next) return fail(502, "GitHub 重定向到了不允许的域名，已拦截");
      // 丢弃中间响应体，避免连接泄漏
      try { await upstream.body?.cancel(); } catch {}
      current = next;
      continue;
    }
    break;
  }

  if (!upstream) return fail(502, "上游无响应");
  if (upstream.status === 404) return fail(404, "GitHub 上找不到这个文件，检查链接是否正确");
  if (upstream.status >= 400 && upstream.status !== 416) {
    return fail(502, `GitHub 返回了 ${upstream.status}，请稍后再试或用原链接`);
  }

  const headers = new Headers();
  for (const h of ["content-type", "content-length", "content-range", "accept-ranges", "etag", "last-modified"]) {
    const v = upstream.headers.get(h);
    if (v) headers.set(h, v);
  }
  if (!headers.has("accept-ranges")) headers.set("accept-ranges", "bytes");
  const name = fileNameFrom(current, upstream);
  headers.set("content-disposition", `attachment; filename*=UTF-8''${encodeURIComponent(name)}`);
  headers.set("cache-control", "private, no-store");
  headers.set("x-content-type-options", "nosniff");

  // 流式转发，不把整个文件读进内存。
  return new Response(req.method === "HEAD" ? null : upstream.body, {
    status: upstream.status,
    headers,
  });
};

export const config = { path: "/.netlify/functions/proxy" };
