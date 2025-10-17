import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config({ path: "./.env" });

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function generateAIResponse(userMessage, sessionHistory = []) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      console.error(" Missing OpenAI API key");
      return "AI service unavailable (missing API key).";
    }

    console.log("Sending message to OpenAI API...");

    const messages = [
      { role: "system", content: "You are a friendly AI customer support assistant." },
      ...sessionHistory.map((msg) => ({
        role: msg.sender === "user" ? "user" : "assistant",
        content: msg.text,
      })),
      { role: "user", content: userMessage },
    ];

    const response = await openai.chat.completions.create({
      model: process.env.LLM_MODEL || "gpt-4o-mini",
      messages,
      temperature: 0.7,
    });

    const aiMessage = response.choices[0]?.message?.content?.trim();
    console.log("AI Response:", aiMessage);
    return aiMessage || "I'm sorry, I couldn't find an answer.";
  } catch (error) {
    console.error("OpenAI Error:", error.message || error);
    return "I'm unable to reach the AI service right now. Please try again later or contact support.";
  }
}
