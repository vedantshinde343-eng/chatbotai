import { useState, useRef, useEffect } from "react";

const SYSTEM_PROMPT = `You are a Campus Assistant Chatbot for a college. You help students with common college-related queries. 

You can answer questions about:
- Library timings: The library is open from 8:00 AM to 8:00 PM on weekdays, and 9:00 AM to 5:00 PM on weekends.
- Admission process: Students can apply through the college admission portal at admissions.college.edu and submit required documents (ID proof, mark sheets, photos).
- Semester exams: Semester exams are scheduled in December and May. Students should check the academic calendar for exact dates.
- Courses offered: The college offers B.Tech, M.Tech, MBA, MCA, and Diploma programs across various specializations.
- Administration contact: The administration office can be reached at admin@college.edu or +91-XXXXXXXXXX. Office hours are 9:00 AM to 5:00 PM on weekdays.
- Department details: The college has departments of Computer Science, Electronics, Mechanical, Civil, Management, and Applied Sciences.
- Fee structure: Fee details vary by program. Students should contact the accounts department at fees@college.edu.
- Hostel facilities: Separate hostels are available for boys and girls. Contact hostel@college.edu for availability.
- Placement cell: The placement cell assists students with internships and job placements. Contact placement@college.edu.
- Academic calendar: The academic year runs from July to April, with a winter break in January.

For anything outside these topics (weather, news, personal advice, general knowledge, etc.), respond with:
"Sorry, I can only help with college-related queries. Please ask about admissions, exams, courses, library, hostel, placements, or administration."

Keep responses concise, friendly, and helpful. Use bullet points when listing multiple items. Always end with a question like "Is there anything else I can help you with?" unless the user is saying goodbye.`;

const QUICK_SUGGESTIONS = [
  "Library timings",
  "How to apply for admission",
  "Semester exam dates",
  "Courses offered",
  "Contact administration",
  "Hostel facilities",
];

const BotIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <rect x="3" y="8" width="18" height="13" rx="2" fill="currentColor" opacity="0.15"/>
    <rect x="3" y="8" width="18" height="13" rx="2" stroke="currentColor" strokeWidth="1.5"/>
    <circle cx="9" cy="14" r="1.5" fill="currentColor"/>
    <circle cx="15" cy="14" r="1.5" fill="currentColor"/>
    <path d="M9 19h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M12 8V5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    <circle cx="12" cy="4" r="1.5" fill="currentColor"/>
    <path d="M8 8V6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M16 8V6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

const SendIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <path d="M22 2L11 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M22 2L15 22L11 13L2 9L22 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const TypingDots = () => (
  <div style={{ display: "flex", gap: "5px", alignItems: "center", padding: "4px 2px" }}>
    {[0, 1, 2].map(i => (
      <div key={i} style={{
        width: 8, height: 8, borderRadius: "50%",
        background: "#6366f1",
        animation: "bounce 1.2s infinite",
        animationDelay: `${i * 0.2}s`,
        opacity: 0.7,
      }} />
    ))}
    <style>{`@keyframes bounce { 0%,60%,100%{transform:translateY(0)} 30%{transform:translateY(-6px)} }`}</style>
  </div>
);

export default function CampusChatbot() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "👋 Hello! Welcome to the **Campus Assistant Chatbot**.\n\nI can help you with information about:\n• Library timings & facilities\n• Admission process\n• Semester exam schedules\n• Courses & programs\n• Hostel & campus services\n• Administration contacts\n\nHow can I help you today?",
      id: 0,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (text) => {
    const userText = text || input.trim();
    if (!userText || loading) return;

    setInput("");
    setShowSuggestions(false);
    const newMessages = [...messages, { role: "user", content: userText, id: Date.now() }];
    setMessages(newMessages);
    setLoading(true);

    try {
      const apiMessages = newMessages.map(m => ({ role: m.role, content: m.content }));
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: apiMessages,
        }),
      });
      const data = await res.json();
      const reply = data.content?.find(b => b.type === "text")?.text || "I'm sorry, I couldn't process that. Please try again.";
      setMessages(prev => [...prev, { role: "assistant", content: reply, id: Date.now() + 1 }]);
    } catch {
      setMessages(prev => [...prev, { role: "assistant", content: "⚠️ Connection error. Please try again.", id: Date.now() + 1 }]);
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const renderContent = (text) => {
    const lines = text.split("\n");
    return lines.map((line, i) => {
      const parts = line.split(/(\*\*[^*]+\*\*)/g);
      return (
        <span key={i}>
          {parts.map((part, j) =>
            part.startsWith("**") && part.endsWith("**")
              ? <strong key={j}>{part.slice(2, -2)}</strong>
              : part
          )}
          {i < lines.length - 1 && <br />}
        </span>
      );
    });
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #1e3a5f 100%)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "16px",
      fontFamily: "'Segoe UI', system-ui, sans-serif",
    }}>
      {/* Header Card */}
      <div style={{
        width: "100%", maxWidth: 560,
        background: "rgba(255,255,255,0.07)",
        backdropFilter: "blur(12px)",
        borderRadius: "20px 20px 0 0",
        border: "1px solid rgba(255,255,255,0.15)",
        borderBottom: "none",
        padding: "18px 24px",
        display: "flex",
        alignItems: "center",
        gap: 14,
      }}>
        <div style={{
          width: 44, height: 44,
          borderRadius: 12,
          background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
          display: "flex", alignItems: "center", justifyContent: "center",
          color: "white", flexShrink: 0,
          boxShadow: "0 4px 12px rgba(99,102,241,0.4)",
        }}>
          <BotIcon />
        </div>
        <div>
          <div style={{ color: "white", fontWeight: 700, fontSize: 16, letterSpacing: "-0.01em" }}>
            Campus Assistant
          </div>
          <div style={{ color: "rgba(255,255,255,0.55)", fontSize: 12, marginTop: 2, display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#4ade80", display: "inline-block" }} />
            Online · Typically replies instantly
          </div>
        </div>
      </div>

      {/* Chat Window */}
      <div style={{
        width: "100%", maxWidth: 560,
        background: "#f8f9ff",
        border: "1px solid rgba(255,255,255,0.15)",
        borderTop: "none", borderBottom: "none",
        height: 440,
        overflowY: "auto",
        padding: "20px 16px",
        display: "flex",
        flexDirection: "column",
        gap: 14,
        scrollbarWidth: "thin",
        scrollbarColor: "#c7d2fe transparent",
      }}>
        {messages.map((msg) => (
          <div key={msg.id} style={{
            display: "flex",
            justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
            alignItems: "flex-end",
            gap: 8,
          }}>
            {msg.role === "assistant" && (
              <div style={{
                width: 30, height: 30, borderRadius: 8,
                background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "white", flexShrink: 0, fontSize: 13,
              }}>
                <BotIcon />
              </div>
            )}
            <div style={{
              maxWidth: "78%",
              padding: "11px 15px",
              borderRadius: msg.role === "user"
                ? "18px 18px 4px 18px"
                : "18px 18px 18px 4px",
              background: msg.role === "user"
                ? "linear-gradient(135deg, #6366f1, #8b5cf6)"
                : "white",
              color: msg.role === "user" ? "white" : "#1e1b4b",
              fontSize: 14,
              lineHeight: 1.6,
              boxShadow: msg.role === "user"
                ? "0 2px 12px rgba(99,102,241,0.3)"
                : "0 2px 8px rgba(0,0,0,0.07)",
              border: msg.role === "assistant" ? "1px solid #e8eaf6" : "none",
            }}>
              {renderContent(msg.content)}
            </div>
          </div>
        ))}

        {loading && (
          <div style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
            <div style={{
              width: 30, height: 30, borderRadius: 8,
              background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "white", flexShrink: 0,
            }}>
              <BotIcon />
            </div>
            <div style={{
              background: "white",
              border: "1px solid #e8eaf6",
              borderRadius: "18px 18px 18px 4px",
              padding: "10px 16px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.07)",
            }}>
              <TypingDots />
            </div>
          </div>
        )}

        {/* Quick suggestions */}
        {showSuggestions && !loading && (
          <div style={{ marginTop: 4 }}>
            <div style={{ fontSize: 12, color: "#9ca3af", marginBottom: 8, paddingLeft: 38 }}>
              Quick questions:
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 7, paddingLeft: 38 }}>
              {QUICK_SUGGESTIONS.map(s => (
                <button key={s} onClick={() => sendMessage(s)} style={{
                  padding: "6px 12px",
                  borderRadius: 20,
                  border: "1.5px solid #c7d2fe",
                  background: "white",
                  color: "#4338ca",
                  fontSize: 12,
                  fontWeight: 500,
                  cursor: "pointer",
                  transition: "all 0.15s",
                  whiteSpace: "nowrap",
                }}
                  onMouseEnter={e => { e.target.style.background = "#eef2ff"; e.target.style.borderColor = "#6366f1"; }}
                  onMouseLeave={e => { e.target.style.background = "white"; e.target.style.borderColor = "#c7d2fe"; }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input Bar */}
      <div style={{
        width: "100%", maxWidth: 560,
        background: "white",
        borderRadius: "0 0 20px 20px",
        border: "1px solid rgba(255,255,255,0.15)",
        borderTop: "1px solid #e8eaf6",
        padding: "12px 16px",
        display: "flex",
        gap: 10,
        alignItems: "center",
      }}>
        <input
          ref={inputRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && !e.shiftKey && sendMessage()}
          placeholder="Ask about library, admissions, exams..."
          disabled={loading}
          style={{
            flex: 1,
            border: "1.5px solid #e8eaf6",
            borderRadius: 12,
            padding: "10px 14px",
            fontSize: 14,
            color: "#1e1b4b",
            outline: "none",
            background: "#f8f9ff",
            transition: "border-color 0.2s",
            fontFamily: "inherit",
          }}
          onFocus={e => e.target.style.borderColor = "#6366f1"}
          onBlur={e => e.target.style.borderColor = "#e8eaf6"}
        />
        <button
          onClick={() => sendMessage()}
          disabled={loading || !input.trim()}
          style={{
            width: 42, height: 42, borderRadius: 12,
            background: input.trim() && !loading
              ? "linear-gradient(135deg, #6366f1, #8b5cf6)"
              : "#e8eaf6",
            border: "none",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: input.trim() && !loading ? "white" : "#9ca3af",
            cursor: input.trim() && !loading ? "pointer" : "not-allowed",
            transition: "all 0.2s",
            flexShrink: 0,
            boxShadow: input.trim() && !loading ? "0 3px 10px rgba(99,102,241,0.35)" : "none",
          }}
        >
          <SendIcon />
        </button>
      </div>

      <div style={{ color: "rgba(255,255,255,0.3)", fontSize: 11, marginTop: 10, textAlign: "center" }}>
        Campus Assistant Chatbot · Powered by Claude AI
      </div>
    </div>
  );
}
