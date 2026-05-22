import { Link, useParams } from 'react-router-dom'
import { useWorkbenchStore } from '../store/useWorkbenchStore'

export function ResultDetailPage() {
  const { draftId } = useParams()
  const draft = useWorkbenchStore((state) => state.drafts.find((item) => item.id === draftId))

  if (!draft) {
    return (
      <section className="grid">
        <article className="card">
          <h2>结果详情</h2>
          <p className="muted">未找到对应草稿，可能已被清空。</p>
          <Link to="/" className="as-button">
            返回工作台
          </Link>
        </article>
      </section>
    )
  }

  return (
    <section className="grid">
      <article className="card">
        <div className="card-title-row">
          <h2>{draft.product.name}</h2>
          <span className="badge">{draft.variantLabel ? `A/B 变体 ${draft.variantLabel}` : '主版本'}</span>
        </div>

        <div className="image-stage detail-image">
          {draft.mainImageStatus === 'success' && draft.mainImageUrl && (
            <img src={draft.mainImageUrl} alt={draft.product.name} />
          )}
          {draft.mainImageStatus === 'pending' && <div className="image-placeholder">主图生成中...</div>}
          {draft.mainImageStatus === 'failed' && (
            <div className="image-placeholder error">
              主图生成失败
              <br />
              <span className="muted">{draft.mainImageError}</span>
            </div>
          )}
        </div>

        <div className="detail-grid">
          <p>
            <strong>标题：</strong>
            {draft.title}
          </p>
          <p>
            <strong>主图文案：</strong>
            {draft.mainImageText}
          </p>
          <p>
            <strong>卖点文案：</strong>
            {draft.sellingPoints.join(' | ')}
          </p>
          <p>
            <strong>商品参数：</strong>
            {draft.product.brand} / {draft.product.category} / {draft.product.material} / {draft.product.size} /{' '}
            {draft.product.color}
          </p>
          <p>
            <strong>所属店铺：</strong>
            {draft.product.shop || '未填写'}
          </p>
          <p>
            <strong>参考链接：</strong>
            {draft.product.referenceLink || '未填写'}
          </p>
          {draft.product.productImage && (
            <div>
              <strong>商品输入图：</strong>
              <div className="thumb-row">
                <img src={draft.product.productImage} alt="商品输入图" className="thumb" />
              </div>
            </div>
          )}
          {draft.product.referenceImage && (
            <div>
              <strong>参考爆款截图：</strong>
              <div className="thumb-row">
                <img src={draft.product.referenceImage} alt="参考截图" className="thumb" />
              </div>
            </div>
          )}
          <p>
            <strong>生成时间：</strong>
            {new Date(draft.generatedAt).toLocaleString()}
          </p>
          <p>
            <strong>来源模板：</strong>
            {draft.sourceTemplateId || '系统默认逻辑'}
          </p>
        </div>
        <Link to="/" className="as-button secondary">
          返回工作台
        </Link>
      </article>
    </section>
  )
}
