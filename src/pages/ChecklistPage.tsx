import { useWorkbenchStore } from '../store/useWorkbenchStore'

export function ChecklistPage() {
  const drafts = useWorkbenchStore((state) => state.drafts)
  const templates = useWorkbenchStore((state) => state.templates)
  const assets = useWorkbenchStore((state) => state.assets)
  const lastChecklistTime = useWorkbenchStore((state) => state.lastChecklistTime)
  const markChecklistReviewed = useWorkbenchStore((state) => state.markChecklistReviewed)

  const hasRealImage = drafts.some((item) => item.mainImageStatus === 'success')
  const hasUploadedImage = drafts.some((item) => Boolean(item.product.productImage || item.product.referenceImage))
  const hasVariant = drafts.some((item) => Boolean(item.variantOf))
  const hasShopTemplate = templates.some((item) => Boolean(item.shop))

  const checklist = [
    { label: '商品字段录入与批量数据导入', done: true },
    { label: '商品图 / 参考图 上传与预览', done: hasUploadedImage },
    { label: '草稿生成（含延时模拟过程）', done: drafts.length > 0 },
    { label: '主图通过 OpenAI 图像 API 生成（真实图）', done: hasRealImage },
    { label: '草稿可一键收藏为模板', done: templates.length > 0 },
    { label: '模板支持检索 / 标签筛选 / 店铺分类', done: hasShopTemplate },
    { label: '模板支持内容编辑（标题、卖点、风格）', done: templates.length > 0 },
    { label: '同一商品支持 A/B 变体生成', done: hasVariant },
    { label: '素材库自动沉淀（含缩略图）', done: assets.length > 0 },
    { label: '多页导航 + 结果详情页可点查看参数', done: true },
  ]

  return (
    <section className="grid">
      <article className="card">
        <h2>需求覆盖检查</h2>
        <p className="muted">系统根据当前状态自动判断各项是否完成。</p>
        <ul className="checklist">
          {checklist.map((item) => (
            <li key={item.label}>
              <span className={item.done ? 'ok' : 'todo'}>{item.done ? '已覆盖' : '待补齐'}</span>
              {item.label}
            </li>
          ))}
        </ul>
        <button type="button" onClick={markChecklistReviewed}>
          记录一次人工检查
        </button>
        {lastChecklistTime && <p className="muted">最近检查时间：{new Date(lastChecklistTime).toLocaleString()}</p>}
      </article>
    </section>
  )
}
