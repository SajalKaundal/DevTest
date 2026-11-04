"use client";

import { useEffect, useRef, useState } from "react";
import Message from "./message";
import { ArrowRight, Bot, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { ai } from "@/ai/chat-bot/gemini";
import { RAG } from "@/ai/rag/rag";

export default function ChatBot({ context }: { context: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const lengthRef = useRef(0);
  const messageRef = useRef<HTMLDivElement>(null);

  const [isOpen, setIsOpen] = useState(false);

  const [messages, setMessages] = useState<
    Array<{
      sender: "human" | "assistant";
      text: string;
      loading: boolean;
    }>
  >([]);

  const toggle = () => {
    setIsOpen((prev) => !prev);
  };

  const getOutput = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!inputRef.current) {
      return;
    }
    const text = inputRef.current?.value.trim();

    if (!text) return;

    inputRef.current.value = "";

    setMessages((prev) => [
      ...(prev ?? []),
      {
        sender: "human",
        text,
        loading: false,
      },
      {
        sender: "assistant",
        text: "",
        loading: true,
      },
    ]);

    lengthRef.current += 2;

    const messageIndex = lengthRef.current;

    try {
      const response = await ai(text, context);
      // const response = await RAG(text);             //RAG response
      setMessages((prev) =>
        prev?.map((message, index) =>
          index === messageIndex - 1
            ? {
                sender: "assistant",
                text: response,
                loading: false,
              }
            : message,
        ),
      );
    } catch {
      setMessages((prev) =>
        prev?.map((message, index) =>
          index === messageIndex - 1
            ? {
                sender: "assistant",
                text: "Sorry, something went wrong. Please try again.",
                loading: false,
              }
            : message,
        ),
      );
    }
  };

  useEffect(() => {
    messageRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  return (
    <>
      {/* Chat Window */}
      <div
        className={cn(
          "fixed bottom-28 right-6 z-50 flex h-[60vh] w-[90%] max-w-md flex-col overflow-hidden",
          "rounded-3xl border border-white/20 bg-primary/50 shadow-2xl backdrop-blur-xl",
          "transition-all duration-300",
          isOpen
            ? "scale-100 opacity-100"
            : "pointer-events-none scale-95 opacity-0",
        )}
      >
        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 pb-24 pt-2 scrollbar-thin">
          {messages.length === 0 && (
            <div className="flex h-full flex-col items-center justify-center px-8 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full text-primary">
                <Bot size={30} />
              </div>

              <h3 className="text-base font-semibold text-gray-900">
                How can I help?
              </h3>

              <p className="mt-1 text-sm leading-5 text-gray-500">
                Ask a question and I'll help you understand it.
              </p>
            </div>
          )}

          {messages.map((message, index) => (
            <Message
              key={index}
              ref={index === messages.length - 1 ? messageRef : null}
              message={message.text}
              sender={message.sender}
              loading={message.loading}
            />
          ))}
        </div>

        {/* Input */}
        <div className="absolute bottom-0 left-0 w-full p-3">
          <form onSubmit={getOutput} className="relative">
            <input
              type="text"
              ref={inputRef}
              placeholder="Type your message..."
              className={cn(
                "w-full rounded-2xl border border-gray-300",
                "bg-gray-50 px-4 py-3 pr-12",
                "text-sm font-medium text-gray-900",
                "caret-gray-900 placeholder:text-gray-400",
                "outline-none transition",
                "focus:border-primary focus:ring-2 focus:ring-primary/20",
              )}
            />

            <button
              type="submit"
              className={cn(
                "absolute right-1.5 top-1/2 flex h-9 w-9",
                "-translate-y-1/2 items-center justify-center",
                "rounded-full bg-primary text-white",
                "transition-all hover:opacity-90 active:scale-95",
              )}
            >
              <ArrowRight size={18} strokeWidth={2.5} />
            </button>
          </form>
        </div>
      </div>

      {/* Chat Button */}
      <button
        type="button"
        onClick={toggle}
        className={cn(
          "fixed bottom-6 right-6 z-50",
          "flex h-14 w-14 items-center justify-center",
          "rounded-full bg-primary text-white shadow-xl",
          "transition-all duration-300",
          "hover:scale-105 hover:shadow-2xl",
          isOpen && "rotate-0",
        )}
      >
        {isOpen ? <X size={24} /> : <Bot size={26} />}
      </button>
    </>
  );
}
