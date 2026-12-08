
import { useState } from "react";
import API_BASE_URL from "../services/api";

function AIChat() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hello! I'm MediShare AI. Ask me anything about safe disposal of expired or unused medicines."
    }
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const sendMessage = async (text = input) => {
    const question = text.trim();

    if (!question || loading) return;

    const savedAuth = JSON.parse(
      localStorage.getItem("medishare_auth") || "null"
    );

    if (!savedAuth?.token) {
      alert("Please log in again to use MediShare AI.");
      return;
    }

    const updatedMessages = [
      ...messages,
      { role: "user", content: question }
    ];

    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/ai-assistant/chat`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${savedAuth.token}`
          },
          body: JSON.stringify({
            messages: updatedMessages
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "AI request failed");
      }

      setMessages((previous) => [
        ...previous,
        { role: "assistant", content: data.reply }
      ]);
    } catch (error) {
      console.error("MediShare AI error:", error);

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content:
            "Sorry, I couldn't connect right now. Please try again."
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const suggestions = [
    "How do I dispose of expired tablets?",
    "Can I throw unused medicines in the dustbin?",
    "How should I dispose of empty medicine bottles?",
    "What should I do with expired syrups?"
  ];

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1> MediShare AI Assistant </h1>
          <p> Your guide to safe medicine disposal </p>
        </div>
        <div style={styles.aiIcon}>✦</div>
      </div>

      <div style={styles.notice}>
        <strong>♧ Responsible medicine disposal matters.</strong>
        <p>
          Get general guidance based on India's CDSCO disposal
          guidance. For medicine-specific advice, consult a pharmacist.
        </p>
      </div>

      <div style={styles.chatBox}>
        <div style={styles.messages}>
          {messages.map((message, index) => (
            <div
              key={index}
              style={{
                ...styles.message,
                alignSelf:
                  message.role === "user" ? "flex-end" : "flex-start",
                background:
                  message.role === "user" ? "#DDF3EB" : "#F1F3F2"
              }}
            >
              <strong>
                {message.role === "user" ? "You" : "MediShare AI"}
              </strong>
              <p>{message.content}</p>
            </div>
          ))}

          {loading && (
            <div style={styles.loading}>
              MediShare AI is thinking...
            </div>
          )}
        </div>

        {messages.length === 1 && (
          <div style={styles.suggestions}>
            <strong>Try asking:</strong>
            {suggestions.map((item) => (
              <button
                key={item}
                style={styles.suggestion}
                onClick={() => sendMessage(item)}
                disabled={loading}
              >
                {item}
              </button>
            ))}
          </div>
        )}

        <form
          style={styles.inputArea}
          onSubmit={(event) => {
            event.preventDefault();
            sendMessage();
          }}
        >
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask about medicine disposal..."
            style={styles.input}
            disabled={loading}
          />
          <button
            type="submit"
            style={styles.sendButton}
            disabled={loading || !input.trim()}
          >
            Send ➤
          </button>
        </form>
      </div>

      <p style={styles.footer}>
        AI responses are general information and are not a substitute
        for advice from a pharmacist or local health authority.
      </p>
    </div>
  );
}

const styles = {
  page: {
    padding: "30px",
    maxWidth: "1050px",
    margin: "0 auto",
    color: "#164B43"
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "22px"
  },
  aiIcon: {
    background: "#DDF3EB",
    borderRadius: "16px",
    padding: "18px",
    fontSize: "28px",
    color: "#087E70"
  },
  notice: {
    background: "#E8F5EF",
    borderRadius: "14px",
    padding: "16px",
    marginBottom: "20px",
    color: "#245B4D"
  },
  chatBox: {
    background: "white",
    border: "1px solid #E0E9E4",
    borderRadius: "16px",
    padding: "20px",
    boxShadow: "0 4px 18px rgba(0,0,0,0.04)"
  },
  messages: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
    minHeight: "280px",
    maxHeight: "430px",
    overflowY: "auto",
    padding: "10px"
  },
  message: {
    padding: "14px 18px",
    borderRadius: "14px",
    maxWidth: "80%",
    lineHeight: "1.5",
    whiteSpace: "pre-wrap"
  },
  loading: {
    color: "#71847C",
    fontStyle: "italic",
    padding: "10px"
  },
  suggestions: {
    display: "flex",
    flexWrap: "wrap",
    gap: "10px",
    margin: "20px 0"
  },
  suggestion: {
    border: "1px solid #C9E3D8",
    background: "#F5FAF7",
    color: "#245B4D",
    padding: "10px 14px",
    borderRadius: "20px",
    cursor: "pointer"
  },
  inputArea: {
    display: "flex",
    gap: "10px",
    marginTop: "20px"
  },
  input: {
    flex: 1,
    minWidth: 0,
    padding: "14px",
    border: "1px solid #CCDAD3",
    borderRadius: "10px",
    fontSize: "15px"
  },
  sendButton: {
    background: "#087E70",
    color: "white",
    border: "none",
    borderRadius: "10px",
    padding: "12px 22px",
    cursor: "pointer"
  },
  footer: {
    fontSize: "12px",
    color: "#71847C",
    marginTop: "16px"
  }
};

export default AIChat;
