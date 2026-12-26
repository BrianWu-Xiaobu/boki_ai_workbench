# BOKI AI 2.0 · 百人邀请内测

首版面向已授权资料。用户上传文字版企查查 PDF 或输入可访问的水母分享地址，系统按规则核算并生成报告、面谈提纲和补件清单。真实报告中的「AI 追问」需用户另行勾选。输入名称直接查企查查、实时工商补查、批量分析和收费暂未开放。

## 服务器与首发

适用独立 Linux 云主机，Node 24 单实例、SQLite 和 Caddy。宿主机需要 Docker Engine、带 up --wait 的 Compose 插件、curl、Bash。使用固定公网 IPv4 签发证书时还需要 systemd。80 和 443 需可用，应用端口及数据库无需对外开放。域名需指向本机。上线前核对所在地区、网络、备案、模型授权和企业资料处理范围。默认独占站点入口，已有反向代理时先适配现有入口。

将发布压缩包复制到服务器，在一个新的独立目录中解压，使用有 sudo 权限的交互式终端执行以下命令。配置文件由脚本在服务器本地创建。密钥不要写入聊天、代码、命令参数或部署包。

```sh
sudo bash deploy/launch.sh
```

按提示输入域名或固定公网 IPv4 和 DeepSeek 官方 API Key（隐藏输入）。默认直连 https://api.deepseek.com ，模型为 deepseek-flash。模型调用默认按每人每天 10 次、全站每天 500 次申请限制，最多 6 个并行请求。每次最多 1200 输出 token，超时或 DeepSeek 输出格式校验失败时合计最多重试一次，重试可能另计费。请在服务商处设置费用上限。

域名默认通过 Caddy 签发证书。固定 IP 路线用 Certbot 申请短期 IP 证书，持有人在申请时确认服务条款。首次签发时 80 端口须空闲。脚本配置每天两次续签检查，需监控证书有效期与 boki-renew.timer。仅在颁发机构和网络条件支持时可用。参考 [Caddy](https://caddyserver.com/docs/quick-starts/https) 和 [Let’s Encrypt](https://letsencrypt.org/2026/03/11/shorter-certs-certbot)。

脚本会构建镜像、检查中文 PDF 与浏览器、验证网关配置、启动服务，并通过 HTTPS 检查首页和健康状态。首次成功后自动生成 100 个个人码，保存在服务器受限目录 /opt/boki/secret/invites.csv。一人一码，持码即可登录相应账户。妥善保管，逐人发放，分发完安全移走清单并保留空的同名标识文件。登录会话最长 7 天。未实际完成以下检查前不要分发。

## 发布核验与运维

在服务器的 root 终端进入当前版本并设置操作命令。

```bash
cd /opt/boki/current
export RELEASE="$(cat .release)"
pilot_compose() { docker compose --env-file /opt/boki/production.env -f deploy/compose.yaml "$@"; }
pilot_compose ps
pilot_compose exec -T app node cloud/admin.cjs status
```

1. 确认模型用量授权后，执行 `pilot_compose exec -T app node cloud/smoke.cjs --model`。仅发送虚构数据，核对真实模型的引用校验结果。检查模型服务商的数据政策和计费。
2. 用两个独立账号核对无权互看、无法互删、退出后失效。分别提交合成 PDF、获准用于测试的水母链接和两份同主体资料。验证长记录、主体冲突、失败降级、AI 问答、下载和删除。检查真实资料中的数字、来源和提问，不能以模拟响应代替。
3. 核对重启后的队列与报告、24 小时到期、限额、监控和回退。先小批试用，按目标机实际的 CPU、内存、等待时间和出错率决定扩容。100 个用户是账号规模，并发解析默认为 2，单用户一次仅一个任务，最多 4 份同时上传。每人每天 15 个读取任务，全站每天 1000 个，额度日界按 UTC。
4. 停用账号前核对编号。命令 `pilot_compose exec -T app node cloud/admin.cjs disable 编号` 会停用该邀请码，清除对应会话和所有任务。补发新账号用 `umask 077; pilot_compose exec -T app node cloud/admin.cjs issue 1 > /opt/boki/secret/replacement-invites.csv`，请为每次补发使用新的文件名。补发不会恢复原始资料。
5. 更新用新目录再次执行 launch.sh。新服务启动或 HTTPS 核验失败时，脚本会尝试切回已记录的上一版。手动回退时进入旧目录，使用旧 .release 及同一配置执行 docker compose up -d --no-build --wait。数据库结构变更必须先检查版本兼容性。修改 Key 后强制重新创建 app 容器。保留/opt/boki/state 和 /opt/boki/secret，不将其打入镜像。监测磁盘、CPU、进程异常、证书与模型费用。单机版没有多机容灾。

## 数据范围

任务仅按登录账号查询。原文件和水母链接在等待和处理时暂存在 /opt/boki/state 的 SQLite，结束后清除原件。报告及提取内容可主动删除，提交满 24 小时后服务拒绝读取，后台每 30 秒清理，停机期间到期的内容在下次启动时清理。重启前未执行的任务继续排队，已中断任务需手动重新提交。服务器应使用受限账号和加密磁盘，避免将临时资料放入长期快照。用户已下载的文件由本人保管。

AI 仅在授权后收到问题、选定的汇总指标和 PDF 栏目标题线索。服务会尝试屏蔽问题中的企业名、长编号及链接，不能保证识别所有敏感信息。模型答案用于辅助面谈，不回写原报告；结构及引用检查不能保证回答事实准确。真实企业业务仍要复核。水母分享页结构、访问限制或网络变更可能导致读取失败。
