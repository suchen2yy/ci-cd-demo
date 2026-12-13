# 余响唱片室

[打开 React 试听页](https://suchen2yy.github.io/ci-cd-demo/) · [查看自动检查和发布](https://github.com/suchen2yy/ci-cd-demo/actions/workflows/ci.yml) · [查看每周首页的独立仓库](https://github.com/suchen2yy/github-cicd-practice)

可以查看唱片简介、选择时段和座位，并在刷新后找回自己的计划。计划只保存在本机浏览器，不会提交真实预约。Pages 提供静态预览，右上角显示版本及提交号。服务版另外检查后端状态。

## 如何确认一次提交已发布

1. 在 Actions 打开对应提交。构建任务会分别安装前端和后端的锁定依赖，执行 ESLint、测试、Vite 打包和 TypeScript 编译。
2. 查看任务摘要中的测试统计和接口检查结果。工作流在临时 Linux 执行器上启动编译后的 Express，核对未就绪的 503、就绪的 200、未知路由的 404，并对照前后端提交号。
3. 主分支通过检查后发布 React 静态版。打开[版本文件](https://suchen2yy.github.io/ci-cd-demo/version.json)，与页面右上角和工作流的提交号核对。拉取请求只执行构建和测试。

## 工程入口

| 路径 | 用途 |
| --- | --- |
| `apps/frontend` | React、Vite、试听计划状态与测试 |
| `apps/backend` | TypeScript、Express 和 HTTP 接口测试 |
| `.github/workflows/ci.yml` | 按事件执行检查、构建和发布 |
| `.github/workflows/static.yml` | 把当前工作流生成的静态制品发布到 Pages |
| `.github/workflows/deploy-ecs.yml` | 按需把已测试的制品部署到 Linux |
| `ci/build.sh`、`ci/smoke.sh` | 构建、生成 SHA-256 清单并验证接口 |
| `ci/deploy.sh`、`ci/activate.sh` | SSH、rsync、健康检查和失败回滚 |
| `ops` | Nginx 站点、systemd 单元和示例就绪配置 |

## 在本地运行

在安装了 Git、Node.js 22、npm 和 Bash 的 Linux 环境中，从仓库根目录运行以下命令。

```bash
export GITHUB_SHA="$(git rev-parse HEAD)"
export GITHUB_REF=refs/heads/main
bash ci/build.sh
cd staging/release/backend
npm ci --omit=dev --ignore-scripts
READINESS=available PORT=3000 npm start
```

另开终端，从仓库根目录执行 `cd apps/frontend && RELEASE_SHA="$(git rev-parse HEAD)" npm run dev`。Vite 会把 `/api` 与 `/health` 代理到 3000 端口。

## Linux 部署与故障记录

启用独立 Linux 部署前，先为目标主机安装 Node.js 22、rsync、Nginx 和 systemd 服务，核对 Node 路径及主机指纹。为专用账户配置发布目录和服务重启权限。配置仓库机密 `ECS_HOST`、`ECS_USER`、`ECS_SSH_PRIVATE_KEY` 和 `ECS_SSH_KNOWN_HOSTS`，再启用仓库变量 `ECS_ENABLED=true`。未配置服务器时部署任务会跳过，Pages 和接口检查仍可独立运行。

在本地 Ubuntu 实验环境中，[端口类型错误](https://github.com/suchen2yy/ci-cd-demo/commit/3dd6abd804fa2e12c8afb2003d615e2aef704d90)阻止了新版本上传，[就绪配置错误](https://github.com/suchen2yy/ci-cd-demo/commit/967d62e2f7bc834098b87e7d03ef5d921fc34af2)触发了自动回滚。可查阅[最后一次本地修复](https://github.com/suchen2yy/ci-cd-demo/commit/451753c62ae74513ddde1c2e4745bc24ca71fc99)以及后续托管工作流的运行记录。
