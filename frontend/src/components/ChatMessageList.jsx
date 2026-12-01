import { Sparkles } from 'lucide-react'
import { useEffect, useRef } from 'react'

function ChatMessageList({ messages, isGenerating }) {
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length, isGenerating])

  return (
    <div className="chat-messages" role="log" aria-live="polite">
      {messages.map((message) => {
        const isUser = message.sender === 'user'
        const bubbleVariant = isUser
          ? 'user'
          : message.isError
            ? 'error'
            : message.isNotice
              ? 'notice'
              : 'assistant'

        return (
          <article
            key={message.id}
            className={`chat-message-row ${isUser ? 'user' : 'assistant'}`}
          >
            <div
              className={`chat-message-avatar ${isUser ? 'user' : 'assistant'}`}
              aria-hidden="true"
            >
              {isUser ? 'AM' : <Sparkles size={16} />}
            </div>

            <div className="chat-message-content">
              <div className="chat-message-meta">
                <span>{isUser ? 'You' : 'AI Assistant'}</span>
                <span>·</span>
                <span>{message.timestamp}</span>
              </div>
              <div className={`chat-message-bubble ${bubbleVariant}`}>
                {message.text}
              </div>
            </div>
          </article>
        )
      })}

      {isGenerating && (
        <article className="chat-message-row assistant" aria-label="Loading">
          <div className="chat-message-avatar assistant" aria-hidden="true">
            <Sparkles size={16} />
          </div>
          <div className="chat-message-content">
            <div className="chat-message-meta">
              <span>AI Assistant</span>
            </div>
            <div className="chat-message-bubble assistant">
              <span className="chat-loading-dots" role="status">
                <span className="chat-loading-dot" />
                <span className="chat-loading-dot" />
                <span className="chat-loading-dot" />
                <span className="chat-loading-label">
                  Generating response...
                </span>
              </span>
            </div>
          </div>
        </article>
      )}

      <div ref={bottomRef} aria-hidden="true" />
    </div>
  )
}

export default ChatMessageList
