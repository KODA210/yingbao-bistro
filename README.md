# 莹宝的小饭馆

[工作日午餐](https://koda210.github.io/yingbao-bistro/) · 莹宝点餐，益达掌勺

双击「莹宝的小饭馆.html」即可离线点餐。线上和离线各存在本机浏览器，沿用 yingbao-bistro-v1。上版菜单首次打开会归入所选工作日，收藏、购物勾选和冰箱一并保留。通过复制或分享午餐单传递订单。

## 维护

- src/lunch.js 管理家常菜、用量、热量、日期、正餐与周订单。每整盘按 2 人分，内部 2 人份对应 1 盘。默认主料按可食生重，酱牛肉和米饭按熟重。虾仁每个暂估净重 15 克，蛋每个去壳约 50 克，芝士焗虾的 200 克虾肉和 60 克芝士均待称量。按实际营养标签和家中用油修正。没有估算的菜标待补。
- src/art.js 按菜品 id 映射 8 张实拍菜照。后续加图时将去元数据的 WebP 放到 src，关联同名占位符，再把对应菜的 photo 标志改为 true。couple.webp 是首页双人插画。待尝试菜单放在 src/recipes.js。
- src/app.js 处理本机存储、路由、搜索、收藏、购物、冰箱和点菜。样式与页面结构见 src/style.css 和 src/template.html。
- 在本目录用 Node.js 18+ 运行 `node build.cjs`，生成内嵌全部资源的 index.html 和中文文件名离线版。构建无需第三方依赖。
- 开发测试需 Playwright、Chrome 和 Edge。运行 `node tests/lunch.cjs` 验收午餐流程，`node tests/smoke.cjs` 检查原有功能，`node tests/preview.cjs` 预览。测试默认使用独立临时浏览器。ONLINE 环境变量可指定已部署入口。

静态页面无后台。线上访问会请求网站，只有主动选择外站搜索时才跳转下厨房。公开内容包含菜单、食材、程序、菜品照片与角色插画。
