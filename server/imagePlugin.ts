import type { Connect, Plugin, ViteDevServer } from 'vite'

interface GenerateImagePayload {
  prompt: string
  size?: string
  model?: string
  n?: number
  quality?: string
  style?: string
  watermark?: boolean
  outputFormat?: string
}

const readJsonBody = (req: Connect.IncomingMessage) =>
  new Promise<GenerateImagePayload>((resolve, reject) => {
    let raw = ''
    req.on('data', (chunk) => {
      raw += chunk
    })
    req.on('end', () => {
      try {
        resolve(raw ? (JSON.parse(raw) as GenerateImagePayload) : ({ prompt: '' } as GenerateImagePayload))
      } catch (error) {
        reject(error)
      }
    })
    req.on('error', reject)
  })

const sendJson = (res: Parameters<Connect.NextHandleFunction>[1], status: number, payload: unknown) => {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(payload))
}

interface UpstreamItem {
  b64_json?: string
  url?: string
  revised_prompt?: string
}

interface UpstreamResponse {
  data?: UpstreamItem[]
  error?: unknown
}

const buildRequestBody = (payload: GenerateImagePayload, fallbackModel: string) => {
  const model = payload.model || fallbackModel
  const isDoubao = model.startsWith('doubao-')
  const isDallE3 = model === 'dall-e-3'
  const body: Record<string, unknown> = {
    model,
    prompt: payload.prompt.trim(),
  }
  if (isDoubao) {
    body.size = payload.size || '2K'
    body.output_format = payload.outputFormat || 'png'
    body.watermark = payload.watermark ?? false
    if ((payload.n ?? 1) > 1) {
      body.n = payload.n
    }
    return body
  }
  body.n = payload.n ?? 1
  body.size = payload.size || '1024x1024'
  if (isDallE3) {
    body.quality = payload.quality || 'hd'
    body.style = payload.style || 'natural'
  } else if (payload.quality) {
    body.quality = payload.quality
  }
  return body
}

const callUpstream = async (
  baseUrl: string,
  apiKey: string,
  body: Record<string, unknown>,
): Promise<{ ok: boolean; status: number; json: UpstreamResponse; text: string }> => {
  const upstream = await fetch(`${baseUrl.replace(/\/$/, '')}/images/generations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  })
  const text = await upstream.text()
  let json: UpstreamResponse = {}
  try {
    json = text ? (JSON.parse(text) as UpstreamResponse) : {}
  } catch {
    /* keep raw text for debug */
  }
  return { ok: upstream.ok, status: upstream.status, json, text }
}

const handleGenerate: Connect.NextHandleFunction = async (req, res) => {
  const apiKey = process.env.ARK_API_KEY || process.env.OPENAI_API_KEY
  const baseUrl =
    process.env.ARK_BASE_URL ||
    process.env.OPENAI_BASE_URL ||
    'https://ark.cn-beijing.volces.com/api/v3'
  const fallbackModel =
    process.env.ARK_IMAGE_MODEL ||
    process.env.OPENAI_IMAGE_MODEL ||
    'doubao-seedream-5-0-260128'

  if (!apiKey) {
    sendJson(res, 500, { error: 'missing ARK_API_KEY (or OPENAI_API_KEY) in environment' })
    return
  }

  let payload: GenerateImagePayload
  try {
    payload = await readJsonBody(req)
  } catch (error) {
    sendJson(res, 400, { error: 'invalid json body', detail: String(error) })
    return
  }

  if (!(payload.prompt || '').trim()) {
    sendJson(res, 400, { error: 'prompt is required' })
    return
  }

  const body = buildRequestBody(payload, fallbackModel)
  const maxAttempts = 2
  let lastError: unknown = null

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const result = await callUpstream(baseUrl, apiKey, body)
      if (!result.ok) {
        lastError = result.json.error || result.text
        if (attempt < maxAttempts) {
          await new Promise((resolve) => setTimeout(resolve, 800))
          continue
        }
        sendJson(res, result.status, { error: 'upstream error', detail: result.json.error || result.text })
        return
      }
      const item = result.json.data?.[0]
      if (!item) {
        lastError = 'empty data from upstream'
        if (attempt < maxAttempts) {
          await new Promise((resolve) => setTimeout(resolve, 800))
          continue
        }
        sendJson(res, 502, { error: 'empty data from upstream', detail: result.json })
        return
      }
      const imageDataUrl = item.b64_json ? `data:image/png;base64,${item.b64_json}` : item.url || ''
      sendJson(res, 200, {
        imageDataUrl,
        model: body.model,
        revisedPrompt: item.revised_prompt,
      })
      return
    } catch (error) {
      lastError = error
      console.error(`[image-api] attempt ${attempt}/${maxAttempts} failed:`, error)
      if (attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, 800))
      }
    }
  }

  const detail = lastError instanceof Error ? `${lastError.name}: ${lastError.message}` : String(lastError)
  sendJson(res, 500, { error: 'request failed after retries', detail })
}

export const imageApiPlugin = (): Plugin => ({
  name: 'douyin-workbench-image-api',
  configureServer(server: ViteDevServer) {
    server.middlewares.use('/api/generate-image', (req, res, next) => {
      if (req.method !== 'POST') {
        next()
        return
      }
      void handleGenerate(req, res, next)
    })
  },
  configurePreviewServer(server) {
    server.middlewares.use('/api/generate-image', (req, res, next) => {
      if (req.method !== 'POST') {
        next()
        return
      }
      void handleGenerate(req, res, next)
    })
  },
})
