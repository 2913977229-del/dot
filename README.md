# 五马山求真漫游 V6.2.10

此版从 V6.2.9 移除南门外卖架、喷泉、底座、水波动画和专属碰撞。保留原铺装、双侧台阶、岗亭、青云梯、楼号及校名红字。校名白天弱发光，傍晚增强。

## 离线试玩

用支持 WebGL 的桌面 Chrome 或 Edge 打开 `Qiuzhen_v6_2_10.html`。如刚拉取源码，请先按下一节生成此文件。打开右上地图，点「南门」。WASD 移动，拖动转向，滚轮调整视距。任一 Shift 单按切换冲刺，电梯门口按 E 或点提示。点「傍晚」与「白天」切换。触屏可用摇杆。未验证手机真机性能。

## 从干净的 Git 工作树重建

在仓库根目录运行以下命令。仅需 Python 3 标准库。Windows 可用 `py -3 rebuild.py`。无需 npm、联网、服务器或 Git LFS。脚本会重新生成同名 HTML，请编辑源码并保存更改。

```sh
python3 rebuild.py
sha256sum -c SHA256SUMS.txt
```

Windows PowerShell 可用 `Get-FileHash .\Qiuzhen_v6_2_10.html -Algorithm SHA256` 核对生成物。基线 HTML 的 SHA-256 为 `e177f2931710047ff2f58a165fbc3baa9057e36b8cc695769a988a9a6a5b2cab`。校验清单针对本次发布，后续修改源码应更新校验值。

## 最小独立源码树

```text
.
├── .gitattributes
├── .gitignore
├── README.md
├── SHA256SUMS.txt
├── THREE-LICENSE.txt
├── rebuild.py
├── scene.js
├── shell.html
└── three.min.js
```

构建仅读取 `scene.js`、`shell.html`、`three.min.js`，并由 `rebuild.py` 逐字节内嵌到成品。保留 LF 行尾和库文件原字节。场景、地形、材质、文字、碰撞与移动逻辑都在 `scene.js`。界面和样式在 `shell.html`。源码里提到的照片名仅为建模参考，无需提供照片。字体由浏览器在本机选择。

完整交付包另带离线成品和 `checks/`。最小源码包不含这两项。两种包均可独立重建。完整包可选回归使用 Node.js 24、Playwright 1.62.1 和本地 Chromium。先用 `node checks/route.cjs` 检查路线。将 BROWSER 环境变量设为本机 Chromium 可执行文件后，运行 `node checks/lift.cjs` 测试离线入口与交互，运行 `node checks/render_gate.cjs` 从同一 HTML 内置机位导出图片。测试依赖不影响正常游戏。

## 来源和使用范围

项目继承五马山校园漫游 V6.2.9，上一版 HTML SHA-256 为 `0fb8fecebbaa60b20529d1f2584bcdf9064d07b134c669a218b65c043538cb32`。唯一随游戏内嵌的第三方库沿用该版 Three.js r160，库头声明 MIT，见 THREE-LICENSE.txt。项目上游为 https://github.com/mrdoob/three.js/tree/r160 。本次核对了库头和运行时版本，未与上游发布包逐字节比对。

Three.js 的 MIT 许可仅覆盖该库。工程未给其余代码、学校名称、标识及建筑表现另授公开许可。校园模型依据既有工程、照片和现场反馈近似制作，未独立确认第三方素材衍生使用、公开发布或商业使用权限。对外分发前请核对相应权利，并随附第三方许可。包内不含参考照片、录屏或账号信息。
