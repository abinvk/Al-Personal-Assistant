import { History, MessageSquare, X } from 'lucide-react'

function ChatHistory({ conversations, activeId, onSelect, isOpen, onClose }) {
  return (
    <aside
      className={`chat-history-panel${isOpen ? ' open' : ''}`}
      aria-label="Chat history"
    >
      <div className="chat-history-header">
        <div className="chat-history-title-group">
          <History size={16} aria-hidden="true" />
          <span>Chat History</span>
        </div>

        <button
          type="button"
          className="chat-history-close"
          onClick={onClose}
          aria-label="Close chat history"
        >
          <X size={16} />
        </button>
      </div>

      <div className="chat-history-list">
        <span className="chat-history-section-label">Conversations</span>
        {conversations.map((conversation) => {
          const isActive = conversation.id === activeId
          const count = conversation.messages.length
          return (
            <button
              key={conversation.id}
              type="button"
              className={`chat-history-item${isActive ? ' active' : ''}`}
              onClick={() => onSelect(conversation.id)}
            >
              <MessageSquare
                size={15}
                className="chat-history-item-icon"
                aria-hidden="true"
              />
              <span className="chat-history-item-body">
                <span className="chat-history-item-title">
                  {conversation.title}
                </span>
                <span className="chat-history-item-meta">
                  {conversation.updatedAt} · {count}{' '}
                  {count === 1 ? 'message' : 'messages'}
                </span>
              </span>
            </button>
          )
        })}
      </div>

      <div className="chat-history-footer">
        Local UI preview · AI responses are not connected yet.
      </div>
    </aside>
  )
}

export default ChatHistory
