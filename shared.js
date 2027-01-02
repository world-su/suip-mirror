/* SuIP Mirror shared layer: theme, liquid-glass reveal, number-flow, fetch helpers.
   Native hand-replica of Motion/GSAP/NumberFlow behaviour; respects reduced-motion. */
"use strict";
window.SuIP=(()=>{
 const $=id=>document.getElementById(id);
 const esc=s=>String(s??"—").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
 /* theme: single binder for all pages; head inline script pre-applies saved theme */
 const store={get(){try{return localStorage.theme}catch(e){return null}},
  set(v){try{localStorage.theme=v}catch(e){}}};
 if(store.get()==="dark"||(!store.get()&&matchMedia("(prefers-color-scheme: dark)").matches))
  document.documentElement.classList.add("dark");
 const tb=$("themeBtn");
 if(tb&&!tb.dataset.themeBound){tb.dataset.themeBound="1";
  const sync=()=>{const d=document.documentElement.classList.contains("dark");
   tb.textContent=d?"浅色":"深色";tb.setAttribute("aria-label",d?"切换浅色模式":"切换深色模式")};
  sync();
  tb.addEventListener("click",()=>{document.documentElement.classList.toggle("dark");
   store.set(document.documentElement.classList.contains("dark")?"dark":"light");sync()});}

 /* i18n: one toggle for all pages, exact dictionary + phrase fallback so
    no Chinese UI text is left behind in EN mode. Proper nouns stay. */
 const I18N={
 "IP 纯净度":"IP purity","纯净度":"Purity","外部出口评估":"External exit","一键生图":"Create image",
 "下载分享图":"Download image","下载 PNG":"Download PNG","复制图片":"Copy image","长按图片也可保存":"Long-press image to save",
 "极纯净":"Very pure","有风险":"Risky","高风险":"High risk","一般":"Fair",
 "非 Tor":"Not Tor","Tor 出口":"Tor exit","代理信号":"Proxy signal","VPN 信号":"VPN signal",
 "无代理/VPN 信号":"No proxy/VPN signal","代理信号未知":"Proxy unknown","疑似代理/VPN":"Possible proxy/VPN",
 "黑名单命中":"Blacklisted","黑名单未命中":"Not blacklisted","黑名单未查到":"Blacklist n/a",
 "综合信誉、机房/住宅、代理/VPN/Tor 信号与黑名单实查估算。":"Reputation, hosting/residential, proxy/VPN/Tor signals and blacklist check.",
 "纯净度为公开信号综合估算：代理/VPN/Tor 来自 ipwho.is 安全信号，黑名单为 Spamhaus ZEN 实时查询；不构成账号可用性保证。":"Purity is an estimate from public signals (ipwho.is security + Spamhaus ZEN). Not an account guarantee.",
 "生图中…":"Rendering…","已复制，去粘贴分享吧":"Copied","复制不支持，长按图片保存":"Copy unsupported, long-press to save",
 "网络概览":"Network Overview","今日检测数":"Checks today","重新检测":"Re-check","检测中…":"Checking…","检测中":"Checking",
 "国内探测":"Domestic probe","外部探测":"External probe","类型判定中":"Classifying",
 "家庭住宅 IP":"Residential IP","机房 IP":"Hosting IP","类型未判定":"Type unknown","未知":"Unknown",
 "IP 信誉分":"IP reputation","👑 信誉分":"👑 Reputation","👑 满分信誉":"👑 Perfect score",
 "网络连通性":"Connectivity","查看更多":"More","查看全部":"View all","更多平台":"More platforms",
 "网站分流出口":"Site split exits","包含哪些站点":"Included sites","AI 访问概览":"AI access overview",
 "抖音 IP 位置":"Douyin IP location","抖音 IP 位置 · 专项推断":"Douyin IP location",
 "推断中…":"Inferring…","无法推断":"Cannot infer","重新推断":"Re-infer","字节端点 ms":"ByteDance ms",
 "按国内出口推断抖音看到的位置":"Inferring the location Douyin sees from the domestic exit",
 "国内探测失败":"Domestic probe failed","国内探测失败 · 显示外部出口":"Domestic probe failed · showing external exit",
 "检测失败":"Check failed","超时":"Timeout","可达":"Reachable","不可达":"Unreachable",
 "YouTube 画质流畅度":"YouTube quality smoothness","估算带宽 Mbps":"Est. bandwidth Mbps",
 "开始测速":"Start test","重新测速":"Retest","测速中…":"Testing…","待测":"Pending","测速失败":"Test failed",
 "检测大全":"All checks","出口检测":"Exit IP","泄露检测":"Leak check","测速":"Speed",
 "国内平台":"CN platforms","国外平台":"Global platforms","延迟":"Latency","指南":"Guide",
 "概览":"Overview","大全":"All","国内":"CN","国外":"Global","状态":"Status","网络":"Network","浏览器":"Browser",
 "当前出口":"Current exit","公网 IP":"Public IP","国家 / 地区":"Country / region","城市 / 运营商":"City / ISP",
 "重新检测出口":"Re-check exit","搜索本页入口":"Search this page","打开检测 →":"Open →","进入 →":"Enter →",
 "选择检测类型":"Choose a check","怎么判断地区":"How to tell the region",
 "出口IP检测":"Exit IP check","DNS/WebRTC泄露检测":"DNS/WebRTC leak check","测速与延迟":"Speed & latency",
 "国内平台地区检测":"CN platform regions","国外平台地区检测":"Global platform regions",
 "IP 检测大全":"IP check directory","综合 IP 检测":"General IP checks","国内 IP 检测":"CN IP checks",
 "DNS / WebRTC 泄露":"DNS / WebRTC leaks","测速 / 延迟":"Speed / latency","国内平台地区":"CN platforms",
 "国外流媒体":"Global streaming","AI 服务":"AI services","社交 / 通讯":"Social / messaging",
 "游戏平台":"Game platforms","科技 / 购物 / 金融":"Tech / shopping / finance",
 "微信":"WeChat","字节跳动":"ByteDance","淘宝":"Taobao","抖音":"Douyin","快手":"Kuaishou",
 "哔哩哔哩":"Bilibili","小红书":"Xiaohongshu","支付宝":"Alipay","京东":"JD","优酷":"Youku",
 "拼多多":"Pinduoduo","微博":"Weibo","知乎":"Zhihu","美团":"Meituan","网易云音乐":"NetEase Music",
 "QQ音乐":"QQ Music","腾讯视频":"Tencent Video","爱奇艺":"iQIYI","百度IP":"Baidu IP","百度地图":"Baidu Maps",
 "高德地图":"Amap","测速网":"SpeedTest.cn","IP镜首页":"SuIP home","IP镜全球延迟":"SuIP global latency",
 "站长工具IP":"Chinaz IP","腾讯云IP查询":"Tencent Cloud IP","微信网页版":"WeChat Web",
 "工具岛":"ToolIsland","邮闪":"SuTemp","SuLink 速连":"SuLink","更多项目：":"More projects:",
 "测速端点暂时连不上，稍后点重新测速再试。":"Speed endpoints unreachable right now; try again later.",
 "秒开":"Instant","流畅":"Smooth","偶尔缓冲":"Occasional buffering","卡顿":"Buffering","看不了":"Unwatchable",
 "预热中…":"Warming up…","分":" pts","个站点":" sites","国内出口（推断）：":"CN exit (inferred): ",
 "外部出口（推断）：":"External exit (inferred): ","按探测数据源归类，实际以各站点为准。":"Grouped by probe source; actual results vary by site.",
 "抖音大概率显示":"Douyin likely shows","国外出口 · 抖音可能显示海外/受限":"Foreign exit · Douyin may show overseas/restricted",
 "运营商未知":"ISP unknown","检测中…":"Checking…","重新检测":"Re-check",
 "深色":"Dark","浅色":"Light","扫码打开 IP镜":"Scan to open SuIP Mirror",
 "信誉分为 IP 类型与 ASN 信号的综合估算，不构成账号可用性保证。双探测分别走国内与国外数据源，分流环境下可能显示两个出口。":
 "Reputation is an estimate from IP type and ASN signals, not an account-usability guarantee. The two probes use domestic and external sources, so split routing may show two exits.",
 "可达性为浏览器实测，地区可用性取决于上方出口 IP。":"Reachability is measured in your browser; regional availability depends on the exit IP above.",
 "分段下载实测估算带宽，按各画质所需码率算流畅度。多轮测速约消耗 10–40 MB 流量。":
 "Bandwidth is estimated from segmented downloads; smoothness uses each quality's required bitrate. Uses about 10–40 MB.",
 "按国内探测出口 IP 推断：抖音同城/推荐大概率按这个省市算。抖音实际还会结合手机定位、GPS、SIM 卡与账号历史，可能与此不同。":
 "Inferred from the domestic exit IP: Douyin local/recommendations likely use this city. Douyin also uses phone location, GPS, SIM and account history, so it may differ.",
 "全局模式所有平台看到同一出口；规则模式国内可能直连、国外走代理。打开平台看语言货币、推荐地区、版权限制提示、商店价格，多站对比最准。":
 "In global mode every platform sees the same exit; in rule mode CN sites may go direct while others use the proxy. Compare language, currency, recommendations and store prices across sites.",
 "外部链接为各平台官方入口，地区判断为参考，不构成账号可用性保证。":
 "External links are official platform entries; region hints are reference only, not an account-usability guarantee.",
 "检测结果为公开数据与浏览器本地信号的综合估算，不构成账号可用性保证。":
 "Results are estimates from public data and local browser signals, not an account-usability guarantee.",
 "综合与国内检测站对比出口归属":"Compare exit location across general and CN checkers",
 "查真实IP与DNS是否泄露":"Check whether your real IP and DNS leak",
 "下载上传与全球延迟测速入口":"Download, upload and global latency tests",
 "抖音快手B站等国内平台看到的地区":"The region CN platforms like Douyin and Bilibili see",
 "流媒体/AI/社交/游戏/金融平台地区":"Streaming / AI / social / games / finance regions",
 "共 127 个入口，分 5 页，挑一类进去测。":"127 entries across 5 pages. Pick a category.",
 "综合与国内检测站对比出口归属，共 24 个入口，一键打开对比。":"Compare exit location across 24 general and CN checkers.",
 "查真实IP与DNS是否泄露，共 8 个入口，一键打开对比。":"Check real IP and DNS leaks across 8 entries.",
 "下载上传与全球延迟测速入口，共 8 个入口，一键打开对比。":"Download, upload and latency tests, 8 entries.",
 "抖音快手B站等国内平台看到的地区，共 20 个入口，一键打开对比。":"The region 20 CN platforms see.",
 "流媒体/AI/社交/游戏/金融平台地区，共 67 个入口，一键打开对比。":"Streaming / AI / social / games / finance, 67 entries.","DNS 查询":"DNS lookup","双解析器对比，一眼看出记录、TTL 与 DNSSEC 状态。":"Compare two resolvers: records, TTL and DNSSEC at a glance.","DNS 记录查询":"DNS record lookup","域名，如 example.com":"Domain, e.g. example.com","查询":"Look up","查全部常用记录":"Check all common records","邮箱记录体检":"Email record check","体检":"Check","记录类型速查":"Record types","用途":"Use","常见问题":"Common issues","域名 → IPv4 / IPv6 地址":"Domain to IPv4 / IPv6","改解析后旧缓存未过期，看 TTL":"Old cache after changes; watch TTL","别名指向另一域名":"Alias to another domain","根域名通常不能用 CNAME":"Apex domains usually cannot use CNAME","收信服务器与优先级":"Mail servers and priority","优先级数字越小越优先":"Lower number = higher priority","SPF、验证串等文本":"SPF and verification text","SPF 超过 10 次 DNS 查询会失效":"SPF breaks beyond 10 DNS lookups","权威服务器 / 区域起始":"Authoritative servers / zone start","换 DNS 服务商要改注册商处 NS":"Change NS at your registrar when switching DNS providers","限定可签发证书的 CA":"Limits which CAs may issue certificates","签证书失败先查 CAA":"Check CAA when issuance fails","IP 反向解析（反写 in-addr.arpa）":"Reverse DNS (in-addr.arpa)","发信 IP 无 PTR 易进垃圾箱":"Mail IPs without PTR often land in spam","全球延迟与测速":"Global latency & speed","16 个节点横向对比，再测下载与上传。":"Compare 16 nodes, then test download and upload.","全球节点延迟":"Global node latency","开始测试":"Start test","每节点次数":"Runs per node","自定义主机延迟":"Custom host latency","域名，如 github.com":"Domain, e.g. github.com","测 8 次":"Run 8 times","下载 / 上传测速":"Download / upload test","测下载":"Test download","测上传":"Test upload","延迟怎么读":"Reading latency","同城/邻近地区，游戏与会议都跟手。":"Same city/nearby: games and calls feel instant.","跨省或邻国，日常与视频无感。":"Cross-province/neighbor: fine for daily use and video.","跨洲常见，网页首开慢一拍。":"Typical cross-continent: first load lags a bit.","抖动更重要":"Jitter matters more","最大值与最小值差大，说明线路不稳，比平均值更影响体验。":"A big max-min gap means an unstable line; it hurts more than the average.","IPv6 检测":"IPv6 check","你的网络到底有没有 IPv6，多端点交叉验证。":"Does your network have IPv6? Cross-checked across endpoints.","你的 IPv6 支持情况":"Your IPv6 support","IPv6 就绪分":"IPv6 readiness","IPv4 出口":"IPv4 exit","IPv6 出口":"IPv6 exit","双栈优先":"Dual-stack preference","Cloudflare 落点":"Cloudflare colo","域名 AAAA 查询":"Domain AAAA lookup","查 AAAA":"Look up AAAA","IPv6 地址工具":"IPv6 address tool","展开 / 压缩、类型判断（全局单播、链路本地、ULA、回环、组播、文档保留段）。":"Expand/compress and classify (global, link-local, ULA, loopback, multicast, documentation).","如 2001:db8::1 或 fe80::1":"e.g. 2001:db8::1 or fe80::1","分析":"Analyze","没有 IPv6 怎么办":"No IPv6? What to do","先分清是运营商还是设备问题":"ISP or device?","路由器开启要点":"Router setup","代理软件的影响":"Proxy software impact","没有 IPv6 影响大吗":"Does it matter?","WHOIS / RDAP 查询":"WHOIS / RDAP lookup","域名、IP、ASN 的注册局登记信息，一次查清。":"Registry records for domains, IPs and ASNs in one place.","怎么看结果":"Reading results","域名状态":"Domain status","到期时间":"Expiry","IP 网段":"IP range","查不到联系人":"No contact shown","使用指南":"Guide","把每个数字读懂，再决定要不要换出口。":"Understand every number before switching exits.","三分钟上手":"3-minute start","1. 看出口":"1. Check exit","去首页 →":"Go home →","2. 看信誉":"2. Check reputation","看评分 →":"See score →","3. 查域名":"3. Check domains","4. 测速度":"4. Test speed","测延迟 →":"Test latency →","信誉分怎么读":"Reading the score","分数":"Score","含义":"Meaning","建议":"Advice","干净":"Clean","适合重要账号与 AI 服务，保持时区语言一致":"Good for important accounts and AI services; keep timezone/language consistent","可用，有可优化项":"Usable, with fixes","按检查项建议修：换出口、开 TUN 防泄露、调时区":"Follow the check hints: switch exit, TUN anti-leak, fix timezone","风险较高":"Higher risk","命中黑名单或真实 IP 泄露时，先换出口再登录重要账号":"If blacklisted or leaking, switch exit before signing in","数据源与限制":"Data sources & limits","功能":"Feature","数据源":"Source","限制":"Limit","IP 归属/ASN":"IP location/ASN","免费额度与限流，定位为城市级估算":"Free quotas; city-level estimates","黑名单":"Blacklists","6 个公开 DNSBL 经 DoH":"6 public DNSBLs via DoH","仅 IPv4；个别名单对公共解析器有限制":"IPv4 only; some lists limit public resolvers","Anycast 就近返回，非全球传播检测":"Anycast nearest answer, not global propagation","部分后缀无 RDAP；联系人常被隐藏":"Some TLDs lack RDAP; contacts often hidden","延迟/测速":"Latency/speed","浏览器 fetch、Cloudflare 测速端点":"Browser fetch, Cloudflare speed endpoint","含 TLS 握手；单连接带宽估算":"Includes TLS handshake; single-connection estimate","关联网段":"Related ranges","为 ASN 公布网段，非个人历史":"ASN-announced ranges, not personal history","自查清单":"Self-check list","勾选状态只存在你的浏览器。":"Checklist state stays in your browser.","重置清单":"Reset list","经 Cloudflare DNS-over-HTTPS（cloudflare-dns.com）查询，并与 Google DoH 对比一致性。浏览器直连公开接口，可能受网络与接口限流影响；TTL 为解析器缓存剩余秒数。":"Queries via Cloudflare DoH, compared with Google DoH. Browser-direct public APIs may rate-limit; TTL is remaining cache seconds.","一次查 MX、SPF（TXT）、DMARC（_dmarc TXT）、DKIM（需填 selector）。只判断记录是否存在与基本格式，不发信验证。":"Checks MX, SPF, DMARC and DKIM (selector needed). Existence and format only; no mail is sent.","DKIM selector（可选，如 default）":"DKIM selector (optional, e.g. default)","两个解析器结果不同，通常是 Anycast 就近返回或缓存未同步，不等于解析错误。状态码：0 正常，2 SERVFAIL，3 NXDOMAIN（域名不存在），5 REFUSED。":"Different answers usually mean Anycast or cache lag, not an error. Status: 0 OK, 2 SERVFAIL, 3 NXDOMAIN, 5 REFUSED.","浏览器向各地区域名入口发 fetch 计时（含 DNS+TLS 握手），不是 ICMP ping，数值会比真 ping 高；同一网络下横向对比、看抖动最有意义。入口为 Anycast 时实际落点由运营商路由决定。":"Browser fetch timing (incl. DNS+TLS), not ICMP ping, so values run higher. Compare nodes and jitter on the same network; Anycast landings depend on ISP routing.","经 Cloudflare 测速端点（speed.cloudflare.com）。下载约 25MB、上传约 10MB，流量敏感时慎点；结果受浏览器与单连接限制，通常低于运营商标称带宽。":"Via Cloudflare speed endpoint. ~25MB down, ~10MB up; mind your data. Browser/single-connection limits mean results run below ISP headline speeds.","多端点交叉检测：纯 IPv6 端点、双栈端点、Cloudflare trace。任一端点被代理规则改道都可能影响结论，故逐项列明。":"Cross-checks pure-IPv6, dual-stack and Cloudflare trace endpoints. Proxy rerouting can skew any one of them, so each is listed.","手机流量与宽带分别测：手机有、宽带没有，多半是路由器未开 IPv6（桥接/光猫拨号设置）；都没有则运营商未下发或套餐不支持。":"Test mobile data and broadband separately: mobile yes / broadband no usually means the router has IPv6 off; neither means the ISP/plan does not provide it.","WAN 侧选 DHCPv6 / SLAAC 获取前缀，LAN 侧开启 RA 广播与 DHCPv6-PD；改完重启路由器与终端再测。":"WAN: DHCPv6/SLAAC for the prefix; LAN: enable RA and DHCPv6-PD. Reboot router and devices, then retest.","很多代理默认只接管 IPv4，IPv6 可能直连泄露或被禁用。需要时在代理里开启 IPv6 支持并让 DNS 返回 AAAA。":"Many proxies handle IPv4 only; IPv6 may leak direct or be disabled. Enable IPv6 in the proxy and let DNS return AAAA if needed.","日常上网几乎无感；少数纯 IPv6 服务、直连联机与远程访问会受限。双栈是当前主流形态。":"Barely noticeable day to day; a few IPv6-only services, direct gaming and remote access are limited. Dual-stack is the norm.","支持域名、IPv4、IPv6、ASN（如 AS13335）。优先经 rdap.org 转向权威注册局；若被拦截，自动改走 IANA RDAP 引导文件直达注册局。部分注册局隐藏联系人（隐私保护），查不到邮箱属正常。":"Domains, IPv4, IPv6 and ASNs (e.g. AS13335). Via rdap.org to the authoritative registry, falling back to IANA bootstrap. Some registries hide contacts; missing email is normal.","clientTransferProhibited 是注册商锁，防误转出；pendingDelete 表示即将删除释放。":"clientTransferProhibited is a registrar lock; pendingDelete means release is imminent.","看 expiration 事件。过期后通常有宽限期与赎回期，价格与规则各注册商不同。":"Check the expiration event. Grace and redemption periods usually follow; prices vary by registrar.","startAddress–endAddress 是注册局登记的分配范围，不等于实际广播网段（见首页 RIPEstat）。":"startAddress–endAddress is the registered allocation, not the announced range (see RIPEstat on home).","GDPR 与隐私保护使多数域名隐藏邮箱；可经注册商的转发表单联系。":"GDPR/privacy hides most emails; use the registrar relay form.","首页顶部就是当前公网 IPv4/IPv6、归属地与运营商。开代理前后各测一次，变了才算接管成功。":"Home top shows your public IPv4/IPv6, location and ISP. Test before/after enabling a proxy; a change means takeover worked.","信誉分与 10 项检查：黑名单、泄露、时区语言一致性。标红项都有修复建议。":"Score plus 10 checks: blacklists, leaks, timezone/language. Red items include fix hints.","DNS 页查记录与邮箱体检；WHOIS 页查注册商、到期与状态。":"DNS page for records and email checks; WHOIS for registrar, expiry and status.","全球延迟横向对比节点，下载/上传单连接估算。抖动比平均更重要。":"Compare node latency; download/upload are single-connection estimates. Jitter beats averages.","评分是公开信号的加权估算（黑名单 DNSBL、代理标记、WebRTC/DNS 泄露、时区/语言/指纹），各平台风控权重不同，分数高不保证账号一定可用。":"The score is a weighted estimate (DNSBL, proxy flags, WebRTC/DNS leaks, timezone/language/fingerprint). Platform risk weights differ; a high score guarantees nothing.","为什么归属地和我实际城市对不上？":"Why is the location not my city?","IP 定位库按运营商登记与广播信息估算，宽带出口常落在省会或机房城市；代理出口则显示节点所在地。各库不一致时看首页多源对比表。":"Location databases estimate from ISP registration and announcements; broadband exits often land in provincial capitals, proxies show the node city. Compare sources on home.","开了代理，IP 还是没变？":"Proxy on, IP unchanged?","常见原因：代理规则走了直连、浏览器用了系统代理之外的设置、IPv6 绕过代理直连。逐项查：首页出口、IPv6 页、WebRTC 检查。":"Common causes: rules sent traffic direct, browser ignores system proxy, IPv6 bypasses. Check home exit, IPv6 page and WebRTC.","WebRTC 泄露怎么修？":"Fixing WebRTC leaks?","让代理以 TUN 模式接管 UDP，或在浏览器关闭 WebRTC。修完回首页看检查项是否转绿。":"Use TUN mode to capture UDP, or disable WebRTC in the browser. Recheck on home until it turns green.","机房 IP 和家宽 IP 区别？":"Hosting vs residential IP?","机房 IP 来自云服务商，多人共享、易被标记；家宽/移动 IP 来自运营商住宅段，信誉通常更好。首页连接类型会标注识别结果。":"Hosting IPs come from cloud providers, shared and easily flagged; residential/mobile IPs usually score better. Home labels the detected type.","延迟测试为什么比 ping 高？":"Why is latency higher than ping?","浏览器不能发 ICMP，只能用 fetch 计时，包含 DNS 与 TLS 握手。看相对快慢与抖动即可，不要和命令行 ping 直接比绝对值。":"Browsers cannot send ICMP; fetch timing includes DNS and TLS. Compare relative speed and jitter, not absolute ping values.","WHOIS 查不到联系邮箱？":"No WHOIS contact email?","隐私保护与 GDPR 使多数域名隐藏联系人，属正常现象。可通过注册商转发表单联系域名持有人。":"Privacy/GDPR hides most contacts; that is normal. Use the registrar relay form.","本站会记录我的查询吗？":"Does this site log my queries?","查询经浏览器直连公开接口（ipapi、Cloudflare/Google DoH、RDAP 注册局等），本站服务器只提供静态页面；最近查询只存在你浏览器的 localStorage。":"Queries go browser-direct to public APIs (ipapi, Cloudflare/Google DoH, RDAP). This server only serves static pages; recent queries stay in your localStorage."};
 const PHRASE=[["未检测到 IPv6 出口，见下方排查。检测耗时","No IPv6 exit detected; see troubleshooting below. Check took"],["无 IPv4（纯 IPv6 环境或端点不可达）","No IPv4 (IPv6-only or endpoint unreachable)"],["纯 IPv6 端点无响应","Pure IPv6 endpoint not responding"],["首页出口 IP 与预期一致（代理已接管）","Home exit IP matches expected (proxy active)"],["浏览器语言与账号地区不冲突","Browser language matches account region"],["IPv6 状态符合预期（双栈或已禁用）","IPv6 status as expected (dual-stack or disabled)"],["常用平台在场景评分中可达","Common platforms reachable in scenario scores"],["重要账号登录前复测一次","Re-check before signing in to important accounts"],["权威注册局/IANA 引导","authoritative registry / IANA bootstrap"],["标红项已处理","red items handled"],["WebRTC 无泄露","WebRTC: no leak"],["双栈可达","Dual-stack reachable"],["IPv4 出口","IPv4 exit"],["IPv6 出口","IPv6 exit"],["双栈端点无响应","Dual-stack endpoint not responding"],["系统优先用 IPv4（不代表没有 v6）","System prefers IPv4 (does not mean no v6)"],["纯 v6 端点","pure v6 endpoint"],["IPv6 优先","IPv6 preferred"],["trace 无响应","trace not responding"],["权威注册局","authoritative registry"],["未检测到","not detected"],["已完成","done"],["端点","endpoint"],["无响应","not responding"],["引导","bootstrap"],["未通过","failed"],["通过","passed"],["IP镜 · SUIP MIRROR","SUIP MIRROR"],["IP镜","SuIP"],["信誉分","reputation"],["文本","text"],
 ["端口","port"],["代理","proxy"],["指纹","fingerprint"],["风险","risk"],["解锁","unlock"],["状态","status"],
 ["抖动","jitter"],["带宽","bandwidth"],["番剧","anime"],["版权","copyright"],["地址","address"],
 ["数据源","sources"],["浏览器实测","browser tests"],["推断","inferred"],["大概率按这省市算","likely uses this city"],
 ["还会结合","also uses"],["手机","phone"],["历史","history"],["可能与此不同","may differ"],
 ["等","etc. "],["端点","endpoint"],["连通性","connectivity"],["实测","measured"],["返回","response"],
 ["热门","hot "],["搜索结果","search results"],["微信","WeChat"],["抖音","Douyin"],["快手","Kuaishou"],["小红书","Xiaohongshu"],["淘宝","Taobao"],
 ["京东","JD"],["爱奇艺","iQIYI"],["腾讯视频","Tencent Video"],["优酷","Youku"],["网易云","NetEase"],
 ["百度","Baidu"],["微博","Weibo"],["知乎","Zhihu"],["字节跳动","ByteDance"],["搜狐","Sohu"],
 ["卡","card"],["与","and "],["实际","actually "],["按","by "],["这","this "],["算",""],
 ["结合","uses "],["同城","local"],["推荐","recommendations"],
 ["地区可用性提示","region availability hint"],["地区可用提示","region availability hint"],
 ["地区限制提示","region restriction hint"],["地区不支持提示","unsupported-region hint"],
 ["版权地区限制","copyright region restriction"],["歌曲版权地区限制","music copyright region"],
 ["番剧地区片单","anime regional catalog"],["地区片单","regional catalog"],["地区片库","regional library"],
 ["片库语言","library language"],["地区站跳转","regional site redirect"],["地区站选择","regional site picker"],
 ["地区站","regional site"],["地区价格","regional price"],["地区可用","region availability"],
 ["地区内容","regional content"],["地区帖","regional posts"],["地区","region"],
 ["登录风控","login risk control"],["登录地区","login region"],["安全验证","security check"],
 ["验证码","captcha"],["风控","risk control"],["同城","local"],["推荐流","recommendations"],
 ["推荐","recommendations"],["热搜","trending"],["热榜","trending"],["发现页","discover page"],
 ["商店","store"],["货币","currency"],["配送","delivery"],["语言","language"],["价格","price"],
 ["可用性","availability"],["可用","availability"],["提示","hint"],["限制","restriction"],
 ["账号国家","account country"],["账号","account"],["曲库","catalog"],["首页","home"],
 ["页脚国家","footer country"],["条款国家版本","terms country version"],["国家","country"],
 ["检测","check"],["泄露","leak"],["归属地","location"],["归属","location"],["定位","location"],
 ["运营商","ISP"],["纯净度","purity"],["风险值","risk score"],["匿名度","anonymity"],
 ["时区","timezone"],["一致性","consistency"],["真实IP","real IP"],["服务器","server"],
 ["是否","whether "],["跳转","redirect"],["差异","differences"],["功能","features"],
 ["支付","payment"],["模型版本","model version"],["版本","version"],["节点","node"],
 ["全球","global"],["国内","CN"],["国外","global"],["测速","speed test"],["延迟","latency"],
 ["下载","download"],["上传","upload"],["多地","multi-location"],["对比","compare"],
 ["出口","exit"],["综合","general"],["扩展","extended"],["安全","security"],["解析查询","lookup"],
 ["查询","lookup"],["文本版","text version"],["纯公网IP","public IP only"],["公网","public"],
 ["官方","official"],["入口","entries"],["个",""],["入口","entries"],["判断","judge"],
 ["流媒体","streaming"],["游戏","games"],["社交","social"],["通讯","messaging"],
 ["科技","tech"],["购物","shopping"],["金融","finance"],["平台","platforms"],
 ["地图","maps"],["显示的","shown "],["漂移","drift"],["城市","city"],["是否",""],
 ["英国","UK "],["美国","US "],["机房","datacenter "],["colo地区","colo region"],
 ["标记","flag"],["类型","type"],["码","code"],["值","value"],["一致","consistency"],["版","version"],
 ["库","database"],["多","multi-"],["区","region"],["流","feed"],["发现","discover"],["登录","login"],
 ["脚","footer"],["片单","catalog"],["片库","library"],["站","site"],["淘","Taobao"],["音乐","Music"],
 ["探测","probe"],["归类","grouped"],["各站点为准","each site prevails"],["以","by "],["为准","prevails"],
 ["外部","external"],["大全","directory"],["诊断","diagnostics"],["网络","network"],["地址","address"],
 ["大概率","likely"],["省市","city"],["性",""],["页"," page"],["地",""],["宝",""],
 ["歌曲","song "],["各","each "],["点",""],["趋势","trending"],["语言/","language/"],["/","/"]];
 function trText(t){
  const key=t.trim();if(!key||!/[\u4e00-\u9fff]/.test(key))return t;
  if(I18N[key])return t.replace(key,I18N[key]);
  let out=key;
  for(const[a,b]of PHRASE)out=out.split(a).join(b);
  out=out.replace(/\s+/g," ").replace(/\s+\//g,"/").replace(/\/\s+/g,"/").trim();
  return t.replace(key,out);}
 let lang="zh";try{lang=localStorage.suipLang==="en"?"en":"zh"}catch(e){}
 const orig=new WeakMap();
 function applyI18n(){
  document.documentElement.lang=lang==="en"?"en":"zh-CN";
  if(!document._zhTitle)document._zhTitle=document.title;
  document.title=lang==="en"?trText(document._zhTitle):document._zhTitle;
  const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  const nodes=[];while(walk.nextNode())nodes.push(walk.currentNode);
  for(const n of nodes){
   if(n.parentElement&&/SCRIPT|STYLE/.test(n.parentElement.tagName))continue;
   if(!orig.has(n))orig.set(n,n.nodeValue);
   const zh=orig.get(n);
   const want=lang==="en"?trText(zh):zh;
   if(n.nodeValue!==want)n.nodeValue=want;}
  document.querySelectorAll("[placeholder]").forEach(el=>{
   if(!el.dataset.zhPh)el.dataset.zhPh=el.placeholder;
   el.placeholder=lang==="en"?trText(el.dataset.zhPh):el.dataset.zhPh;});
  const lb=$("langBtn");if(lb)lb.textContent=lang==="en"?"中文":"EN";}
 const iconrow=document.querySelector(".iconrow");
 if(iconrow&&!$("langBtn")){
  const b=document.createElement("button");b.className="iconbtn";b.id="langBtn";
  b.setAttribute("aria-label","Language / 语言");b.textContent=lang==="en"?"中文":"EN";
  b.addEventListener("click",()=>{lang=lang==="en"?"zh":"en";
   try{localStorage.suipLang=lang}catch(e){}applyI18n();});
  iconrow.insertBefore(b,iconrow.firstChild);}
 applyI18n();
 let i18nTimer=null;
 new MutationObserver(()=>{if(lang!=="en")return;
  clearTimeout(i18nTimer);i18nTimer=setTimeout(applyI18n,120);})
  .observe(document.body,{childList:true,characterData:true,subtree:true});
 /* copy buttons (skip ones index already bound) */
 document.querySelectorAll("[data-copy]").forEach(b=>{if(b.onclick)return;
  b.addEventListener("click",async()=>{const el=$(b.dataset.copy);const v=el?el.textContent.trim():"";
   const old=b.textContent;try{await navigator.clipboard.writeText(v);b.textContent="已复制"}
   catch(e){b.textContent="复制失败"}setTimeout(()=>b.textContent=old,1500)})});
 /* scroll reveal */
 if(!reduced&&"IntersectionObserver" in window){
  document.documentElement.classList.add("anim");
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){
   e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:0,rootMargin:"0px 0px 8% 0px"});
  document.querySelectorAll(".card").forEach(c=>io.observe(c));
  setTimeout(()=>document.querySelectorAll(".card").forEach(c=>c.classList.add("in")),900); /* fail-safe */
 }
 /* Number-flow: count with spring-ish ease + digit roll for IP-like strings */
 function num(el,to,{dec=0,suffix="",dur=750}={}){if(!el)return;
  if(reduced||!isFinite(to)){el.textContent=(+to).toFixed(dec)+suffix;return}
  const from=parseFloat(String(el.dataset.v||"0"))||0;el.dataset.v=to;
  if(el._raf)cancelAnimationFrame(el._raf);
  el.dataset.animating="1";
  const t0=performance.now();
  (function frame(t){const p=Math.min(1,(t-t0)/dur);
   const e=1-Math.pow(1-p,4); /* easeOutQuart, spring feel without overshoot on data */
   el.textContent=(from+(to-from)*e).toFixed(dec)+suffix;
   if(p<1)el._raf=requestAnimationFrame(frame);
   else{el._raf=null;delete el.dataset.animating}})(t0);}
 function digits(el,text){if(!el)return;
  if(reduced||!text||text==="—"){el.textContent=text;return}
  el.innerHTML=[...String(text)].map((ch,i)=>
   `<span class="nf-digit" style="--i:${i}">${esc(ch)}</span>`).join("");}
 /* Index page enhancement: animate score + IP when inline script updates them */
 const score=$("scoreNum");
 if(score&&!reduced){let last=null;
  new MutationObserver(()=>{if(score.dataset.animating)return;
   const v=parseFloat(score.textContent);
   if(isFinite(v)&&v!==last){last=v;num(score,v)}})
   .observe(score,{childList:true,characterData:true,subtree:true});}
 ["ipv4","ipv6"].forEach(id=>{const el=$(id);if(!el||reduced)return;let seen="";
  new MutationObserver(()=>{const t=el.textContent.trim();
   if(t&&t!=="—"&&t!==seen&&!el.querySelector(".nf-digit")&&/^[0-9a-fA-F:.]+$/.test(t)){
    seen=t;digits(el,t)}}).observe(el,{childList:true,characterData:true,subtree:true});});
 /* fetch helpers */
 async function jget(url,ms=10000,headers){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);
  try{const r=await fetch(url,{signal:c.signal,headers});if(!r.ok)throw new Error("HTTP "+r.status);
   return await r.json()}finally{clearTimeout(t)}}
 async function timed(url,ms=8000){const t0=performance.now(),c=new AbortController(),
  t=setTimeout(()=>c.abort(),ms);
  try{await fetch(url,{mode:"no-cors",cache:"no-store",signal:c.signal});
   return Math.round(performance.now()-t0)}catch(e){return null}finally{clearTimeout(t)}}
 const tag=(t,c="")=>`<span class="tag ${c}">${esc(t)}</span>`;
 /* YouTube quality smoothness: segmented download bandwidth estimate */
 const YT_Q=[["144p",.15],["240p",.3],["360p",.7],["480p",1.1],["720p",2.5],["720p60",3.5],
  ["1080p",5],["1080p60",7.5],["1440p",10],["1440p60",15],["2160p 4K",20],["2160p60",30]];
 function ytVerdict(r){ /* r = bandwidth / needed */
  if(r>=2.5)return[100,"秒开","var(--ok)"];
  if(r>=1.5)return[Math.round(88+12*(r-1.5)),"流畅","var(--ok)"];
  if(r>=1)return[Math.round(68+20*(r-1)/.5),"偶尔缓冲","var(--warn)"];
  if(r>=.55)return[Math.round(38+30*(r-.55)/.45),"卡顿","var(--bad)"];
  return[Math.max(5,Math.round(38*r/.55)),"看不了","var(--bad)"];}
 /* Accurate bandwidth: warm-up discarded, parallel connections, adaptive
    segment sizes, repeated rounds, outlier rejection, median of kept. */
 const YT_EPS=[
  {name:"Cloudflare",url:n=>"https://speed.cloudflare.com/__down?bytes="+n+"&r="+Math.random()},
  {name:"Cachefly",url:()=>"https://cachefly.cachefly.net/100mb.test?r="+Math.random()}];
 const median=a=>{const s=[...a].sort((x,y)=>x-y),m=s.length>>1;
  return s.length%2?s[m]:(s[m-1]+s[m])/2;};
 async function dlAgg(ep,conns,target,maxMs){
  /* Aggregate bytes across parallel connections; counting starts only after
     warm-up bytes arrive, so TCP slow-start / first-byte latency is excluded. */
  const ctrls=[],warm=Math.min(512000,target*.15);
  let bytes=0,startT=null,startBytes=0,endT=null,finished=false;
  const finish=()=>{if(finished)return;finished=true;endT=performance.now();
   ctrls.forEach(c=>{try{c.abort()}catch(e){}});};
  const timer=setTimeout(finish,maxMs);
  const one=async()=>{const c=new AbortController();ctrls.push(c);
   const r=await fetch(ep.url(Math.ceil(target/conns)+600000),
    {cache:"no-store",signal:c.signal});
   if(!r.ok||!r.body)throw new Error("HTTP "+r.status);
   const rd=r.body.getReader();
   for(;;){const{done,value}=await rd.read();if(done)break;
    bytes+=value.length;
    if(startT==null&&bytes>=warm){startT=performance.now();startBytes=bytes}
    if(bytes>=target){finish();break}}};
  const rs=await Promise.allSettled(Array.from({length:conns},one));
  clearTimeout(timer);if(endT==null)endT=performance.now();
  if(startT==null)throw (rs.find(r=>r.status==="rejected")||{}).reason||new Error("no data");
  const counted=bytes-startBytes,sec=(endT-startT)/1000;
  if(counted<500000||sec<.3)throw new Error("sample too small");
  return counted*8/sec/1e6; /* Mbps, steady-state window only */}
 async function measureBw(onProg){
  for(const ep of YT_EPS){
   const samples=[];
   try{
    onProg&&onProg("预热中…");
    await dlAgg(ep,2,1000000,5000); /* 1MB warm-up, discarded */
    for(const size of[4000000,10000000,25000000]){
     /* adaptive: cap each round at ~2.5s worth of the current estimate */
     const est=samples.length?median(samples):0;
     const target=est?Math.min(size,Math.max(2000000,est*1e6/8*2.5)):size;
     onProg&&onProg("测速中 "+(samples.length+1)+"/3…");
     samples.push(await dlAgg(ep,4,target,6500));}
    /* unstable link: extra rounds until spread settles (max 5) */
    while(samples.length<5&&Math.max(...samples)/Math.min(...samples)>1.6){
     const est=median(samples);
     onProg&&onProg("波动大，加测 "+(samples.length+1)+"…");
     samples.push(await dlAgg(ep,4,
      Math.min(10000000,Math.max(2000000,est*1e6/8*2.5)),6500));}
   }catch(e){if(samples.length<2)continue; /* else use what we have */}
   const med0=median(samples);
   let kept=samples.filter(v=>Math.abs(v-med0)/med0<=.4); /* drop outliers */
   if(kept.length<2)kept=samples;
   return{mbps:median(kept),n:samples.length,kept:kept.length,
    lo:Math.min(...kept),hi:Math.max(...kept),ep:ep.name};}
  throw new Error("all endpoints failed");}
 document.querySelectorAll("[data-yt]").forEach(card=>{
  const bwEl=card.querySelector(".ytbw .n"),rowsEl=card.querySelector(".ytrows"),
        btn=card.querySelector(".ytbtn"),note=card.querySelector(".ytnote");
  rowsEl.innerHTML=YT_Q.map(([q,need])=>
   `<div class="ytrow"><span class="ytq">${q} <small>${need}M</small></span>`+
   `<span class="ytbar"><i></i></span><span class="ytv" style="color:var(--mut)">待测</span></div>`).join("");
  let running=false;
  async function run(){if(running)return;running=true;btn.disabled=true;btn.textContent="测速中…";
   try{const res=await measureBw(m=>{btn.textContent=m}),mbps=res.mbps;
    num(bwEl,mbps,{dec:mbps<10?1:0,dur:900});
    [...rowsEl.children].forEach((row,i)=>{
     const[score,label,color]=ytVerdict(mbps/YT_Q[i][1]);
     const bar=row.querySelector(".ytbar i"),v=row.querySelector(".ytv");
     bar.style.background=color;
     requestAnimationFrame(()=>setTimeout(()=>{bar.style.width=score+"%"},i*55));
     v.textContent=score+"分 · "+label;v.style.color=color;});
    const top=[...YT_Q].reverse().find(([,need])=>mbps/need>=1.5);
    note.textContent="稳定带宽约 "+mbps.toFixed(1)+" Mbps（预热后测 "+res.n+" 次"
     +(res.kept<res.n?"，剔除异常值后 "+res.kept+" 次":"")
     +"取中位数，波动 "+res.lo.toFixed(1)+"–"+res.hi.toFixed(1)+" Mbps，4 连接并行 · "
     +res.ep+" 端点，非 YouTube 官方数据）。"
     +(top?"推荐最高流畅画质："+top[0]+"。":"当前带宽偏低，建议 360p 以下。")
     +"实际体验还受节点延迟、YouTube 服务器与时段影响。";
   }catch(e){bwEl.textContent="—";
    note.textContent="测速端点暂时连不上，稍后点重新测速再试。";
    [...rowsEl.children].forEach(row=>{row.querySelector(".ytv").textContent="测速失败"});}
   btn.disabled=false;btn.textContent="重新测速";running=false;}
  btn.addEventListener("click",run);
  /* auto-run when card scrolls into view */
  if("IntersectionObserver" in window){
   const io2=new IntersectionObserver(es=>es.forEach(e=>{
    if(e.isIntersecting){io2.disconnect();run()}}),{threshold:.15});
   io2.observe(card);
  }else run();});
 /* same-origin fallback: works whenever the page itself loads (CN-direct safe) */
 async function ownExit(){const d=await jget("/api/ip",5000);
  if(!d||!d.ip)throw new Error("no ip");return d}
 async function geoOf(ip){return jget("/api/geo?ip="+encodeURIComponent(ip),6000)}
 return{$ ,esc,num,digits,jget,timed,tag,reduced,ownExit,geoOf};
})();

/* today counter: daily unique visitors (server-side IP hash dedupe) */
(()=>{const en=()=>{try{return localStorage.suipLang==="en"}catch(e){return false}};
 const label=()=>en()?"Checks today":"今日检测数";
 function badge(){const s=document.createElement("span");s.className="todaycount";
  s.innerHTML='<span class="dot"></span><span class="tclab"></span><b>—</b>';
  s.querySelector(".tclab").textContent=label();return s}
 const spots=[];
 const head=document.querySelector(".headrow");
 if(head){const b=badge();head.after(b);spots.push(b)}
 const foot=document.querySelector("footer");
 if(foot){const b=badge();foot.append(document.createElement("br"),b);spots.push(b)}
 if(!spots.length)return;
 fetch("/api/today",{cache:"no-store"}).then(r=>r.ok?r.json():Promise.reject())
 .then(d=>{const n=+d.today||0;spots.forEach(s=>{const el=s.querySelector("b");
   if(matchMedia("(prefers-reduced-motion: reduce)").matches){el.textContent=n;return}
   const t0=performance.now(),dur=900;
   (function tick(t){const p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,3);
     el.textContent=Math.round(n*e);if(p<1)requestAnimationFrame(tick)})(t0)})})
 .catch(()=>spots.forEach(s=>s.remove()));})();
