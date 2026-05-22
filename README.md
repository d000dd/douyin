# 抖音电商素材工作台（作业版）

本项目用于完成课程作业《复刻属于你自己的抖音电商工作台》，覆盖完整闭环：

- 业务梳理提示词生成
- 单页核心玩法验证
- 多页应用扩展
- 真实主图：默认接入火山方舟「豆包 Seedream」，也兼容 OpenAI 协议代理（dall-e-3 / gpt-image-2 等）
- 模板沉淀复用
- 功能自检与截图提交

## 准备环境变量

项目通过 Vite 内置中间件把图像生成请求转发到上游。环境变量按下列优先级读取：

- 首选（豆包 / 火山方舟）
  - `ARK_API_KEY`
  - `ARK_BASE_URL`（默认 `https://ark.cn-beijing.volces.com/api/v3`）
  - `ARK_IMAGE_MODEL`（默认 `doubao-seedream-5-0-260128`）
- 兼容（OpenAI / 第三方代理）
  - `OPENAI_API_KEY`
  - `OPENAI_BASE_URL`（默认 `https://api.openai.com/v1`）
  - `OPENAI_IMAGE_MODEL`

如果两组同时存在，**ARK_* 优先**。

```bash
# 推荐：使用豆包 Seedream
export ARK_API_KEY=ark-xxxx
export ARK_BASE_URL=https://ark.cn-beijing.volces.com/api/v3
export ARK_IMAGE_MODEL=doubao-seedream-5-0-260128
```

> 重要：使用豆包模型前需要在 [火山方舟控制台 - 在线推理](https://console.volcengine.com/ark/region:ark+cn-beijing/openManagement) 开通对应模型（`doubao-seedream-5-0-260128` 或 `doubao-seedream-4-0-250828`），否则会收到 404 `ModelNotOpen`。

## 运行方式

```bash
npm install
npm run dev
```

本地访问默认地址：`http://localhost:5173/`（端口占用会自动切换）。

## 功能清单

- 工作台
  - 录入商品基础信息（名称、类目、品牌、材质、尺寸、颜色、适用人群）
  - 上传商品白底/场景图、历史爆款参考截图（base64 预览）
  - 选择所属店铺
  - 测试批量数据一键导入（模拟 Excel 批量导入）
  - 模拟生成过程的延时进度文案
  - 调用上游图像 API 生成真实主图（失败自动重试一次，再失败展示文案 + 错误说明）
  - 主图参数面板：模型 / 画幅（方/横/竖）/ HD / 风格 / 水印
  - 一键将草稿收藏为模板
  - 同一商品基于模板生成 A/B 变体
- 模板库
  - 关键词检索 + 标签筛选 + 店铺筛选
  - 模板内容编辑（名称、店铺、标题结构、卖点结构、主图文案、风格 prompt）
  - 自定义标签（手动输入或从建议标签中追加）
  - 删除模板
- 素材库
  - 自动沉淀生成时勾选保存的素材，含上传图片缩略图
- 需求检查页
  - 根据当前状态自动判断各项作业要求是否已覆盖，并支持人工记录验收时间
- 结果详情页
  - 展示主图、上传图、卖点、参数明细，支持回工作台

## 模型与参数自适应

- 当模型名以 `doubao-` 开头时，请求体使用：`size: 2K | 2560x1440 | 1440x2560`、`output_format: png`、`watermark: false`
- 当模型为 `dall-e-3` 时，请求体使用：`size: 1024x1024 / 1792x1024 / 1024x1792`、`quality: hd`、`style: natural`
- 其他 OpenAI 兼容模型：透传 `quality`（如有），不传不支持的参数

## 目录结构

- `src/App.tsx`：路由与全局导航
- `src/pages/`：各页面
- `src/components/ImageUpload.tsx`：图片上传组件
- `src/store/useWorkbenchStore.ts`：业务状态与生成逻辑
- `src/api/imageClient.ts`：前端调用图像 API 的封装
- `server/imagePlugin.ts`：Vite 中间件 `POST /api/generate-image`，从环境变量读取 key 调用上游
- `vite.config.ts`：插件挂载
- `docs/`：作业说明与截图清单

## 说明

- 生产构建（`npm run build`）默认不依赖图像 API；图像生成走 dev/preview 中间件，避免在前端泄露 key。
- 默认模型 `doubao-seedream-5-0-260128`：必须先在火山方舟控制台开通；未开通时 UI 会展示降级文案 + 错误说明，便于演示降级能力。
- 工作台 UI 上仍可切换到 `gpt-image-2` / `dall-e-3` 等模型做对比（前提是 base url + key 切到对应代理）。
- Excel 真实解析未实现，课程范围内通过"测试批量数据"模拟。
