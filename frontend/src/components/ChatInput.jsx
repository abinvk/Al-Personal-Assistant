import { Send } from 'lucide-react'

function ChatInput({ value, onChange, onSend, disabled, error }) {
  const submitMessage = () => {
    if (disabled) return
    onSend(value)
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      submitMessage()
    }
  }

  const canSend = value.trim().length > 0 && !disabled

  return (
    <div className="chat-composer-wrapper">
      <div className="chat-composer">
        <div className="chat-input-box">
          <textarea
            className="chat-textarea"
            rows={2}
            placeholder="Type a message to your AI assistant..."
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            aria-label="Message input"
          />
          <button
            type="button"
            className="chat-send-btn"
            onClick={submitMessage}
            disabled={!canSend}
          >
            <Send size={15} aria-hidden="true" />
            <span>Send</span>
          </button>
        </div>

        {error && (
          <p className="chat-input-error" role="alert">
            {error}
          </p>
        )}

        <div className="chat-composer-hints">
          <span>Enter to send · Shift + Enter for a new line</span>
          <span>Powered by Gemini AI</span>
        </div>
      </div>
    </div>
  )
}

export default ChatInput
