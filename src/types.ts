export interface ProductInput {
  name: string
  category: string
  brand: string
  material: string
  size: string
  color: string
  audience: string
  referenceLink: string
  imageNote: string
  shop: string
  productImage?: string
  referenceImage?: string
  saveToAssetLibrary: boolean
}

export interface GeneratedDraft {
  id: string
  product: ProductInput
  title: string
  sellingPoints: string[]
  mainImageText: string
  mainImageUrl?: string
  mainImageStatus: 'pending' | 'success' | 'failed' | 'skipped'
  mainImageError?: string
  generatedAt: string
  sourceTemplateId?: string
  variantOf?: string
  variantLabel?: string
}

export interface TemplateItem {
  id: string
  name: string
  tags: string[]
  shop: string
  titlePattern: string
  sellingPointPattern: string
  imagePattern: string
  imageStylePrompt: string
  createdAt: string
  fromDraftId: string
}

export interface AssetItem {
  id: string
  productName: string
  category: string
  shop: string
  imageNote: string
  imageDataUrl?: string
  savedAt: string
}
