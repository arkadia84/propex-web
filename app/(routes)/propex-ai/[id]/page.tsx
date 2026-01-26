"use client";
import {
  ChatboxIcon,
  PenIcon,
  PenSquareIcon,
  ThreeStarsIcon,
  UserIcon,
} from "@/app/_components/Icons";
import InputTextNoAnimation from "@/app/_components/propexAI/InputText";
import { useChat } from "@/app/_hooks/useChat";
import { Message } from "@/app/_types/chat";
import Image from "next/image";
import { useRouter } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";

const PropexAIChatDetail = () => {
  const router = useRouter();
  const { messages, renewThread, threadId, isLoading, sendMessage, isCreatingThread } = useChat();
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const inputRef = useRef<HTMLDivElement | null>(null);
  const latestError = [...messages].reverse().find((msg) => msg.role === "error");

  const scrollToBottom = () => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: "auto",
      });
    }
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (chatContainerRef.current) {
        chatContainerRef.current.scrollTo({
          top: chatContainerRef.current.scrollHeight,
          behavior: "smooth",
        });
      }
    }, 50);

    return () => clearTimeout(timeout);
  }, [messages]);

  useEffect(() => {
    if (threadId !== null) router.push(`/propex-ai/${threadId}`);
  }, [threadId]);

  // Handle clicking outside of the edit input to cancel editing
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (inputRef.current && !inputRef.current.contains(event.target as Node)) {
        cancelEdit();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Start editing a message
  const startEditing = (message: Message) => {
    setEditingMessageId(message.chatId || message.messageId || "");
    setEditText(message.content);
  };

  // Save the edited message
  const saveEdit = () => {
    if (editText.trim()) {
      sendMessage(editText);
    }
    setEditingMessageId(null);
  };

  // Cancel editing and revert to original text
  const cancelEdit = () => {
    setEditingMessageId(null);
    setEditText("");
  };

  // Handle keypress in edit input (save on Enter)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      saveEdit();
    }
  };

  // Handle regenerate
  const handleSpeak = () => {
    window.open("https://wa.me/6588431019", "_blank");
  };

  // Convert **text** to <strong>text</strong>
  const renderBoldText = (text: string) => {
    // Split by **text** pattern (non-greedy match), keeping the delimiters
    const parts = text.split(/(\*\*[^*]+?\*\*)/g);
    return parts.map((part, index) => {
      // Check if this part is a bold marker (starts and ends with **)
      if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
        const boldText = part.slice(2, -2);
        return <strong key={index}>{boldText}</strong>;
      }
      // Return regular text (preserves newlines due to whitespace-pre-line class)
      return <React.Fragment key={index}>{part}</React.Fragment>;
    });
  };

  return (
    <div className="mx-auto mt-16 flex h-[calc(100vh-140px)] max-w-[1088px] flex-col">
      {/* Header */}
      <div className="border-border flex items-center justify-between border-b p-4">
        <div className="flex items-center gap-2">
          <h1 className="font-openSans text-foreground flex items-center gap-2 text-4xl font-semibold md:text-3xl">
            <div className="h-[36px] w-[36px]">
              <ThreeStarsIcon />
            </div>
            Propex AI
          </h1>
        </div>
        <button
          disabled={isLoading || isCreatingThread}
          onClick={async () => {
            await renewThread();
            scrollToBottom();
          }}
          className={`font-openSans flex cursor-pointer items-center gap-2.5 px-3 py-1.5 font-semibold ${isLoading || isCreatingThread ? "cursor-not-allowed opacity-50" : ""}`}
        >
          {isLoading || isCreatingThread ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-gray-400 border-t-transparent" />
          ) : (
            <PenSquareIcon />
          )}
          New chat
        </button>
      </div>

      {/* Chat Container */}
      <div ref={chatContainerRef} className="flex-1 space-y-6 overflow-auto p-4 pb-12">
        {messages.map((message, index) => (
          <React.Fragment key={`${message.role}-${index}`}>
            {message.role !== "error" && (
              <div
                key={`${message.role}-${index}`}
                className={`flex gap-5 ${message.role === "user" ? "ml-[60px] items-center" : "mr-[60px] items-start"}`}
              >
                {message.role === "assistant" && (
                  <Image
                    src="/images/IconAvatarAI.png"
                    alt="Avatar AI"
                    width={40}
                    height={40}
                    className="pointer-events-none"
                  />
                )}
                <div
                  className={`${message.role === "user" ? "group relative rounded-xl border border-[#E2E8F0]" : ""} w-full`}
                >
                  {message.role === "user" && editingMessageId === message.messageId ? (
                    // Edit mode - show input field with buttons
                    <div ref={inputRef} className="w-full px-4 py-3">
                      <input
                        type="text"
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        onKeyDown={handleKeyDown}
                        autoFocus
                        className="text-foreground w-full bg-transparent pb-1 outline-none"
                      />

                      <div className="mt-3 flex w-full justify-end gap-2">
                        <button
                          onClick={cancelEdit}
                          className="border-border font-openSans cursor-pointer rounded-lg border px-6 py-2 text-sm text-black transition-colors hover:bg-gray-50"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={saveEdit}
                          className="bg-primary font-openSans cursor-pointer rounded-lg px-6 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#001a1e]"
                        >
                          Send
                        </button>
                      </div>
                    </div>
                  ) : (
                    // Display mode - show text with edit icon on hover for user messages
                    <div className="relative">
                      <p
                        className={`rounded-[14px] px-5 whitespace-pre-line ${message.role === "assistant" ? "box-shadow-detail-propex-ai py-6 text-sm leading-6" : "py-4"}`}
                      >
                        {renderBoldText(message.content)}

                        {message.role === "assistant" && (
                          <button
                            onClick={handleSpeak}
                            className="mt-4 flex cursor-pointer items-center gap-2 rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50"
                          >
                            <ChatboxIcon className="size-4" />
                            Speak to the team
                          </button>
                        )}
                      </p>

                      {/* Edit icon for user messages - visible on hover */}
                      {message.role === "user" && (
                        <button
                          onClick={() => startEditing(message)}
                          className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer p-1 opacity-0 transition-opacity group-hover:opacity-100"
                          aria-label="Edit message"
                        >
                          <PenIcon className="text-gray-500" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
                {message.role === "user" && (
                  <div className="flex items-center justify-center rounded-full border border-[#E2E8F0] p-3 text-white">
                    <div className="h-4 w-4">
                      <UserIcon />
                    </div>
                  </div>
                )}
              </div>
            )}
          </React.Fragment>
        ))}
      </div>

      {latestError && (
        <div className="mt-2 mb-4 flex w-full justify-center">
          <div className="flex max-w-[90%] items-center gap-2 rounded-md bg-red-100 px-4 py-2 text-sm text-red-700 shadow-md">
            <svg
              className="h-4 w-4 text-red-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span>{latestError.error}</span>
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="flex items-center gap-2 px-[74px]">
        <InputTextNoAnimation />
      </div>

      {/* Disclaimer */}
      <div className="mt-3 mb-14 text-center text-xs text-gray-400">
        Propex AI can make mistakes. Please double-check important information.
      </div>
    </div>
  );
};

export default PropexAIChatDetail;
