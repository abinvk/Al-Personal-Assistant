import { History, Plus, Trash2, WifiOff } from 'lucide-react'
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

function AIChat() {
  const outletContext = useOutletContext()
  const searchQuery = (outletContext?.searchQuery ?? '').trim().toLowerCase()

  const [conversations, setConversations] = useState([
    INITIAL_CONVERSATION,
    ...SAMPLE_CONVERSATIONS,
  ])
  const [activeId, setActiveId] = useState(INITIAL_CONVERSATION.id)
  const [inputValue, setInputValue] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [isHistoryOpen, setIsHistoryOpen] = useState(false)

  const pendingTimerRef = useRef(null)
  const idCounterRef = useRef(1)

  const clearPendingTimer = () => {
    if (pendingTimerRef.current !== null) {
      window.clearTimeout(pendingTimerRef.current)
      pendingTimerRef.current = null
    }
  }

  useEffect(() => clearPendingTimer, [])

  const activeConversation =
    conversations.find((item) => item.id === activeId) ?? conversations[0]

  const filteredConversations = searchQuery
    ? conversations.filter((item) =>
        item.title.toLowerCase().includes(searchQuery)
      )
    : conversations

  const handleSelectConversation = (conversationId) => {
    clearPendingTimer()
    setIsGenerating(false)
    setActiveId(conversationId)
    setIsHistoryOpen(false)
  }

  const handleNewChat = () => {
    clearPendingTimer()
    setIsGenerating(false)
    setInputValue('')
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
    clearPendingTimer()
    setIsGenerating(false)

    setConversations((prev) =>
      prev.map((item) =>
        item.id === activeConversation.id
          ? { ...item, title: 'New Conversation', messages: [] }
          : item
      )
    )
  }

  const handleSendMessage = (rawText) => {
    const text = rawText.trim()
    if (!text || isGenerating || !activeConversation) return

    const targetId = activeConversation.id
    const timestamp = formatCurrentTime()
    const userMessage = {
      id: `msg-${idCounterRef.current++}`,
      sender: 'user',
      text,
      timestamp,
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

    setIsGenerating(true)
    clearPendingTimer()

    pendingTimerRef.current = window.setTimeout(() => {
      pendingTimerRef.current = null
      const noticeMessage = {
        id: `msg-${idCounterRef.current++}`,
        sender: 'assistant',
        isNotice: true,
        text: 'AI responses are not connected yet. Your message was added locally — live Gemini responses will appear here once API integration is enabled.',
        timestamp: formatCurrentTime(),
      }

      setConversations((prev) =>
        prev.map((item) =>
          item.id === targetId
            ? { ...item, messages: [...item.messages, noticeMessage] }
            : item
        )
      )
      setIsGenerating(false)
    }, 650)
  }

  const hasMessages = (activeConversation?.messages.length ?? 0) > 0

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
              <span className="chat-status-pill">
                <WifiOff size={12} aria-hidden="true" />
                <span>AI Not Connected</span>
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
            />
          )}
        </div>

        <ChatInput
          value={inputValue}
          onChange={setInputValue}
          onSend={handleSendMessage}
          disabled={isGenerating}
        />
      </section>
    </div>
  )
}

export default AIChat
