# 陈梅老师学术主页维护手册

## I. 修订记录

> 若修改代码，建议编辑此文件并留存更新日志

`v1.0` 2026年12月20日首次编写此手册。

## II. 发布与项目交接

1. 全站所有内容均依赖 `config.json` 配置文件。在 `config.json` 填写课题组名称、教师信息和各栏目内容。中英文需要分别维护，自行翻译。
2. 照片、插图和视频放在 `media/`，文档等下载文件放在 `resources/`。
3. 把解压后的文件和目录上传到 GitHub Pages 发布目录，确保 `index.html` 和 `config.json` 位于同一层。
4. 日常更新只需提交修改过的 `config.json` 和新增或变动的媒体、附件。
5. 网站通过 HTTP 或 HTTPS 读取唯一的内容文件 `config.json`。修改配置并提交后，等待 GitHub Pages 发布即可。

## III. 配置字段

| 路径 | 用途 |
| --- | --- |
| `defaultLanguage` | 默认语言可设为 `zh`、`en` 或 `auto`。链接指定的语言和访客主动选择的语言优先 |
| `group` | 页首和页脚的课题组名称。版权年份由浏览器计算 |
| `profile.photo` | 老师照片的相对路径，建议竖版 4∶5。 |
| `profile.name`、`profile.position` | 分项页左栏的姓名和职称 |
| `profile.intro` | 主页照片右侧的 Markdown。可用一级标题写姓名、二级标题写职称，再写联系信息 |
| `home` | 主页导航下方的 Markdown 正文 |
| `pages` 下各栏目的 `title` | 页面大标题，纯文本 |
| `published` | 发布日期，按配置原样显示，留空时隐藏整行 |
| `content` | 栏目正文，支持 Markdown 字符串或字符串数组 |

每个双语字段的 `zh` 和 `en` 分别填写中文和英文。首页介绍与侧栏独立配置，更改姓名或职称时需检查两处。正文数组每项为一段或一个完整列表，段落间自动留白。列表内换行写作 `\n`，双引号写作 `\"`，末项后不加逗号。无记录时可将正文设为 `[]`。

## IV. 栏目和链接

| 栏目 | 配置路径 | 中文链接 | 英文链接 |
| --- | --- | --- | --- |
| 主页 | `home` | #zh/home | #en/home |
| 论文成果 | `pages.publications` | #zh/publications | #en/publications |
| 专利 | `pages.patents` | #zh/patents | #en/patents |
| 专著 | `pages.books` | #zh/books | #en/books |
| 软件著作权 | `pages.software` | #zh/software | #en/software |
| 科研项目 | `pages.projects` | #zh/projects | #en/projects |
| 获奖 | `pages.awards` | #zh/awards | #en/awards |

## V. Markdown 排版

| 用途 | 写法 |
| --- | --- |
| 主标题和次标题 | `# 研究方向`、`## 2026` |
| 加粗、斜体、下划线、删除线 | `**加粗**`、`*斜体*`、`++下划线++`、`~~删除~~` |
| 插图 | `![校门](media/campus-lzjtu.webp)` |
| 图片宽度和对齐 | `![校门](media/campus-lzjtu.webp){width=60% align=center}` |
| 站内链接 | `[论文成果](#publications)`，保留当前语言 |
| 视频 | `!video[学术报告](media/lecture.mp4)` |
| 阅读和下载 | `[阅读论文](resources/paper.pdf)`、`!download[下载简历](resources/cv.pdf)` |
| 联系方式图标 | `:school:`、`:mail:`、`:pin:` |

先放入对应文件再引用。图片列表的每项都以图片开头时自动排成图文栏。点击图片放大，按 Esc 关闭。正文不执行 HTML 代码。

## VI. 主题与依赖库

页首的太阳、月亮和显示器图标分别对应明亮、暗黑和跟随系统。日景采用 `media/campus-lzjtu.webp`，夜景采用 `media/campus-lzjtu-dark.webp`。
另外，Bootstrap 5.3.8、markdown-it 14.1.1 和 markdown-it-ins 4.0.0 随站点本地提供，见 `vendor/` 目录。页面使用系统字体和本地 SVG 图标。

## VII. 开发者

本网站由兰州交通大学电子与信息工程学院陈梅教授课题组研究生杜宇（https://github.com/duyu09）在 GPT-6.3-Astra 模型的帮助下于2026年12月20日开发。
