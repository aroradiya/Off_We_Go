import { useEffect, useRef, useState } from "react";
import { askAssistant } from "../api/client";
import usePageStyles from "../hooks/usePageStyles";
import assistantCss from "../styles/assistant.css?inline";

const SUGGESTIONS = [
  "What should I pack for a week in Manali?",
  "Plan a 3 day food trip in Jaipur",
  "How much should I budget for Goa?",
  "Best time to visit Kerala?",
];

export default function Assistant() {
  usePageStyles([assistantCss]);

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending, error]);

  async function ask(history) {
    setSending(true);
    setError("");
    try {
      const reply = await askAssistant(history);
      setMessages([...history, { role: "assistant", text: reply }]);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  function send(text) {
    const trimmed = text.trim();
    if (!trimmed || sending) return;
    const history = [...messages, { role: "user", text: trimmed }];
    setMessages(history);
    setInput("");
    ask(history);
  }

  function handleSubmit(event) {
    event.preventDefault();
    send(input);
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      send(input);
    }
  }

  function newChat() {
    setMessages([]);
    setError("");
    setInput("");
  }

  return (
    <section className="assistant">
      <div className="assistant-head">
        <div>
          <h1>Travel Assistant</h1>
          <p>Ask about destinations, packing, budgets and your upcoming trips.</p>
        </div>
        {messages.length > 0 && (
          <button type="button" className="assistant-new" onClick={newChat} disabled={sending}>
            New chat
          </button>
        )}
      </div>

      <div className="assistant-chat" aria-live="polite">
        {messages.length === 0 && (
          <div className="assistant-empty">
            <p>Try one of these, or ask your own question.</p>
            <div className="assistant-suggestions">
              {SUGGESTIONS.map((text) => (
                <button type="button" key={text} onClick={() => send(text)}>
                  {text}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((message, index) => (
            <div key={index} className={"assistant-bubble " + (message.role === "user" ? "from-user" : "from-bot")}>
            {message.text}
          </div>
        ))}

        {sending && <div className="assistant-bubble from-bot typing">Thinking...</div>}

        {error && (
          <div className="assistant-error">
            <span>{error}</span>
            <button type="button" onClick={() => ask(messages)} disabled={sending}>
              Try again
            </button>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      <form className="assistant-form" onSubmit={handleSubmit}>
        <textarea
          rows="1"
          value={input}
          maxLength={1000}
          placeholder="Ask a travel question..."
          aria-label="Your question"
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button type="submit" disabled={sending || !input.trim()}>
          Send
        </button>
      </form>
    </section>
  );
}