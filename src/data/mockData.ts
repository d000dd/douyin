import type { ProductInput } from '../types'

export const defaultInput: ProductInput = {
  name: '轻奢通勤斜挎包',
  category: '箱包',
  brand: 'MUSEBAG',
  material: '头层牛皮',
  size: '24x17x9cm',
  color: '奶油白',
  audience: '都市女性',
  referenceLink: 'https://example.com/hot-bag',
  imageNote: '白底图 + 上身场景图',
  shop: '抖音旗舰店',
  saveToAssetLibrary: true,
}

export const mockBatchInputs: ProductInput[] = [
  defaultInput,
  {
    name: '防晒速干运动外套',
    category: '服饰',
    brand: 'MOVEFREE',
    material: '锦纶+氨纶',
    size: 'M/L/XL',
    color: '云雾灰',
    audience: '健身和通勤人群',
    referenceLink: 'https://example.com/hot-jacket',
    imageNote: '模特上身图 + 细节局部图',
    shop: '抖音运动专营店',
    saveToAssetLibrary: false,
  },
  {
    name: '智能恒温保温杯',
    category: '家居',
    brand: 'HEATUP',
    material: '304不锈钢',
    size: '500ml',
    color: '曜石黑',
    audience: '学生和办公人群',
    referenceLink: 'https://example.com/hot-cup',
    imageNote: '白底图 + 使用场景图',
    shop: '抖音家居生活馆',
    saveToAssetLibrary: true,
  },
]

export const suggestedTags = ['女包模板', '男包模板', '大促标题', '通勤风格', '高客单价', '低客单价', '夏季新款']

export const suggestedShops = ['抖音旗舰店', '抖音运动专营店', '抖音家居生活馆', '抖音男装店']
