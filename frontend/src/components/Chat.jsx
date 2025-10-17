import React, { useState } from "react";
import axios from "axios";
import { v4 as uuidv4 } from "uuid";

export default function Chat() {
  const [sessionId, setSessionId] = useState("");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const newSession = sessionId || uuidv4();
    setMessages((prev) => [...prev, { role: "user", text: input }]);
    setLoading(true);

    try {
      const res = await axios.post("http://localhost:4000/api/chat", {
        sessionId: newSession,
        message: input,
      });

      setSessionId(res.data.sessionId || newSession);
      setMessages((prev) => [...prev, { role: "bot", text: res.data.message }]);

      if (res.data.escalated) {
        alert("⚠️ Escalated to human agent!");
      }
    } catch (err) {
      console.error("API error:", err?.message || err);
      alert("Server error — check backend. See console for details.");
    } finally {
      setInput("");
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
    setSessionId("");
    alert("Chat cleared");
  };

  return (
    <div className="w-full max-w-lg bg-white rounded-2xl shadow-lg p-6">
      <h1 className="text-2xl font-bold text-center mb-4">🤖 AI Customer Support Bot</h1>

      <div className="bg-gray-100 p-3 mb-3 rounded text-sm">
        💡 Try asking: <strong>How to reset password?</strong> / <strong>Refund policy?</strong>
      </div>

      <div className="h-80 overflow-y-auto border p-3 mb-3 rounded bg-gray-50">
        {messages.length === 0 ? (
          <p className="text-gray-400 text-center mt-8">Start the conversation...</p>
        ) : (
          messages.map((m, i) => (
            <div key={i} className={`my-2 p-2 rounded ${m.role === "user" ? "bg-blue-100 text-right" : "bg-gray-200 text-left"}`}>
              <strong>{m.role === "user" ? "You" : "Bot"}:</strong> {m.text}
            </div>
          ))
        )}
        {loading && <div className="text-gray-500 italic">Bot is typing...</div>}
      </div>

      <div className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message..."
          className="flex-1 border rounded px-3 py-2"
        />
        <button onClick={sendMessage} disabled={loading} className="bg-blue-600 text-white px-4 py-2 rounded">
          Send
        </button>
      </div>

      <button onClick={clearChat} className="mt-3 text-sm text-gray-600">🗑️ Clear</button>
    </div>
  );
}
