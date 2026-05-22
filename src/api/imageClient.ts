export interface GenerateImageRequest {
  prompt: string
  size?: string
  model?: string
  quality?: string
  style?: string
  watermark?: boolean
  outputFormat?: string
}

export interface GenerateImageResponse {
  imageDataUrl?: string
  model?: string
  revisedPrompt?: string
  error?: string
  detail?: unknown
}

export async function requestProductImage(req: GenerateImageRequest): Promise<GenerateImageResponse> {
  const { prompt, size, model, quality, style, watermark, outputFormat } = req
  try {
    const response = await fetch('/api/generate-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, size, model, quality, style, watermark, outputFormat }),
    })
    const data = (await response.json()) as GenerateImageResponse
    if (!response.ok) {
      return { error: data.error || `request failed: ${response.status}`, detail: data.detail }
    }
    return data
  } catch (error) {
    return { error: 'network error', detail: String(error) }
  }
}
