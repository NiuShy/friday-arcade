# Friday Arcade · 互联网牛马游戏厅

[打开游戏厅](https://niushy.github.io/friday-arcade/)

十款游戏共用一个首页，支持电脑和手机。多人玩法在同一台设备上进行。

| 游戏 | 操作 | 源码 |
| --- | --- | --- |
| [赛博烟摊](https://niushy.github.io/friday-arcade/smoke.html) | 按住点火或吸烟，松开吐烟，A 弹灰，仅供成人 | [smoke](games/smoke) |
| [被 AI 优化之后](https://niushy.github.io/friday-arcade/life.html) | 点击职业规划 100 天生活，浏览器本机存档 | [life](games/life) |
| [Vibe Coding 之神](https://niushy.github.io/friday-arcade/god.html) | 点击组队，空格叫停，回车合并 | [god](games/god) |
| [Vibe Coding 幸存者](https://niushy.github.io/friday-arcade/vibe.html) | WASD 或拖动移动，空格或 Ctrl+Z 清场，1–3 升级 | [vibe](games/vibe) |
| [老板来了，快切 IDE！](https://niushy.github.io/friday-arcade/ide.html) | 空格切屏，按 1、2 回答老板的追问 | [ide](games/ide) |
| [摸鱼别被抓！](https://niushy.github.io/friday-arcade/slack.html) | 空格或点击切屏，躲过领导的检查 | [slack](games/slack) |
| [狂沙拉力 3D](https://niushy.github.io/friday-arcade/rally.html) | 方向键驾驶，Shift 漂移，手机横屏 | [rally](games/rally) |
| [周五禁止上线](https://niushy.github.io/friday-arcade/friday.html) | WASD 移动，空格冲刺 | [friday](games/friday) |
| [今晚必须上线](https://niushy.github.io/friday-arcade/launch.html) | 点击工位或按 1、2、3 分工，空格上线 | [launch](games/launch) |
| [谁把线上搞挂了](https://niushy.github.io/friday-arcade/incident.html) | 点击同事和线索，支持单人调查和五人聚会 | [incident](games/incident) |

## 运行和检查

直接打开根目录的 `index.html` 即可运行。开发命令使用 Node.js 18 或更新版本，无需安装依赖。

| 命令 | 用途 |
| --- | --- |
| `npm test` | 检查游戏清单、页面引用和脚本语法 |
| `npm run build` | 把各款游戏的样式和脚本内联到 HTML，生成可离线分发的 `arcade/` |
| `npm start` | 重新打包并在 http://127.0.0.1:4173 预览，修改源码后重启即可 |

## 维护与发布

- 根目录的 HTML 文件保留各款游戏的公开网址。修改游戏逻辑和样式时，编辑 `games/<游戏标识>/` 下的文件。
- 在 [catalog.js](catalog.js) 调整首页顺序、名称、介绍和配色，随后运行 `npm run build`，将生成的 `index.html` 和清单一起提交。新增游戏时，在根目录添加同名 HTML，在清单登记标识、标题、模式、说明、主题色和预览裁切参数（左、上、宽）。预览以 1330 × 870 为基准。赛车使用静态封面，避免在大厅加载 3D 场景。
- 提交前运行 `npm test`，并从首页逐个打开受影响的游戏。GitHub Pages 直接发布 `main` 分支根目录。合并或推送后可在 [Actions](https://github.com/NiuShy/friday-arcade/actions) 查看发布进度。
- 离线包、旧版压缩文件和本地预览图不参与版本管理。修改 `arcade/` 中的文件会在下次打包时被覆盖。

赛车使用本地 [Three.js](vendor/three.min.js)，文件头保留了 MIT 许可与版权声明。
