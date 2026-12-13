# 余响唱片室

这是一个可重复部署的试听计划示例。网站只在浏览器本地保存时段与座位，无需真实用户数据。

## 项目结构

- dist/index.html 是静态入口，构建后同时提供 app/ 下的 React 预览。
- apps/frontend 使用 React 和 Vite。服务版从同一站点读取 /health 与 /api/hello。
- apps/backend 使用 Express 和 TypeScript，另提供 /api/version。
- ci 下的脚本负责校验、生成版本清单、构建、传输、检查服务和切回旧版本。
- ops 下保存 Nginx 和 systemd 示例配置。Node 22 只监听回环地址的 3000 端口。

## 本地构建

在 Node 22 的 Linux 环境中克隆仓库，进入根目录执行下列命令。

    export GITHUB_SHA="$(git rev-parse HEAD)"
    export GITHUB_REF=refs/heads/main
    bash ci/build.sh

生产进程从发布目录中的 backend/release.json 读取提交信息，启动前需要在环境中设置 READINESS=available。静态预览的部署目录为 staging/pages，服务版制品在 staging/release。不要把本地密钥或环境文件加入仓库。

## 工作流

向 main 推送或提交拉取请求都会执行校验、测试和构建。只有 main 上的推送和手动运行才会发布。GitHub 托管环境中，启用 Pages 的工作流发布源后设置仓库变量 PAGES_ENABLED=true。另行部署 Linux 服务时，还需启用 ECS_ENABLED，配置 ECS_HOST、ECS_USER、ECS_SSH_PRIVATE_KEY 与独立核对的 ECS_SSH_KNOWN_HOSTS。

部署账户只需拥有 /srv/cicd-demo 的实验目录和重启 cicd-demo.service 的权限。每次发布创建按提交编号命名的目录。健康检查返回 ok 且页面、接口的提交编号都一致后，才认定成功。失败时尝试切回之前的发布目录，恢复后仍保留本次任务的失败退出码。
