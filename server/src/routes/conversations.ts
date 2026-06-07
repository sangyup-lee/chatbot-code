import { Router } from "express";
import { Conversation, Message } from "../models.js";

export const conversationsRouter = Router();

// List all conversations (most recent first)
conversationsRouter.get("/", async (_req, res) => {
  const conversations = await Conversation.find().sort({ updatedAt: -1 });
  res.json(conversations);
});

// Create a new conversation
conversationsRouter.post("/", async (req, res) => {
  const { systemPrompt } = req.body as { systemPrompt?: string };
  const conversation = await Conversation.create({
    title: "New conversation",
    systemPrompt: systemPrompt?.trim() || "You are a helpful assistant.",
  });
  res.status(201).json(conversation);
});

// Get a conversation with its messages
conversationsRouter.get("/:id", async (req, res) => {
  const conversation = await Conversation.findById(req.params.id);
  if (!conversation) {
    res.status(404).json({ error: "Conversation not found" });
    return;
  }
  const messages = await Message.find({ conversationId: conversation._id }).sort({ createdAt: 1 });
  res.json({ conversation, messages });
});

// Update system prompt / title
conversationsRouter.patch("/:id", async (req, res) => {
  const { systemPrompt, title } = req.body as { systemPrompt?: string; title?: string };
  const update: Record<string, string> = {};
  if (systemPrompt !== undefined) update.systemPrompt = systemPrompt;
  if (title !== undefined) update.title = title;

  const conversation = await Conversation.findByIdAndUpdate(req.params.id, update, { new: true });
  if (!conversation) {
    res.status(404).json({ error: "Conversation not found" });
    return;
  }
  res.json(conversation);
});

// Delete a conversation and its messages
conversationsRouter.delete("/:id", async (req, res) => {
  const conversation = await Conversation.findByIdAndDelete(req.params.id);
  if (!conversation) {
    res.status(404).json({ error: "Conversation not found" });
    return;
  }
  await Message.deleteMany({ conversationId: conversation._id });
  res.status(204).end();
});
