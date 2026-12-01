import { ArrowUpRight, Info, Sparkles } from 'lucide-react'

function getBannerMessage(connectionStatus) {
  switch (connectionStatus) {
    case 'connected':
      return 'Connected to Gemini AI. Start a conversation or choose a prompt below.'
    case 'unconfigured':
      return 'Backend is running, but GEMINI_API_KEY is not configured yet. Add it to backend/.env to enable live responses.'
    case 'offline':
      return 'AI backend is currently offline. Start the backend server to enable live Gemini responses.'
    default:
      return 'Connecting to Gemini AI backend...'
  }
}

function ChatWelcome({ prompts, onSelectPrompt, connectionStatus }) {
  return (
    <div className="chat-welcome">
      <span className="chat-welcome-badge" aria-hidden="true">
        <Sparkles size={24} />
      </span>

      <div>
        <h2 className="chat-welcome-title">
          Hi Alex, how can I assist you today?
        </h2>
        <p className="chat-welcome-subtitle">
          Start a conversation below or pick a suggested prompt to explore your
          tasks, notes, and daily schedule.
        </p>
      </div>

      <div className="chat-notice-banner" role="status">
        <Info size={16} className="chat-notice-icon" aria-hidden="true" />
        <span>{getBannerMessage(connectionStatus)}</span>
      </div>

      <div className="chat-prompts-grid">
        {prompts.map(({ id, text, hint, icon: Icon }) => (
          <button
            key={id}
            type="button"
            className="chat-prompt-card"
            onClick={() => onSelectPrompt(text)}
          >
            <div className="chat-prompt-top">
              <span className="chat-prompt-icon" aria-hidden="true">
                <Icon size={16} />
              </span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </div>
            <span className="chat-prompt-text">{text}</span>
            <span className="chat-prompt-hint">{hint}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

export default ChatWelcome
