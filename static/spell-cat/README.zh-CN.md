# 念咒猫 · Spell Cat

从 [vanblue.online](https://vanblue.online/) 抽离的零运行依赖网页伙伴：四种念咒效果、拖动落地、短距离散步、七种待机动作，以及键盘、减弱动态和存储失败处理。

[在线代码演示](https://vanblue.online/spell-cat/demo/) · [项目页](https://vanblue.online/projects/spell-cat/) · [English / 完整 API](README.md)

## 先说授权

- **代码是 MIT，可以商用、修改、分发和用于闭源产品**，按 MIT 保留版权与许可声明。
- **网站原来的紫帽猫形象不在这个仓库中，也不适用 MIT。** 维护者要求原形象不可商用；原素材的公开再分发、改编授权尚未确认，因此此库暂不授予任何原图使用权，包括非商业转载。不要从网站下载原图后当作 MIT 资源转发。
- 公开演示使用**代码生成的中性几何占位角色**，不是原猫的描摹或替代授权。占位代码及其生成图形可按 MIT 使用；不需要下载图片。
- 自带有相应授权的兼容图集，就可以替换角色。商业项目可使用 MIT 代码与占位角色，或使用你自己有商用权的美术。

详见 [MIT 许可](LICENSE) 与 [美术权利边界](ARTWORK_POLICY.md)。当前先公开代码，没有打包原图、图集、截图或原形象的衍生图片。

## 最简接入

复制 `spell-cat.js`、`spell-cat.css`，不需要框架、构建工具或安装运行依赖。在文档末尾加入：

```html
<link rel="stylesheet" href="./spell-cat.css">
<div id="companion" data-spell-cat-manual></div>
<script src="./spell-cat.js"></script>
<script>
  const cat = SpellCat.mount('#companion', {
    lang: 'zh-CN',
    storageKey: 'my-site:companion:v1'
  });
</script>
```

默认是代码生成的占位角色。接入自有美术时显式传入 `sprite`、`idle` URL；图集规格见 [素材接入说明](assets/README.md)。普通人像不会自动变成可用的动画图集。使用占位角色时，站点 CSP 应允许 `data:` 图片；也可提供符合自己 CSP 的自托管素材。

## 交互约定

- 点角色：施放当前所选法术；月亮：只开设置。
- 选择法术：保存并关闭设置，**不会施法**；预览按钮才施放。
- 隐藏角色后月亮仍保留；可以独立控制散步与拖动位置。
- 慢眨眼 2.6s、双眨眼 2.5s、张望 7.2s、摇尾 5.6s、伸懒腰 4.8s、抖动 2.2s、打盹 9.6s。交互会立即打断；首次欢迎延迟为 2–4s，后续间隔桌面 5–10s、手机 7–12s，且仍受睡眠、焦点等状态约束。
- 默认没有状态接口、统计上报或外站图片请求。`statusURL` / `statusProvider` 是可选功能。

## 跨页连续性

在应用最外层持久区域挂载一次，把它放在路由出口外，不要在换页时移除这个节点。这样同一个 DOM、Canvas、状态、位置与时钟能延续；真正卸载应用时再 `destroy()`。

演示的两个页面包含这个宿主导航示例与 Back/Forward、原生导航兜底。**完整刷新文档不能保留同一个 Canvas / JavaScript realm**，存储只能恢复偏好，不能伪装成同一个实例。

完整选项、方法、多实例和开发测试见 [英文 README](README.md) 与 [测试说明](tests/TESTING.md)。
