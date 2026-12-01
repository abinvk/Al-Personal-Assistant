import { History, Plus, Sparkles, Trash2, WifiOff } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import ChatHistory from '../components/ChatHistory.jsx'
import ChatInput from '../components/ChatInput.jsx'
import ChatMessageList from '../components/ChatMessageList.jsx'
import ChatWelcome from '../components/ChatWelcome.jsx'
import '../styles/chat.css'
import { SAMPLE_CONVERSATIONS, SUGGESTED_PROMPTS } from './chatData.js'

const INITIAL_CONVERSATION = {
  id: 'chat-initial',
  title: 'New Conversation',
  updatedAt: 'Just now',
  messages: [],
}

function formatCurrentTime() {
  return new Date().toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })
}

function getStatusPillMeta(status) {
  switch (status) {
    case 'connected':
      return {
        label: 'Gemini Connected',
        className: 'connected',
        icon: Sparkles,
      }
    case 'unconfigured':
      return {
        label: 'API Key Missing',
        className: 'warning',
        icon: WifiOff,
      }
    case 'offline':
      return {
        label: 'Backend Offline',
        className: 'error',
        icon: WifiOff,
      }
    default:
      return {
        label: 'Checking AI...',
        className: 'warning',
        icon: Sparkles,
      }
  }
}

function AIChat() {
  const outletContext = useOutletContext()
  const searchQuery = (outletContext?.searchQuery ?? '').trim().toLowerCase()

  const [conversations, setConversations] = useState([
    INITIAL_CONVERSATION,
    ...SAMPLE_CONVERSATIONS,
  ])
  const [activeId, setActiveId] = useState(INITIAL_CONVERSATION.id)
  const [inputValue, setInputValue] = useState('')
  const [inputError, setInputError] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [isHistoryOpen, setIsHistoryOpen] = useState(false)
  const [connectionStatus, setConnectionStatus] = useState('checking')

  const abortControllerRef = useRef(null)
  const idCounterRef = useRef(1)

  const abortPendingRequest = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
    }
  }

  useEffect(() => {
    let isMounted = true

    async function checkBackendHealth() {
      try {
        const response = await fetch('/api/health')
        if (!response.ok) {
          if (isMounted) setConnectionStatus('offline')
          return
        }
        const data = await response.json()
        if (!isMounted) return
        setConnectionStatus(data?.configured ? 'connected' : 'unconfigured')
      } catch {
        if (isMounted) setConnectionStatus('offline')
      }
    }

    checkBackendHealth()

    return () => {
      isMounted = false
      abortPendingRequest()
    }
  }, [])

  const activeConversation =
    conversations.find((item) => item.id === activeId) ?? conversations[0]

  const filteredConversations = searchQuery
    ? conversations.filter((item) =>
        item.title.toLowerCase().includes(searchQuery)
      )
    : conversations

  const handleInputChange = (nextValue) => {
    setInputValue(nextValue)
    if (inputError && nextValue.trim()) {
      setInputError('')
    }
  }

  const handleSelectConversation = (conversationId) => {
    abortPendingRequest()
    setIsGenerating(false)
    setInputError('')
    setActiveId(conversationId)
    setIsHistoryOpen(false)
  }

  const handleNewChat = () => {
    abortPendingRequest()
    setIsGenerating(false)
    setInputValue('')
    setInputError('')
    setIsHistoryOpen(false)

    const existingEmpty = conversations.find(
      (item) => item.messages.length === 0
    )
    if (existingEmpty) {
      setActiveId(existingEmpty.id)
      return
    }

    const nextId = `chat-${idCounterRef.current++}`
    const newConversation = {
      id: nextId,
      title: 'New Conversation',
      updatedAt: 'Just now',
      messages: [],
    }
    setConversations((prev) => [newConversation, ...prev])
    setActiveId(nextId)
  }

  const handleClearConversation = () => {
    if (!activeConversation || activeConversation.messages.length === 0) return
    abortPendingRequest()
    setIsGenerating(false)
    setInputError('')

    setConversations((prev) =>
      prev.map((item) =>
        item.id === activeConversation.id
          ? { ...item, title: 'New Conversation', messages: [] }
          : item
      )
    )
  }

  const appendMessageToConversation = (conversationId, messageItem) => {
    setConversations((prev) =>
      prev.map((item) =>
        item.id === conversationId
          ? {
              ...item,
              updatedAt: 'Just now',
              messages: [...item.messages, messageItem],
            }
          : item
      )
    )
  }

  const handleSendMessage = async (rawText) => {
    const text = typeof rawText === 'string' ? rawText.trim() : ''
    if (!text) {
      setInputError('Please enter a message before sending.')
      return
    }

    if (isGenerating || !activeConversation) return

    setInputError('')
    const targetId = activeConversation.id
    const history = activeConversation.messages
      .filter((item) => !item.isNotice && !item.isError)
      .map((item) => ({ sender: item.sender, text: item.text }))

    const userMessage = {
      id: `msg-${idCounterRef.current++}`,
      sender: 'user',
      text,
      timestamp: formatCurrentTime(),
    }

    setInputValue('')
    setConversations((prev) =>
      prev.map((item) => {
        if (item.id !== targetId) return item
        const nextTitle =
          item.messages.length === 0 ? text.slice(0, 42) : item.title
        return {
          ...item,
          title: nextTitle,
          updatedAt: 'Just now',
          messages: [...item.messages, userMessage],
        }
      })
    )

    abortPendingRequest()
    const controller = new AbortController()
    abortControllerRef.current = controller
    setIsGenerating(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: text, history }),
        signal: controller.signal,
      })

      let data = null
      try {
        data = await response.json()
      } catch {
        data = null
      }

      if (!response.ok) {
        if (response.status === 503 && data?.code === 'MISSING_API_KEY') {
          setConnectionStatus('unconfigured')
        } else if (!data?.error && response.status >= 500) {
          setConnectionStatus('offline')
        }

        const errorText =
          data?.error ||
          (response.status >= 500
            ? 'Unable to reach the AI backend service. Make sure the backend server is running and try again.'
            : 'The request could not be completed. Please try again.')

        appendMessageToConversation(targetId, {
          id: `msg-${idCounterRef.current++}`,
          sender: 'assistant',
          isError: true,
          text: errorText,
          timestamp: formatCurrentTime(),
        })
        return
      }

      const replyText =
        typeof data?.reply === 'string' ? data.reply.trim() : ''
      if (!replyText) {
        appendMessageToConversation(targetId, {
          id: `msg-${idCounterRef.current++}`,
          sender: 'assistant',
          isError: true,
          text: 'Received an empty response from the AI service. Please try again.',
          timestamp: formatCurrentTime(),
        })
        return
      }

      setConnectionStatus('connected')
      appendMessageToConversation(targetId, {
        id: `msg-${idCounterRef.current++}`,
        sender: 'assistant',
        text: replyText,
        timestamp: formatCurrentTime(),
      })
    } catch (error) {
      if (error?.name === 'AbortError') return

      setConnectionStatus('offline')
      appendMessageToConversation(targetId, {
        id: `msg-${idCounterRef.current++}`,
        sender: 'assistant',
        isError: true,
        text: 'Network error: Unable to reach the AI backend server. Make sure the backend is running and try again.',
        timestamp: formatCurrentTime(),
      })
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null
        setIsGenerating(false)
      }
    }
  }

  const hasMessages = (activeConversation?.messages.length ?? 0) > 0
  const statusMeta = getStatusPillMeta(connectionStatus)
  const StatusIcon = statusMeta.icon

  return (
    <div className="chat-page">
      <ChatHistory
        conversations={filteredConversations}
        activeId={activeConversation?.id}
        onSelect={handleSelectConversation}
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
      />

      <div
        className={`chat-history-backdrop${isHistoryOpen ? ' open' : ''}`}
        onClick={() => setIsHistoryOpen(false)}
        aria-hidden="true"
      />

      <section className="chat-main-panel" aria-label="AI Chat workspace">
        <header className="chat-header">
          <div className="chat-header-left">
            <button
              type="button"
              className="chat-history-toggle"
              onClick={() => setIsHistoryOpen((prev) => !prev)}
              aria-label="Toggle chat history"
            >
              <History size={17} />
            </button>

            <div className="chat-header-title-wrap">
              <h1 className="chat-header-title">AI Chat</h1>
              <span className={`chat-status-pill ${statusMeta.className}`}>
                <StatusIcon size={12} aria-hidden="true" />
                <span>{statusMeta.label}</span>
              </span>
            </div>
          </div>

          <div className="chat-header-actions">
            <button
              type="button"
              className="chat-header-btn"
              onClick={handleClearConversation}
              disabled={!hasMessages}
            >
              <Trash2 size={15} aria-hidden="true" />
              <span>Clear</span>
            </button>

            <button
              type="button"
              className="chat-header-btn primary"
              onClick={handleNewChat}
            >
              <Plus size={15} aria-hidden="true" />
              <span>New Chat</span>
            </button>
          </div>
        </header>

        <div className="chat-body">
          {hasMessages || isGenerating ? (
            <ChatMessageList
              messages={activeConversation?.messages ?? []}
              isGenerating={isGenerating}
            />
          ) : (
            <ChatWelcome
              prompts={SUGGESTED_PROMPTS}
              onSelectPrompt={handleSendMessage}
              connectionStatus={connectionStatus}
            />
          )}
        </div>

        <ChatInput
          value={inputValue}
          onChange={handleInputChange}
          onSend={handleSendMessage}
          disabled={isGenerating}
          error={inputError}
        />
      </section>
    </div>
  )
}

export default AIChat
