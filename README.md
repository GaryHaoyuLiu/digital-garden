# Digital Garden · 花园门口

完整解压后打开 `index.html`，无需安装依赖或使用服务器。入口的五行文字分别直达学习资料、研究项目、兴趣爱好、发现的好东西和随机的灵感。右下角的拱门图标可回到这里。

### 浏览

- 进入后，滚轮、触屏滑动、上下键和下方箭头只浏览当前花丛。卡片首尾相接，当前位置显示在两枚箭头之间。点击上方标签切换；键盘聚焦标签后可用左右键移动，Enter 或空格确认。再次点当前标签回到本区顶部。
- 点击卡片直接阅读米白色整页文章；不用开启浏览器全屏。点“返回花园”或按浏览器后退键可回到阅读前的位置。点花心随机读本区的一篇。右下角列表或 I 键打开全文目录，Esc 关闭；不在阅读时按 Esc 返回入口。浏览器地址里的 #garden-study、#garden-research 等可直达各区，#margin 可直达单篇手记。
- 叶声默认关闭。系统开启“减少动态效果”时使用短淡变，关闭叶幕与视差。直线、雷达、几何多边形、星图和正弦曲线五种图形在 `art.js` 和 `art.css` 中。

### 换成自己的内容

用文本编辑器打开 `content/notes.js`，保存为 UTF-8 后刷新即可。内含的手记是可替换示例，不代表真实个人经历。

- `signature` 为入口双行标题。每组 `districts` 配置区名、标题、插画和 `notes`（本区手记 ID 的排列顺序），建议保留原分区 ID。
- 每篇手记在顶层 `notes` 数组中定义。复制一项并填写新的唯一 ID、题目、摘要、日期、正文段落数组以及相关文章 ID，然后在对应区的 ID 列表中加入它。保持 ID 不变可以延续原链接。正文用纯文本；替换示例后可设 `demo: false`。
- 只上传适合公开的内容，仓库源文件也可能公开可见。

### GitHub Pages

1. 将解压出的 **内容** 放入仓库的发布分支根目录（通常是 `main`）。最外层应直接看到 `index.html`、`garden.js`、`garden.css`、`art.js`、`art.css`、`layers.css`、`assets/`、`content/` 和隐藏文件 `.nojekyll`，不要只提交 ZIP，也不要额外套一层文件夹。
2. 在仓库 **Settings → Pages → Build and deployment**，选择 **Deploy from a branch**，下方选 `main` 和 `/(root)`，保存。如果实际分支名不同，用自己的分支名。
3. 发布完成后打开 Pages 显示的网址。资源均为相对路径，可在 `https://用户名.github.io/仓库名/` 这样的子路径使用。若不见图片，请先核对文件名大小写和目录结构。
4. 以后只需提交更新后的文件即可。此包本身不会部署或同步任何内容。

[GitHub 官方 Pages 文档](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

### 图层与动效

- `assets/gate/` 里的五张 PNG 可单独替换：grove（远景）、glade（林间光）、arbor（拱门）、blades（下方前景）、branches（上方枝叶）。建议替换时保留尺寸与透明边缘，位置、视差和风动在 `layers.css`。
- `art.js`、`art.css` 管理花区图形和双侧各三重叶幕。翻开文章会暂停装饰动画；可在系统无障碍选项开启减少动态效果。

### 设计与素材

- 构图和交互参考：[Dan Pham 的数字花园文章](https://danphamx.medium.com/prompt-guide-how-to-vibe-code-a-digital-garden-that-looks-cool-af0a9f6b60a5) 与 [架构说明](https://github.com/danphamx/digital-garden-template)。本站为独立的原生 HTML/CSS/JS 实现，没有复用原文正文、项目代码、截图、绘画或录音。
- `assets/` 下八张 WebP 是为此站生成的独立绘画图层。点击声与叶声使用浏览器 Web Audio 合成。无第三方请求或访问统计。
- 字体来自 [Cormorant Garamond](https://github.com/google/fonts/tree/main/ofl/cormorantgaramond) 与 [Outfit](https://github.com/google/fonts/tree/main/ofl/outfit) 的本地拉丁字形子集，制作了 WOFF 格式；两者的 SIL OFL 1.1 许可随附在 `assets/fonts/`，请一并保留。中文使用设备系统字体。


