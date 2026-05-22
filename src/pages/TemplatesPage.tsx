import { useMemo, useState } from 'react'
import { suggestedShops, suggestedTags } from '../data/mockData'
import { useWorkbenchStore } from '../store/useWorkbenchStore'
import type { TemplateItem } from '../types'

export function TemplatesPage() {
  const templates = useWorkbenchStore((state) => state.templates)
  const applyTemplateToInput = useWorkbenchStore((state) => state.applyTemplateToInput)
  const updateTemplate = useWorkbenchStore((state) => state.updateTemplate)
  const removeTemplate = useWorkbenchStore((state) => state.removeTemplate)

  const [keyword, setKeyword] = useState('')
  const [activeTag, setActiveTag] = useState('')
  const [activeShop, setActiveShop] = useState('')
  const [editingId, setEditingId] = useState<string>('')
  const [draft, setDraft] = useState<Partial<TemplateItem>>({})
  const [newTag, setNewTag] = useState('')

  const filteredTemplates = useMemo(() => {
    return templates.filter((item) => {
      const keywordMatch =
        keyword.length === 0 ||
        item.name.toLowerCase().includes(keyword.toLowerCase()) ||
        item.titlePattern.toLowerCase().includes(keyword.toLowerCase())
      const tagMatch = !activeTag || item.tags.includes(activeTag)
      const shopMatch = !activeShop || item.shop === activeShop
      return keywordMatch && tagMatch && shopMatch
    })
  }, [activeShop, activeTag, keyword, templates])

  const startEdit = (template: TemplateItem) => {
    setEditingId(template.id)
    setDraft({
      name: template.name,
      shop: template.shop,
      titlePattern: template.titlePattern,
      sellingPointPattern: template.sellingPointPattern,
      imagePattern: template.imagePattern,
      imageStylePrompt: template.imageStylePrompt,
      tags: [...template.tags],
    })
    setNewTag('')
  }

  const cancelEdit = () => {
    setEditingId('')
    setDraft({})
    setNewTag('')
  }

  const submitEdit = () => {
    if (!editingId) {
      return
    }
    updateTemplate(editingId, draft)
    cancelEdit()
  }

  const addTag = (tag: string) => {
    if (!tag.trim()) {
      return
    }
    setDraft((prev) => ({
      ...prev,
      tags: Array.from(new Set([...(prev.tags || []), tag.trim()])),
    }))
    setNewTag('')
  }

  const removeTag = (tag: string) => {
    setDraft((prev) => ({ ...prev, tags: (prev.tags || []).filter((item) => item !== tag) }))
  }

  return (
    <section className="grid">
      <article className="card">
        <h2>检索与筛选</h2>
        <div className="toolbar">
          <input placeholder="搜索模板名 / 标题结构" value={keyword} onChange={(event) => setKeyword(event.target.value)} />
          <select value={activeTag} onChange={(event) => setActiveTag(event.target.value)}>
            <option value="">全部标签</option>
            {suggestedTags.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>
          <select value={activeShop} onChange={(event) => setActiveShop(event.target.value)}>
            <option value="">全部店铺</option>
            {suggestedShops.map((shop) => (
              <option key={shop} value={shop}>
                {shop}
              </option>
            ))}
          </select>
        </div>
      </article>

      <article className="card">
        <div className="card-title-row">
          <h2>模板列表</h2>
          <span className="badge">{filteredTemplates.length} 条</span>
        </div>
        {filteredTemplates.length === 0 && <div className="empty">暂无模板。请在工作台生成草稿后点击“收藏为模板”。</div>}
        <div className="result-list">
          {filteredTemplates.map((item) => (
            <section key={item.id} className="result-card">
              <div className="result-card-header">
                <h3>{item.name}</h3>
                <span className="badge">{item.shop}</span>
              </div>
              <p>
                <strong>标签：</strong>
                {item.tags.length === 0 ? '未设置' : item.tags.join(' / ')}
              </p>
              <p>
                <strong>标题结构：</strong>
                {item.titlePattern}
              </p>
              <p>
                <strong>卖点结构：</strong>
                {item.sellingPointPattern}
              </p>
              <p>
                <strong>主图风格 Prompt：</strong>
                {item.imageStylePrompt}
              </p>
              <div className="actions">
                <button type="button" onClick={() => applyTemplateToInput(item.id)}>
                  套用到当前商品
                </button>
                <button type="button" className="secondary" onClick={() => startEdit(item)}>
                  编辑模板内容
                </button>
                <button type="button" className="secondary" onClick={() => removeTemplate(item.id)}>
                  删除
                </button>
              </div>
            </section>
          ))}
        </div>
      </article>

      <article className="card">
        <h2>模板编辑器</h2>
        {!editingId ? (
          <p className="muted">在上方列表点击「编辑模板内容」后可在此修改。</p>
        ) : (
          <div className="form-grid">
            <label>
              <span>模板名</span>
              <input value={draft.name || ''} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
            </label>
            <label>
              <span>所属店铺</span>
              <input
                list="shop-edit-list"
                value={draft.shop || ''}
                onChange={(event) => setDraft({ ...draft, shop: event.target.value })}
              />
              <datalist id="shop-edit-list">
                {suggestedShops.map((shop) => (
                  <option key={shop} value={shop} />
                ))}
              </datalist>
            </label>
            <label>
              <span>标题结构（用 {'{商品名}'} 占位）</span>
              <input
                value={draft.titlePattern || ''}
                onChange={(event) => setDraft({ ...draft, titlePattern: event.target.value })}
              />
            </label>
            <label>
              <span>卖点结构</span>
              <input
                value={draft.sellingPointPattern || ''}
                onChange={(event) => setDraft({ ...draft, sellingPointPattern: event.target.value })}
              />
            </label>
            <label>
              <span>主图文案模板</span>
              <input
                value={draft.imagePattern || ''}
                onChange={(event) => setDraft({ ...draft, imagePattern: event.target.value })}
              />
            </label>
            <label>
              <span>主图风格 Prompt</span>
              <input
                value={draft.imageStylePrompt || ''}
                onChange={(event) => setDraft({ ...draft, imageStylePrompt: event.target.value })}
              />
            </label>

            <label>
              <span>标签</span>
              <div className="tag-row">
                {(draft.tags || []).map((tag) => (
                  <button type="button" key={tag} className="tag-chip" onClick={() => removeTag(tag)}>
                    {tag} ×
                  </button>
                ))}
                {(draft.tags || []).length === 0 && <span className="muted">暂无标签</span>}
              </div>
            </label>
            <div className="toolbar">
              <input placeholder="输入新标签" value={newTag} onChange={(event) => setNewTag(event.target.value)} />
              <button type="button" className="secondary" onClick={() => addTag(newTag)}>
                添加标签
              </button>
              {suggestedTags.map((tag) => (
                <button type="button" key={tag} className="secondary tag-chip" onClick={() => addTag(tag)}>
                  + {tag}
                </button>
              ))}
            </div>

            <div className="actions">
              <button type="button" onClick={submitEdit}>
                保存更新
              </button>
              <button type="button" className="secondary" onClick={cancelEdit}>
                取消
              </button>
            </div>
          </div>
        )}
      </article>
    </section>
  )
}
