import { create } from 'zustand'
import { requestProductImage } from '../api/imageClient'
import { defaultInput, mockBatchInputs } from '../data/mockData'
import type { AssetItem, GeneratedDraft, ProductInput, TemplateItem } from '../types'

export type ImageModel =
  | 'doubao-seedream-5-0-260128'
  | 'doubao-seedream-4-0-250828'
  | 'gpt-image-2'
  | 'gpt-image-1'
  | 'dall-e-3'
  | 'dall-e-2'
  | 'gemini-2.5-flash-image-preview'

export type ImageAspect = 'square' | 'landscape' | 'portrait'

export interface ImageGenSettings {
  model: ImageModel
  aspect: ImageAspect
  quality: 'standard' | 'hd'
  style: 'natural' | 'vivid'
  watermark: boolean
}

interface WorkbenchState {
  currentInput: ProductInput
  batchInputs: ProductInput[]
  drafts: GeneratedDraft[]
  templates: TemplateItem[]
  assets: AssetItem[]
  isGenerating: boolean
  generationMessage: string
  imageSettings: ImageGenSettings
  lastChecklistTime?: string
  setCurrentInput: (payload: ProductInput) => void
  patchCurrentInput: (payload: Partial<ProductInput>) => void
  setImageSettings: (payload: Partial<ImageGenSettings>) => void
  loadMockBatch: () => void
  clearDrafts: () => void
  generateDrafts: (templateId?: string) => Promise<void>
  generateVariant: (draftId: string) => Promise<void>
  saveDraftAsTemplate: (draftId: string, customName?: string) => void
  applyTemplateToInput: (templateId: string) => void
  updateTemplate: (templateId: string, payload: Partial<TemplateItem>) => void
  removeTemplate: (templateId: string) => void
  markChecklistReviewed: () => void
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const now = () => new Date().toISOString()

const makeId = (prefix: string) => `${prefix}_${Math.random().toString(36).slice(2, 10)}`

const buildPromptForImage = (input: ProductInput, template?: TemplateItem, variantHint?: string) => {
  const stylePart = template?.imageStylePrompt
    ? `Apply the saved template visual style: ${template.imageStylePrompt}.`
    : 'Visual style: premium Chinese e-commerce hero image (Douyin / Tmall style), seamless pure white studio background, large product, balanced rule-of-thirds composition, ultra-sharp focus, soft natural studio lighting with subtle ground shadow, vibrant but realistic color, no extra props.'
  const variantPart = variantHint
    ? ` This is the ${variantHint} A/B variant: keep the product identical but change camera angle, lighting direction or color accent so it visibly differs from the previous variant.`
    : ''
  const sellingPoint =
    input.audience && input.material
      ? `${input.audience}必备 · ${input.material}`
      : `${input.name} 限时上新`
  return [
    `Task: produce one professional Douyin e-commerce hero/main image (商品主图) ready to upload to a Chinese marketplace, 1:1 ratio, photo-realistic product photography.`,
    `Subject: ${input.name}. Brand label (do NOT show real-world brand logos). Category: ${input.category}. Material/texture: ${input.material}. Primary color: ${input.color}. Size hint: ${input.size}.`,
    `Target buyers: ${input.audience}. Reference style note from operator: ${input.imageNote || 'clean white background product photo'}.`,
    `Add a small, well-designed Chinese selling-point text overlay in a bold sans-serif font at the upper-left corner saying "${sellingPoint}", with a subtle highlight color block. The Chinese characters MUST be rendered correctly without garbled glyphs.`,
    'Negative: no watermark, no logo, no extra hands, no other products, no text other than the specified selling point, no low-resolution artifacts, no oversaturation, no plastic look.',
    stylePart,
    variantPart,
  ]
    .filter(Boolean)
    .join(' ')
    .trim()
}

const buildDraft = (
  input: ProductInput,
  template?: TemplateItem,
  variantSeed?: { variantOf: string; variantLabel: string },
): GeneratedDraft => {
  const productKeyword = `${input.brand} ${input.name} ${input.category}`.trim()
  const titleCore = template ? template.titlePattern.replace('{商品名}', input.name) : `${input.name} ${input.material} ${input.color}`
  return {
    id: makeId('draft'),
    product: input,
    title: variantSeed
      ? `${titleCore} | ${variantSeed.variantLabel}变体 | ${productKeyword}`.slice(0, 64)
      : `${titleCore} | 抖音热卖关键词 ${productKeyword}`.slice(0, 64),
    sellingPoints: variantSeed
      ? [
          `${variantSeed.variantLabel}视角：${input.audience}首选${input.material}`,
          `${input.size}规格 / ${input.color}配色，A/B 投流测试用`,
        ]
      : [
          template ? template.sellingPointPattern : `主打${input.material}材质，${input.audience}用户高频复购`,
          `${input.size}规格 / ${input.color}配色，上新即可投流测试`,
        ],
    mainImageText: template ? template.imagePattern : `3秒看懂卖点：${input.name} / ${input.material} / ${input.color}`,
    mainImageStatus: 'pending',
    generatedAt: now(),
    sourceTemplateId: template?.id,
    variantOf: variantSeed?.variantOf,
    variantLabel: variantSeed?.variantLabel,
  }
}

const updateDraftInList = (drafts: GeneratedDraft[], draftId: string, payload: Partial<GeneratedDraft>) =>
  drafts.map((item) => (item.id === draftId ? { ...item, ...payload } : item))

const resolveSize = (model: ImageModel, aspect: ImageAspect): string => {
  if (model.startsWith('doubao-')) {
    if (aspect === 'square') return '2K'
    if (aspect === 'landscape') return '2560x1440'
    return '1440x2560'
  }
  if (aspect === 'square') return '1024x1024'
  if (aspect === 'landscape') return '1792x1024'
  return '1024x1792'
}

const renderImageForDraft = async (
  draft: GeneratedDraft,
  template: TemplateItem | undefined,
  variantHint: string | undefined,
  settings: ImageGenSettings,
  setState: (updater: (state: WorkbenchState) => Partial<WorkbenchState>) => void,
) => {
  const prompt = buildPromptForImage(draft.product, template, variantHint)
  const result = await requestProductImage({
    prompt,
    model: settings.model,
    size: resolveSize(settings.model, settings.aspect),
    quality: settings.quality,
    style: settings.style,
    watermark: settings.watermark,
    outputFormat: 'png',
  })
  setState((state) => ({
    drafts: updateDraftInList(state.drafts, draft.id, {
      mainImageStatus: result.imageDataUrl ? 'success' : 'failed',
      mainImageUrl: result.imageDataUrl,
      mainImageError: result.error,
    }),
  }))
}

export const useWorkbenchStore = create<WorkbenchState>((set, get) => ({
  currentInput: defaultInput,
  batchInputs: [defaultInput],
  drafts: [],
  templates: [],
  assets: [],
  isGenerating: false,
  generationMessage: '',
  imageSettings: {
    model: 'doubao-seedream-5-0-260128',
    aspect: 'square',
    quality: 'hd',
    style: 'natural',
    watermark: false,
  },
  setCurrentInput: (payload) => set({ currentInput: payload }),
  patchCurrentInput: (payload) =>
    set((state) => ({ currentInput: { ...state.currentInput, ...payload } })),
  setImageSettings: (payload) => set((state) => ({ imageSettings: { ...state.imageSettings, ...payload } })),
  loadMockBatch: () => set({ batchInputs: mockBatchInputs, generationMessage: '已导入3条测试商品数据，可一次性生成三张主图' }),
  clearDrafts: () => set({ drafts: [], generationMessage: '草稿已清空，可重新生成' }),
  generateDrafts: async (templateId) => {
    const template = get().templates.find((item) => item.id === templateId)
    set({ isGenerating: true, generationMessage: '正在分析商品字段并构建标题...' })
    await delay(500)
    set({ generationMessage: '正在组合卖点文案...' })
    await delay(500)
    set({ generationMessage: '正在调用图像生成接口...' })

    const inputs = get().batchInputs.length > 0 ? get().batchInputs : [get().currentInput]
    const drafts = inputs.map((item) => buildDraft(item, template))

    const autoSavedAssets = drafts
      .filter((draft) => draft.product.saveToAssetLibrary)
      .map<AssetItem>((draft) => ({
        id: makeId('asset'),
        productName: draft.product.name,
        category: draft.product.category,
        shop: draft.product.shop,
        imageNote: draft.product.imageNote || '未填写图片备注',
        imageDataUrl: draft.product.productImage,
        savedAt: now(),
      }))

    set((state) => ({
      drafts,
      assets: [...autoSavedAssets, ...state.assets],
      isGenerating: false,
      generationMessage: `文案已生成 ${drafts.length} 条，主图正在异步渲染中...`,
    }))

    const settings = get().imageSettings
    await Promise.all(drafts.map((item) => renderImageForDraft(item, template, undefined, settings, set)))

    set({ generationMessage: `已完成 ${drafts.length} 条草稿（含主图）生成，可收藏模板或继续 A/B 变体迭代` })
  },
  generateVariant: async (draftId) => {
    const sourceDraft = get().drafts.find((item) => item.id === draftId)
    if (!sourceDraft) {
      return
    }
    const template = get().templates.find((item) => item.id === sourceDraft.sourceTemplateId)
    const variantSeed = {
      variantOf: sourceDraft.id,
      variantLabel: `第${get().drafts.filter((item) => item.variantOf === sourceDraft.id).length + 1}版`,
    }
    const newDraft = buildDraft(sourceDraft.product, template, variantSeed)
    set((state) => ({
      drafts: [...state.drafts, newDraft],
      generationMessage: `正在为「${sourceDraft.product.name}」生成 ${variantSeed.variantLabel} A/B 变体...`,
    }))
    await renderImageForDraft(newDraft, template, variantSeed.variantLabel, get().imageSettings, set)
    set({ generationMessage: `${variantSeed.variantLabel} 变体生成完成` })
  },
  saveDraftAsTemplate: (draftId, customName) => {
    const targetDraft = get().drafts.find((item) => item.id === draftId)
    if (!targetDraft) {
      return
    }
    const template: TemplateItem = {
      id: makeId('tpl'),
      name: customName || `${targetDraft.product.category}模板_${targetDraft.product.name}`,
      tags: [targetDraft.product.category, '自动收藏'],
      shop: targetDraft.product.shop || '默认店铺',
      titlePattern: targetDraft.title.replace(targetDraft.product.name, '{商品名}'),
      sellingPointPattern: targetDraft.sellingPoints[0],
      imagePattern: targetDraft.mainImageText,
      imageStylePrompt: `${targetDraft.product.category} hero card, ${targetDraft.product.color} tone, modern Douyin style`,
      createdAt: now(),
      fromDraftId: draftId,
    }
    set((state) => ({
      templates: [template, ...state.templates],
      generationMessage: `已收藏模板：${template.name}`,
    }))
  },
  applyTemplateToInput: (templateId) => {
    const targetTemplate = get().templates.find((item) => item.id === templateId)
    if (!targetTemplate) {
      return
    }
    set((state) => ({
      currentInput: {
        ...state.currentInput,
        imageNote: state.currentInput.imageNote.includes('模板风格')
          ? state.currentInput.imageNote
          : `${state.currentInput.imageNote} | 模板风格: ${targetTemplate.name}`,
      },
      generationMessage: `已将模板「${targetTemplate.name}」绑定到当前输入，可回工作台直接生成`,
    }))
  },
  updateTemplate: (templateId, payload) => {
    set((state) => ({
      templates: state.templates.map((item) => (item.id === templateId ? { ...item, ...payload } : item)),
      generationMessage: '模板信息已更新',
    }))
  },
  removeTemplate: (templateId) => {
    set((state) => ({
      templates: state.templates.filter((item) => item.id !== templateId),
      generationMessage: '已删除一个模板',
    }))
  },
  markChecklistReviewed: () => set({ lastChecklistTime: now(), generationMessage: '已完成一次需求覆盖检查' }),
}))
