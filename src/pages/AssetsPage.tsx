import { useWorkbenchStore } from '../store/useWorkbenchStore'

export function AssetsPage() {
  const assets = useWorkbenchStore((state) => state.assets)

  return (
    <section className="grid">
      <article className="card">
        <div className="card-title-row">
          <h2>素材库</h2>
          <span className="badge">{assets.length} 条</span>
        </div>
        {assets.length === 0 && <div className="empty">暂无素材。在工作台勾选自动保存素材后生成草稿即可入库。</div>}
        <div className="result-list">
          {assets.map((item) => (
            <section key={item.id} className="result-card">
              <div className="result-card-header">
                <h3>{item.productName}</h3>
                <span className="badge">{item.shop || '默认店铺'}</span>
              </div>
              <p>
                <strong>类目：</strong>
                {item.category}
              </p>
              <p>
                <strong>图片备注：</strong>
                {item.imageNote}
              </p>
              {item.imageDataUrl && (
                <div className="thumb-row">
                  <img src={item.imageDataUrl} alt={item.productName} className="thumb" />
                </div>
              )}
              <p className="muted">保存时间：{new Date(item.savedAt).toLocaleString()}</p>
            </section>
          ))}
        </div>
      </article>
    </section>
  )
}
