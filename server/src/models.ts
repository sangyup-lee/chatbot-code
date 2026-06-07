import { Schema, model, Types } from "mongoose";

export interface ConversationDoc {
  _id: Types.ObjectId;
  title: string;
  systemPrompt: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface MessageDoc {
  _id: Types.ObjectId;
  conversationId: Types.ObjectId;
  role: "user" | "assistant" | "system";
  content: string;
  createdAt: Date;
}

const conversationSchema = new Schema<ConversationDoc>(
  {
    title: { type: String, default: "New conversation" },
    systemPrompt: { type: String, default: "You are a helpful assistant." },
  },
  { timestamps: true }
);

const messageSchema = new Schema<MessageDoc>(
  {
    conversationId: { type: Schema.Types.ObjectId, ref: "Conversation", required: true, index: true },
    role: { type: String, enum: ["user", "assistant", "system"], required: true },
    content: { type: String, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const Conversation = model<ConversationDoc>("Conversation", conversationSchema);
export const Message = model<MessageDoc>("Message", messageSchema);
