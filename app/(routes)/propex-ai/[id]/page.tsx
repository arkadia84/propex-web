"use client"
import React, { useState, useRef, useEffect } from 'react';
import { IoMdSend } from 'react-icons/io';
import { FiRefreshCw } from 'react-icons/fi';
import Image from 'next/image';
import IconThreeStars from '@/app/_assets/svg/IconThreeStars';
import { SparklesText } from '@/app/_components/ui/SparklesText';
import { LuPen, LuSquarePen } from 'react-icons/lu';
import { FaRegCircleUser } from 'react-icons/fa6';
import IconUser from '@/app/_assets/svg/IconUser';
import InputTextNoAnimation from '@/app/_components/propexAI/InputText';

interface MessageType {
  id: number;
  type: 'user' | 'ai';
  content: string;
}

const PropexAIChatDetail = () => {
  const [messages, setMessages] = useState<MessageType[]>([
    {
      id: 1,
      type: 'user',
      content: 'Find me 3-bed homes in Canggu under $500k near the beach'
    },
    {
      id: 2,
      type: 'ai',
      content: `Artificial Intelligence (AI) offers numerous advantages and has the potential to revolutionize various aspects of our lives. Here are some key advantages of AI:

1. Automation: AI can automate repetitive and mundane tasks, saving time and effort for humans. It can handle large volumes of data, perform complex calculations, and execute tasks with precision and consistency. This automation leads to increased productivity and efficiency in various industries.

2. Decision making: AI systems can analyze vast amounts of data, identify patterns, and make informed decisions based on that analysis. This ability is particularly useful in complex scenarios where humans may struggle to process large datasets or where quick and accurate decisions are crucial.

3. Improved accuracy: AI algorithms can achieve high levels of accuracy and precision in tasks such as image recognition, natural language processing, and data analysis. They can eliminate human errors caused by fatigue, distractions, or bias, leading to more reliable and consistent results.

4. Continuous operation: AI systems can work tirelessly without the need for breaks, resulting in uninterrupted 24/7 operations. This capability is especially beneficial in applications like customer support chatbots, manufacturing processes, and surveillance systems.`
    }
  ]);

  const [editingMessageId, setEditingMessageId] = useState<number | null>(null);
  const [editText, setEditText] = useState('');
  const [originalText, setOriginalText] = useState(''); // Store original text for cancel functionality
  const inputRef = useRef<HTMLDivElement | null>(null);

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
  const startEditing = (message: MessageType) => {
    setEditingMessageId(message.id);
    setEditText(message.content);
    setOriginalText(message.content); // Store original text for cancel function
  };

  // Save the edited message
  const saveEdit = () => {
    if (editText.trim()) {
      const updatedMessages = messages.map(message => 
        message.id === editingMessageId 
          ? { ...message, content: editText }
          : message
      );
      setMessages(updatedMessages);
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

  return (
    <div className="max-w-[1088px] mx-auto min-h-screen flex flex-col mt-16">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[#D9DFDF]">
        <div className="flex items-center gap-2">
          <h1 className="flex text-4xl items-center gap-2 md:text-3xl font-semibold font-openSans text-[#222]">
            <div className="w-[36px] h-[36px]"><IconThreeStars /></div>Propex AI
          </h1>
        </div>
        <button className="flex items-center gap-2.25 font-semibold font-openSans px-3 py-1.5 cursor-pointer">
          <LuSquarePen />
          New chat
        </button>
      </div>

      {/* Chat Container */}
      <div className="flex-1 overflow-auto p-4 space-y-6 pb-12">
        {messages.map((message) => (
          <div key={message.id} className={`flex gap-5 ${message.type === 'user' ? 'items-center ml-[60px]' : 'items-start mr-[60px]'}`}>
            {message.type === 'ai' && (
              <Image
                src="/images/IconAvatarAI.png"
                alt='Avatar AI'
                width={40}
                height={40}
                className='pointer-events-none'
              />
            )}
            <div className={`${message.type === 'user' ? 'border border-[#E2E8F0] rounded-xl relative group' : ''} w-full`}>
              {message.type === 'user' && editingMessageId === message.id ? (
                // Edit mode - show input field with buttons
                <div ref={inputRef} className="w-full px-4 py-3">
                  <input
                    type="text"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    onKeyDown={handleKeyDown}
                    autoFocus
                    className="w-full bg-transparent outline-none pb-1 text-[#222222]"
                  />

                  <div className='w-full flex justify-end gap-2 mt-3'>
                    <button 
                      onClick={cancelEdit}
                      className='py-2 px-6 text-sm text-black rounded-lg border border-[#D9DFDF] cursor-pointer font-openSans hover:bg-gray-50 transition-colors'
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={saveEdit}
                      className='py-2 px-6 text-sm text-white rounded-lg bg-[#00272C] cursor-pointer font-semibold font-openSans hover:bg-[#001a1e] transition-colors'
                    >
                      Send
                    </button>
                  </div>
                </div>
              ) : (
                // Display mode - show text with edit icon on hover for user messages
                <div className="relative">
                  <p className={`whitespace-pre-line rounded-[14px] px-5 ${message.type === 'ai' ? 'text-sm leading-6 box-shadow-detail-propex-ai py-6' : 'py-4'}`}>
                    {message.content}

                    {message.type === 'ai' && (
                      <button className="mt-4 flex items-center gap-2 text-sm border border-gray-300 rounded-md px-3 py-1.5 text-gray-600 hover:bg-gray-50 cursor-pointer">
                        <FiRefreshCw size={16} />
                        Regenerate Response
                      </button>
                    )}
                  </p>
                  
                  {/* Edit icon for user messages - visible on hover */}
                  {message.type === 'user' && (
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
            {message.type === 'user' && (
              <div className="p-3 rounded-full flex items-center justify-center text-white border border-[#E2E8F0]">
                <div className='w-4 h-4'>
                  <IconUser />
                </div> 
              </div>
            )}
          </div>
        ))}
      </div>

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
