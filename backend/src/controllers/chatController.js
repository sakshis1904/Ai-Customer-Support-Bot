import { v4 as uuidv4 } from "uuid";
import Session from "../models/sessionModel.js";
import FAQ from "../models/faqModel.js";
import { getShortTermMemory, appendShortTermMemory } from "../services/memoryService.js";
import { generateAIResponse } from "../services/llmService.js";

function needsEscalation(answerText) {
  if (!answerText) return true;
  const markers = [
    "i'm not sure",
    "i don’t know",
    "unable to assist",
    "please contact support",
    "cannot help",
    "error",
  ];
  return markers.some((m) => answerText.toLowerCase().includes(m));
}

export async function chatHandler(req, res) {
  try {
    const { sessionId = uuidv4(), message } = req.body;

    if (!message || message.trim() === "") {
      return res.status(400).json({ error: "Empty message not allowed" });
    }

    let session = await Session.findOne({ sessionId });
    if (!session) session = new Session({ sessionId, messages: [] });

    const stMemory = await getShortTermMemory(sessionId);
    const faqCandidates = await FAQ.find({ question: new RegExp(message, "i") }).limit(3);

    let faqContext = "";
    if (faqCandidates.length) {
      faqContext = faqCandidates.map(f => `Q: ${f.question}\nA: ${f.answer}`).join("\n\n");
    }

    const sessionHistory = [
      ...(faqContext ? [{ sender: "system", text: `FAQ context:\n${faqContext}` }] : []),
      ...stMemory.map(m => ({ sender: m.role, text: m.text })),
      { sender: "user", text: message },
    ];

    let botText = "";
    try {
      botText = await generateAIResponse(message, sessionHistory);
      if (!botText || botText.trim() === "") {
        botText = "I'm sorry, I couldn't find an answer for that.";
      }
    } catch (llmError) {
      console.error("LLM API error:", llmError.message);
      botText =
        "I'm unable to reach the AI service right now. Please try again later or contact support.";
    }

    session.messages.push({ role: "user", text: message });
    session.messages.push({ role: "bot", text: botText });
    session.updatedAt = new Date();
    session.escalated = needsEscalation(botText);
    await session.save();

    await appendShortTermMemory(sessionId, { role: "user", text: message });
    await appendShortTermMemory(sessionId, { role: "assistant", text: botText });

    res.json({
      sessionId,
      message: botText,
      escalated: session.escalated,
    });
  } catch (err) {
    console.error("Chat Handler Error:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
}
