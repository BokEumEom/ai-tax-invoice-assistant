
import React, { useState, useRef, useEffect } from 'react';
import { Invoice, TaxEvent } from '../types';
import { getChatResponse } from '../services/geminiService';
import Icon from './Icon';
import Button from './Button';

interface ChatPageProps {
  invoices: Invoice[];
  taxEvents: TaxEvent[];
}

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
}

const ChatPage: React.FC<ChatPageProps> = ({ invoices, taxEvents }) => {
  const [messages, setMessages] = useState<Message[]>([
    { id: 'initial', text: '안녕하세요! AI 세금계산서 비서입니다. 세금 관련 데이터에 대해 무엇이든 물어보세요.\n\n예시)\n- "이번 달 총 지출액은 얼마야?"\n- "다음 분기 세금 신고 일정 알려줘."', sender: 'ai' }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      id: new Date().toISOString(),
      text: inputValue,
      sender: 'user',
    };
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const aiResponseText = await getChatResponse(inputValue, invoices, taxEvents);
      const aiMessage: Message = {
        id: new Date().toISOString() + '-ai',
        text: aiResponseText,
        sender: 'ai',
      };
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      const errorMessage: Message = {
        id: new Date().toISOString() + '-error',
        text: '죄송합니다, 답변을 생성하는 중 오류가 발생했습니다.',
        sender: 'ai',
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] bg-white rounded-xl shadow-md">
      <div className="flex-1 p-6 space-y-4 overflow-y-auto">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex items-end gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.sender === 'ai' && (
              <div className="flex-shrink-0 w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center shadow-md">
                <Icon name="report" className="w-6 h-6 text-white"/>
              </div>
            )}
            <div className={`max-w-xl px-4 py-3 rounded-2xl shadow ${msg.sender === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-slate-100 text-slate-800 rounded-bl-none'}`}>
              <p className="text-sm" style={{ whiteSpace: 'pre-wrap' }}>{msg.text}</p>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex items-end gap-3 justify-start">
            <div className="flex-shrink-0 w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center shadow-md">
              <Icon name="report" className="w-6 h-6 text-white"/>
            </div>
            <div className="max-w-lg px-4 py-3 rounded-2xl shadow bg-slate-100 text-slate-800 rounded-bl-none">
              <div className="flex items-center space-x-1.5 p-2">
                <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
		            <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
		            <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-white border-t border-slate-200">
        <form onSubmit={handleSendMessage} className="flex items-center space-x-3">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="AI 비서에게 메시지 보내기..."
            className="flex-1 w-full px-4 py-2.5 bg-slate-100 border border-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={isLoading}
          />
          <Button type="submit" disabled={isLoading || !inputValue.trim()} className="shrink-0 !rounded-lg" size="lg">
            <Icon name="paper-airplane" className="w-5 h-5"/>
          </Button>
        </form>
      </div>
    </div>
  );
};

export default ChatPage;
