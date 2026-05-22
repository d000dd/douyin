import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ImageUpload } from '../components/ImageUpload'
import { defaultInput, suggestedShops } from '../data/mockData'
import { useWorkbenchStore } from '../store/useWorkbenchStore'
import type { FormEvent } from 'react'
import type { ProductInput } from '../types'

const fieldList: Array<{ key: keyof ProductInput; label: string; placeholder?: string; full?: boolean }> = [
  { key: 'name', label: '商品名称', placeholder: '例：轻奢通勤斜挎包' },
  { key: 'category', label: '类目', placeholder: '箱包/服饰/家居等' },
  { key: 'brand', label: '品牌', placeholder: '品牌名' },
  { key: 'material', label: '材质', placeholder: '头层牛皮/棉麻等' },
  { key: 'size', label: '尺寸', placeholder: '24x17x9cm' },
  { key: 'color', label: '颜色', placeholder: '奶油白' },
  { key: 'audience', label: '适用人群', placeholder: '都市女性/学生等' },
  { key: 'referenceLink', label: '参考链接', placeholder: '爆款链接（可选）' },
  { key: 'imageNote', label: '图片备注', placeholder: '白底图/场景图/模特图' },
]

export function WorkbenchPage() {
  const currentInput = useWorkbenchStore((state) => state.currentInput)
  const setCurrentInput = useWorkbenchStore((state) => state.setCurrentInput)
  const patchCurrentInput = useWorkbenchStore((state) => state.patchCurrentInput)
  const templates = useWorkbenchStore((state) => state.templates)
  const drafts = useWorkbenchStore((state) => state.drafts)
  const generationMessage = useWorkbenchStore((state) => state.generationMessage)
  const isGenerating = useWorkbenchStore((state) => state.isGenerating)
  const loadMockBatch = useWorkbenchStore((state) => state.loadMockBatch)
  const clearDrafts = useWorkbenchStore((state) => state.clearDrafts)
  const generateDrafts = useWorkbenchStore((state) => state.generateDrafts)
  const generateVariant = useWorkbenchStore((state) => state.generateVariant)
  const saveDraftAsTemplate = useWorkbenchStore((state) => state.saveDraftAsTemplate)

  const imageSettings = useWorkbenchStore((state) => state.imageSettings)
  const setImageSettings = useWorkbenchStore((state) => state.setImageSettings)

  const [templateId, setTemplateId] = useState<string>('')

  const canSubmit = useMemo(
    () => Boolean(currentInput.name && currentInput.category && currentInput.brand),
    [currentInput.brand, currentInput.category, currentInput.name],
  )

  const handleFieldChange = (key: keyof ProductInput, value: string | boolean) => {
    setCurrentInput({ ...currentInput, [key]: value })
  }

  const onGenerate = async (event: FormEvent) => {
    event.preventDefault()
    await generateDrafts(templateId || undefined)
  }

  return (
    <section className="grid two-col">
      <article className="card">
        <div className="card-title-row">
          <h2>商品输入</h2>
          <span className="badge">{isGenerating ? '生成中' : '可执行'}</span>
        </div>
        <form className="form-grid" onSubmit={onGenerate}>
          {fieldList.map((field) => (
            <label key={field.key} className={field.full ? 'full' : undefined}>
              <span>{field.label}</span>
              <input
                value={(currentInput[field.key] as string) || ''}
                placeholder={field.placeholder}
                onChange={(event) => handleFieldChange(field.key, event.target.value)}
              />
            </label>
          ))}

          <label>
            <span>所属店铺</span>
            <input
              list="shop-list"
              value={currentInput.shop}
              placeholder="如：抖音旗舰店"
              onChange={(event) => handleFieldChange('shop', event.target.value)}
            />
            <datalist id="shop-list">
              {suggestedShops.map((shop) => (
                <option key={shop} value={shop} />
              ))}
            </datalist>
          </label>

          <label>
            <span>生成策略</span>
            <select value={templateId} onChange={(event) => setTemplateId(event.target.value)}>
              <option value="">系统默认逻辑</option>
              {templates.map((item) => (
                <option key={item.id} value={item.id}>
                  套用模板：{item.name}
                </option>
              ))}
            </select>
          </label>

          <ImageUpload
            label="商品白底图 / 场景图"
            value={currentInput.productImage}
            onChange={(value) => patchCurrentInput({ productImage: value })}
          />
          <ImageUpload
            label="历史爆款 / 参考截图"
            value={currentInput.referenceImage}
            onChange={(value) => patchCurrentInput({ referenceImage: value })}
          />

          <label className="checkbox-row full">
            <input
              type="checkbox"
              checked={currentInput.saveToAssetLibrary}
              onChange={(event) => handleFieldChange('saveToAssetLibrary', event.target.checked)}
            />
            生成后自动保存素材到素材库
          </label>

          <fieldset className="image-settings full">
            <legend>主图生成参数</legend>
            <label>
              <span>模型</span>
              <select
                value={imageSettings.model}
                onChange={(event) =>
                  setImageSettings({ model: event.target.value as typeof imageSettings.model })
                }
              >
                <option value="doubao-seedream-5-0-260128">doubao-seedream-5.0</option>
                <option value="doubao-seedream-4-0-250828">doubao-seedream-4.0</option>
                <option value="gpt-image-2">gpt-image-2</option>
                <option value="gpt-image-1">gpt-image-1</option>
                <option value="dall-e-3">dall-e-3</option>
                <option value="dall-e-2">dall-e-2</option>
                <option value="gemini-2.5-flash-image-preview">gemini-2.5-flash-image-preview</option>
              </select>
            </label>
            <label>
              <span>画幅</span>
              <select
                value={imageSettings.aspect}
                onChange={(event) =>
                  setImageSettings({ aspect: event.target.value as typeof imageSettings.aspect })
                }
              >
                <option value="square">方图</option>
                <option value="landscape">横图</option>
                <option value="portrait">竖图</option>
              </select>
            </label>
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={imageSettings.watermark}
                onChange={(event) => setImageSettings({ watermark: event.target.checked })}
              />
              添加水印
            </label>
            <label>
              <span>质量</span>
              <select
                value={imageSettings.quality}
                onChange={(event) =>
                  setImageSettings({ quality: event.target.value as typeof imageSettings.quality })
                }
              >
                <option value="hd">HD 高清</option>
                <option value="standard">标准</option>
              </select>
            </label>
            <label>
              <span>风格</span>
              <select
                value={imageSettings.style}
                onChange={(event) =>
                  setImageSettings({ style: event.target.value as typeof imageSettings.style })
                }
              >
                <option value="natural">真实商品摄影</option>
                <option value="vivid">鲜艳氛围</option>
              </select>
            </label>
          </fieldset>

          <div className="actions full">
            <button type="submit" disabled={!canSubmit || isGenerating}>
              {isGenerating ? '生成中...' : '开始生成草稿'}
            </button>
            <button type="button" className="secondary" onClick={() => setCurrentInput(defaultInput)}>
              恢复默认
            </button>
            <button type="button" className="secondary" onClick={loadMockBatch}>
              批量导入示例
            </button>
            <button type="button" className="secondary" onClick={clearDrafts}>
              清空草稿
            </button>
          </div>
        </form>
      </article>

      <article className="card">
        <div className="card-title-row">
          <h2>草稿结果</h2>
          <span className="badge">{drafts.length} 条</span>
        </div>
        {generationMessage && <p className="muted">{generationMessage}</p>}

        <div className="result-list">
          {drafts.length === 0 && <div className="empty">暂无结果，先生成一批商品草稿。</div>}
          {drafts.map((item) => (
            <section key={item.id} className="result-card">
              <div className="result-card-header">
                <h3>
                  {item.product.name}
                  {item.variantLabel && <span className="badge">A/B 变体 - {item.variantLabel}</span>}
                </h3>
                <span className="muted">{item.product.shop}</span>
              </div>

              <div className="image-stage">
                {item.mainImageStatus === 'pending' && <div className="image-placeholder">主图生成中...</div>}
                {item.mainImageStatus === 'success' && item.mainImageUrl && (
                  <img src={item.mainImageUrl} alt={item.product.name} />
                )}
                {item.mainImageStatus === 'failed' && (
                  <div className="image-placeholder error">
                    主图生成失败<br />
                    <span className="muted">{item.mainImageError || '请检查 API 配置是否可用'}</span>
                  </div>
                )}
              </div>

              <p>
                <strong>标题：</strong>
                {item.title}
              </p>
              <p>
                <strong>主图文案：</strong>
                {item.mainImageText}
              </p>
              <p>
                <strong>卖点：</strong>
                {item.sellingPoints.join(' | ')}
              </p>
              <div className="actions">
                <button type="button" onClick={() => saveDraftAsTemplate(item.id)}>
                  收藏为模板
                </button>
                <button type="button" className="secondary" onClick={() => generateVariant(item.id)}>
                  生成 A/B 变体
                </button>
                <Link to={`/results/${item.id}`} className="as-button secondary">
                  查看详情
                </Link>
              </div>
            </section>
          ))}
        </div>
      </article>
    </section>
  )
}
