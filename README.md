# 星核工厂 · 3D 增量宇宙

一个无需安装的单页 3D 增量游戏，使用原生 HTML、CSS、JavaScript 与 WebGL 绘制核心场景。

## 运行
直接打开 `index.html` 即可游玩。无需构建步骤或第三方依赖。在线版本由 GitHub Pages 在浏览器自动化测试通过后发布；发布地址为 [星核工厂在线版](https://libingyi19-arch.github.io/-/)（首次部署完成后生效）。

## 玩法
- 点击「脉冲采集」或 3D 星核，获取星尘能量。
- 建造采矿无人机、轨道精炼站、量子采集阵列与戴森微型环，获得自动产能。
- 升级星核共振，提升点击效率与设施产能。
- 累计采集达到要求后启动星门跃迁，重置当前进度并获得永久产能加成。
- 游戏每 5 秒自动保存；再次打开时按离线时长结算收益（最多 8 小时，按正常产能的一半计算）。

## 技术
- 原生 WebGL 3D 场景，无外部库。
- 响应式界面，支持桌面与移动浏览器。
- 存档保存在浏览器 localStorage。

## 自动化浏览器验证

仓库配置了 GitHub Actions：每次向 `main` 推送或手动触发时，使用 Chromium 实际打开游戏页面，检查 WebGL 初始化、点击采集、设施购买、核心升级、移动端画布和自动存档回读，并将浏览器异常作为失败处理。

本地运行测试需要 Node.js、npm 与 Playwright Chromium：

```bash
npm install
npx playwright install chromium
python3 -m http.server 4173
npm run test:smoke
```
