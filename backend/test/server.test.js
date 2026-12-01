import assert from 'node:assert/strict'
import http from 'node:http'
import { afterEach, describe, it } from 'node:test'
import { createApp } from '../server.js'

function startTestServer(app) {
  return new Promise((resolve) => {
    const server = http.createServer(app)
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address()
      resolve({
        server,
        baseUrl: `http://127.0.0.1:${port}`,
      })
    })
  })
}

function closeTestServer(server) {
  return new Promise((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()))
  })
}

describe('Backend API', () => {
  const originalKey = process.env.GEMINI_API_KEY
  let activeServer = null

  afterEach(async () => {
    if (originalKey === undefined) {
      delete process.env.GEMINI_API_KEY
    } else {
      process.env.GEMINI_API_KEY = originalKey
    }
    if (activeServer) {
      await closeTestServer(activeServer)
      activeServer = null
    }
  })

  it('GET /api/health reports configuration status without exposing key', async () => {
    delete process.env.GEMINI_API_KEY
    const { server, baseUrl } = await startTestServer(createApp())
    activeServer = server

    const res = await fetch(`${baseUrl}/api/health`)
    const data = await res.json()

    assert.equal(res.status, 200)
    assert.equal(data.ok, true)
    assert.equal(data.configured, false)
    assert.equal(typeof data.model, 'string')
  })

  it('POST /api/chat rejects empty or whitespace messages with 400', async () => {
    const { server, baseUrl } = await startTestServer(createApp())
    activeServer = server

    const res = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: '   ' }),
    })
    const data = await res.json()

    assert.equal(res.status, 400)
    assert.equal(data.error, 'Message cannot be empty.')
  })

  it('POST /api/chat returns 503 when GEMINI_API_KEY is missing', async () => {
    delete process.env.GEMINI_API_KEY
    const { server, baseUrl } = await startTestServer(createApp())
    activeServer = server

    const res = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'Hello' }),
    })
    const data = await res.json()

    assert.equal(res.status, 503)
    assert.match(data.error, /GEMINI_API_KEY/i)
  })

  it('POST /api/chat forwards history and message to Gemini and returns reply', async () => {
    let capturedParams = null
    const app = createApp({
      aiClientFactory: () => ({
        models: {
          generateContent: async (params) => {
            capturedParams = params
            return { text: 'Here is your daily plan.' }
          },
        },
      }),
    })

    const { server, baseUrl } = await startTestServer(app)
    activeServer = server

    const res = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'Plan my afternoon',
        history: [
          { sender: 'user', text: 'Hi' },
          { sender: 'assistant', text: 'Hello! How can I help?' },
        ],
      }),
    })
    const data = await res.json()

    assert.equal(res.status, 200)
    assert.equal(data.reply, 'Here is your daily plan.')
    assert.equal(capturedParams.contents.length, 3)
    assert.deepEqual(capturedParams.contents[0], {
      role: 'user',
      parts: [{ text: 'Hi' }],
    })
    assert.deepEqual(capturedParams.contents[1], {
      role: 'model',
      parts: [{ text: 'Hello! How can I help?' }],
    })
    assert.deepEqual(capturedParams.contents[2], {
      role: 'user',
      parts: [{ text: 'Plan my afternoon' }],
    })
  })

  it('POST /api/chat maps Gemini API errors cleanly', async () => {
    const app = createApp({
      aiClientFactory: () => ({
        models: {
          generateContent: async () => {
            const err = new Error('API key not valid')
            err.status = 400
            throw err
          },
        },
      }),
    })

    const { server, baseUrl } = await startTestServer(app)
    activeServer = server

    const res = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'Hello' }),
    })
    const data = await res.json()

    assert.equal(res.status, 502)
    assert.match(data.error, /authentication failed/i)
  })
})
