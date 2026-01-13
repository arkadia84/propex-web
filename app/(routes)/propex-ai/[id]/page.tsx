"use client"
import React, { useState, useRef, useEffect } from 'react';
import { IoChatboxEllipsesOutline } from "react-icons/io5";
import Image from 'next/image';
import IconThreeStars from '@/app/_assets/svg/IconThreeStars';
import { LuPen, LuSquarePen } from 'react-icons/lu';
import IconUser from '@/app/_assets/svg/IconUser';
import InputTextNoAnimation from '@/app/_components/propexAI/InputText';
import { useChat } from '@/app/_hooks/useChat';
import { useRouter } from 'next/navigation';
import { Message } from '@/app/_types/chat';

const PropexAIChatDetail = () => {
  const router = useRouter();
  const { messages, renewThread, threadId, isLoading, sendMessage, isCreatingThread } = useChat();
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const inputRef = useRef<HTMLDivElement | null>(null);
  const latestError = [...messages].reverse().find((msg) => msg.role === 'error');

  const scrollToBottom = () => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: 'auto',
      });
    }
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (chatContainerRef.current) {
        chatContainerRef.current.scrollTo({
          top: chatContainerRef.current.scrollHeight,
          behavior: 'smooth',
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

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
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
    setEditText('');
  };

  // Handle keypress in edit input (save on Enter)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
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
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        const boldText = part.slice(2, -2);
        return <strong key={index}>{boldText}</strong>;
      }
      // Return regular text (preserves newlines due to whitespace-pre-line class)
      return <React.Fragment key={index}>{part}</React.Fragment>;
    });
  };


  return (
    <div className="max-w-[1088px] mx-auto h-[calc(100vh-140px)] flex flex-col mt-16">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <h1 className="flex text-4xl items-center gap-2 md:text-3xl font-semibold font-openSans text-foreground">
            <div className="w-[36px] h-[36px]"><IconThreeStars /></div>Propex AI
          </h1>
        </div>
        <button
          disabled={isLoading || isCreatingThread}
          onClick={async () => {
            await renewThread();
            scrollToBottom();
          }}
          className={`flex items-center gap-2.5 font-semibold font-openSans px-3 py-1.5 cursor-pointer 
            ${isLoading || isCreatingThread ? 'opacity-50 cursor-not-allowed' : ''}`}>
          {isLoading || isCreatingThread ? (
            <span className="animate-spin h-4 w-4 border-2 border-gray-400 border-t-transparent rounded-full" />
          ) : (
            <LuSquarePen />
          )}
          New chat
        </button>
      </div>

      {/* Chat Container */}
      <div ref={chatContainerRef} className="flex-1 overflow-auto p-4 space-y-6 pb-12">
        {messages.map((message, index) => (
          <React.Fragment key={`${message.role}-${index}`}>
            {message.role !== 'error' && (
              <div key={`${message.role}-${index}`} className={`flex gap-5 ${message.role === 'user' ? 'items-center ml-[60px]' : 'items-start mr-[60px]'}`}>
                {message.role === 'assistant' && (
                  <Image
                    src="/images/IconAvatarAI.png"
                    alt='Avatar AI'
                    width={40}
                    height={40}
                    className='pointer-events-none'
                  />
                )}
                <div className={`${message.role === 'user' ? 'border border-[#E2E8F0] rounded-xl relative group' : ''} w-full`}>
                  {message.role === 'user' && editingMessageId === message.messageId ? (
                    // Edit mode - show input field with buttons
                    <div ref={inputRef} className="w-full px-4 py-3">
                      <input
                        type="text"
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        onKeyDown={handleKeyDown}
                        autoFocus
                        className="w-full bg-transparent outline-none pb-1 text-foreground"
                      />

                      <div className='w-full flex justify-end gap-2 mt-3'>
                        <button
                          onClick={cancelEdit}
                          className='py-2 px-6 text-sm text-black rounded-lg border border-border cursor-pointer font-openSans hover:bg-gray-50 transition-colors'
                        >
                          Cancel
                        </button>
                        <button
                          onClick={saveEdit}
                          className='py-2 px-6 text-sm text-white rounded-lg bg-primary cursor-pointer font-semibold font-openSans hover:bg-primary-hover transition-colors'
                        >
                          Send
                        </button>
                      </div>
                    </div>
                  ) : (
                    // Display mode - show text with edit icon on hover for user messages
                    <div className="relative">
                      <p className={`whitespace-pre-line rounded-[14px] px-5 ${message.role === 'assistant' ? 'text-sm leading-6 box-shadow-detail-propex-ai py-6' : 'py-4'}`}>
                        {renderBoldText(message.content)}

                        {message.role === 'assistant' && (
                          <button
                            onClick={handleSpeak}
                            className="mt-4 flex items-center gap-2 text-sm border border-gray-300 rounded-md px-3 py-1.5 text-gray-600 hover:bg-gray-50 cursor-pointer">
                            <IoChatboxEllipsesOutline size={16} />
                            Speak to the team
                          </button>
                        )}
                      </p>

                      {/* Edit icon for user messages - visible on hover */}
                      {message.role === 'user' && (
                        <button
                          onClick={() => startEditing(message)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity p-1 cursor-pointer"
                          aria-label="Edit message"
                        >
                          <LuPen className="text-gray-500" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
                {message.role === 'user' && (
                  <div className="p-3 rounded-full flex items-center justify-center text-white border border-[#E2E8F0]">
                    <div className='w-4 h-4'>
                      <IconUser />
                    </div>
                  </div>
                )}
              </div>
            )}
          </React.Fragment>

        ))}
      </div>

      {latestError && (
        <div className="w-full flex justify-center mt-2 mb-4">
          <div className="bg-red-100 text-red-700 text-sm px-4 py-2 rounded-md shadow-md flex items-center gap-2 max-w-[90%]">
            <svg
              className="w-4 h-4 text-red-500"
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
      <div className="text-xs text-gray-400 text-center mt-3 mb-14">
        Propex AI can make mistakes. Please double-check important information.
      </div>
    </div>
  );
};

export default PropexAIChatDetail;
