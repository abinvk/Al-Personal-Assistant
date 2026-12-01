import { GoogleGenAI } from '@google/genai'
import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Load backend/.env first, then fall back to workspace root .env if needed.
dotenv.config({ path: path.resolve(__dirname, '.env') })
dotenv.config({ path: path.resolve(__dirname, '../.env') })

const DEFAULT_MODEL = 'gemini-flash-lite-latest'
const DEFAULT_PORT = 3001
const MAX_HISTORY_ITEMS = 20

const SYSTEM_INSTRUCTION =
  'You are a helpful, clear, and concise AI Personal Assistant. Help the user with productivity, planning, tasks, notes, coding, and general questions.'

function getApiKey() {
  return typeof process.env.GEMINI_API_KEY === 'string'
    ? process.env.GEMINI_API_KEY.trim()
    : ''
}

function getModelName() {
  const configured =
    typeof process.env.GEMINI_MODEL === 'string'
      ? process.env.GEMINI_MODEL.trim()
      : ''
  return configured || DEFAULT_MODEL
}

function buildContents(message, history) {
  const contents = []

  if (Array.isArray(history)) {
    const recentHistory = history.slice(-MAX_HISTORY_ITEMS)
    for (const item of recentHistory) {
      if (!item || typeof item.text !== 'string') continue
      const text = item.text.trim()
      if (!text) continue
      if (item.sender !== 'user' && item.sender !== 'assistant') continue

      contents.push({
        role: item.sender === 'user' ? 'user' : 'model',
        parts: [{ text }],
      })
    }
  }

  contents.push({
    role: 'user',
    parts: [{ text: message }],
  })

  return contents
}

function mapGeminiError(error) {
  const rawStatus = Number(error?.status ?? error?.statusCode)
  const rawMessage =
    typeof error?.message === 'string' ? error.message.toLowerCase() : ''

  if (
    rawStatus === 401 ||
    rawStatus === 403 ||
    rawMessage.includes('api key not valid') ||
    rawMessage.includes('permission denied')
  ) {
    return {
      status: 502,
      message:
        'Gemini API authentication failed. Please verify your GEMINI_API_KEY in backend/.env.',
    }
  }

  if (rawStatus === 429 || rawMessage.includes('quota') || rawMessage.includes('rate limit')) {
    return {
      status: 429,
      message:
        'Gemini API rate limit or quota exceeded. Please wait a moment and try again.',
    }
  }

  if (
    rawStatus === 503 ||
    rawMessage.includes('unavailable') ||
    rawMessage.includes('high demand')
  ) {
    return {
      status: 503,
      message:
        'Gemini AI is temporarily experiencing high demand. Please try again in a moment.',
    }
  }

  if (rawStatus === 404 || rawMessage.includes('not found')) {
    return {
      status: 502,
      message:
        'Configured Gemini model was not found or is unavailable. Check GEMINI_MODEL in backend/.env.',
    }
  }

  if (rawStatus >= 400 && rawStatus < 500) {
    return {
      status: 400,
      message: 'The AI service could not process that request. Please rephrase and try again.',
    }
  }

  return {
    status: 502,
    message: 'Failed to get a response from Gemini AI. Please try again shortly.',
  }
}

function isTransientError(error) {
  const status = Number(error?.status ?? error?.statusCode)
  const message =
    typeof error?.message === 'string' ? error.message.toLowerCase() : ''
  return (
    status === 503 ||
    message.includes('unavailable') ||
    message.includes('high demand')
  )
}

async function generateContentWithRetry(ai, params) {
  try {
    return await ai.models.generateContent(params)
  } catch (error) {
    if (!isTransientError(error)) {
      throw error
    }
    await new Promise((resolve) => setTimeout(resolve, 1200))
    return ai.models.generateContent(params)
  }
}

export function createApp({ aiClientFactory } = {}) {
  const app = express()

  app.use(cors())
  app.use(express.json({ limit: '1mb' }))

  app.use((err, _req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
      return res.status(400).json({ error: 'Invalid JSON request body.' })
    }
    return next(err)
  })

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      configured: Boolean(getApiKey()),
      model: getModelName(),
    })
  })

  app.post('/api/chat', async (req, res) => {
    const rawMessage = req.body?.message
    if (typeof rawMessage !== 'string' || !rawMessage.trim()) {
      return res.status(400).json({ error: 'Message cannot be empty.' })
    }

    const message = rawMessage.trim()
    const apiKey = getApiKey()
    if (!apiKey && !aiClientFactory) {
      return res.status(503).json({
        code: 'MISSING_API_KEY',
        error:
          'Gemini API key is not configured on the server. Add GEMINI_API_KEY to backend/.env and restart the backend.',
      })
    }

    const model = getModelName()

    try {
      const ai = aiClientFactory
        ? aiClientFactory()
        : new GoogleGenAI({ apiKey })

      const contents = buildContents(message, req.body?.history)
      const response = await generateContentWithRetry(ai, {
        model,
        contents,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
        },
      })

      const reply = typeof response?.text === 'string' ? response.text.trim() : ''
      if (!reply) {
        return res.status(502).json({
          error: 'Gemini returned an empty response. Please try again.',
        })
      }

      return res.json({ reply, model })
    } catch (error) {
      console.error('Gemini API request failed:', error?.message || error)
      const mapped = mapGeminiError(error)
      return res.status(mapped.status).json({ error: mapped.message })
    }
  })

  return app
}

const isMainModule =
  process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url

if (isMainModule) {
  const port = Number(process.env.PORT) || DEFAULT_PORT
  const app = createApp()

  app.listen(port, () => {
    console.log(`Backend server listening on http://localhost:${port}`)
    if (!getApiKey()) {
      console.warn(
        'Warning: GEMINI_API_KEY is not set. Add it to backend/.env to enable /api/chat responses.'
      )
    }
  })
}
