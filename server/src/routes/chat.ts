import { Router } from "express";
import OpenAI from "openai";
import { Conversation, Message } from "../models.js";

export const chatRouter = Router();

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Stream a chat completion via Server-Sent Events and persist both messages
chatRouter.post("/:conversationId", async (req, res) => {
  const { conversationId } = req.params;
  const { content } = req.body as { content?: string };

  if (!content?.trim()) {
    res.status(400).json({ error: "Message content is required" });
    return;
  }

  const conversation = await Conversation.findById(conversationId);
  if (!conversation) {
    res.status(404).json({ error: "Conversation not found" });
    return;
  }

  await Message.create({ conversationId: conversation._id, role: "user", content });

  const history = await Message.find({ conversationId: conversation._id }).sort({ createdAt: 1 });

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  let assistantContent = "";

  try {
    const stream = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      stream: true,
      messages: [
        { role: "system", content: conversation.systemPrompt },
        ...history.map((m) => ({ role: m.role, content: m.content })),
      ],
    });

    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content ?? "";
      if (delta) {
        assistantContent += delta;
        res.write(`data: ${JSON.stringify({ delta })}\n\n`);
      }
    }

    await Message.create({ conversationId: conversation._id, role: "assistant", content: assistantContent });

    if (conversation.title === "New conversation") {
      conversation.title = content.slice(0, 50);
      await conversation.save();
    } else {
      conversation.updatedAt = new Date();
      await conversation.save();
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
  } finally {
    res.end();
  }
});
