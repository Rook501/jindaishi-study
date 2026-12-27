# 推送到 Gitee（码云）
# 用法：. \push-gitee.ps1 -User 你的Gitee用户名        （仓库名默认 jindaishi-study）
# 首次推送会提示输入 Gitee 的账号和密码（或私人令牌）

param(
  [Parameter(Mandatory = $true)][string]$User,
  [string]$Repo = "jindaishi-study"
)

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

$url = "https://gitee.com/$User/$Repo.git"
$existing = git remote get-url gitee 2>$null
if ($LASTEXITCODE -eq 0 -and $existing) {
  git remote set-url gitee $url
  Write-Host "已更新 gitee 远程为 $url"
} else {
  git remote add gitee $url
  Write-Host "已添加 gitee 远程: $url"
}

Write-Host "`n开始推送……首次会提示输入 Gitee 用户名与密码/令牌" -ForegroundColor Yellow
git push -u gitee main

if ($LASTEXITCODE -eq 0) {
  Write-Host "`n推送成功。" -ForegroundColor Green
  Write-Host "接下来两步（只能在网页上点）："
  Write-Host "  1. 打开 https://gitee.com/$User/$Repo"
  Write-Host "  2. 点【服务】→【Gitee Pages】→ 分支选 main、部署目录留空（根目录）→ 勾选【强制 HTTPS】→ 点【启动】"
  Write-Host "`n上线地址：https://$User.gitee.io/$Repo/"
} else {
  Write-Host "`n推送失败。常见原因：" -ForegroundColor Red
  Write-Host "  1. Gitee 上还没建仓库 —— 去 https://gitee.com/projects/new 建一个公开空仓库（名字 $Repo，不要勾选初始化 README）"
  Write-Host "  2. 账号或密码错误 —— 可用【私人令牌】代替密码：Gitee → 设置 → 私人令牌"
}
