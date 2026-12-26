# 用法：右键"使用 PowerShell 运行"，或在此目录执行
#   .\push.ps1 -User 你的GitHub用户名
# 首次会弹出浏览器要求登录 GitHub（授权一次即可）

param(
  [Parameter(Mandatory = $true)][string]$User,
  [string]$Repo = "jindaishi-study"
)

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

$url = "https://github.com/$User/$Repo.git"
$existing = git remote get-url origin 2>$null
if ($LASTEXITCODE -eq 0 -and $existing) {
  git remote set-url origin $url
  Write-Host "已更新 origin 为 $url"
} else {
  git remote add origin $url
  Write-Host "已添加 origin: $url"
}

Write-Host "`n开始推送，若弹出 GitHub 登录窗口请完成授权……" -ForegroundColor Yellow
git push -u origin main

if ($LASTEXITCODE -eq 0) {
  Write-Host "`n推送成功。" -ForegroundColor Green
  Write-Host "在线地址：https://$User.github.io/$Repo/"
  Write-Host "打开仓库 Pages 设置：https://github.com/$User/$Repo/settings/pages"
  Write-Host "  → Source 选 Deploy from a branch，Branch 选 main，目录选 / (root)，Save"
} else {
  Write-Host "`n推送失败。常见原因：" -ForegroundColor Red
  Write-Host "  1. 仓库还没在 GitHub 上创建 —— 先去 https://github.com/new 建一个空的 Public 仓库（名字 $Repo，不要勾选 README）"
  Write-Host "  2. 登录窗口被关掉了 —— 重新运行本脚本，在弹窗里完成授权"
}
