import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../AppContext';
import { Send, User, MessageCircle } from 'lucide-react';
import toast from 'react-hot-toast';

interface Message {
  id: number;
  sender_id: number;
  content: string;
  is_admin_reply: number;
  created_at: string;
}

export default function Chat() {
  const { user } = useApp();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user) {
      fetchMessages();
      const interval = setInterval(fetchMessages, 5000);
      return () => clearInterval(interval);
    }
  }, [user]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchMessages = async () => {
    try {
      const res = await fetch('/api/messages', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      setMessages(data);
    } catch (err) {
      console.error('Failed to fetch messages');
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ content: newMessage })
      });
      if (res.ok) {
        setNewMessage('');
        fetchMessages();
      }
    } catch (err) {
      toast.error('Failed to send message');
    }
  };

  if (!user) return <div className="text-center py-20">Please login to chat with support.</div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 h-[calc(100vh-160px)] flex flex-col">
      <div className="flex items-center space-x-3 mb-8">
        <div className="bg-emerald-100 p-3 rounded-2xl">
          <MessageCircle className="h-6 w-6 text-emerald-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Customer Support</h1>
          <p className="text-xs text-emerald-600 font-bold uppercase tracking-widest">Online</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 mb-6 pr-2 custom-scrollbar">
        {messages.length === 0 && (
          <div className="text-center py-10">
            <p className="text-gray-400 text-sm">No messages yet. Start a conversation!</p>
          </div>
        )}
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex ${msg.is_admin_reply ? 'justify-start' : 'justify-end'}`}
          >
            <div className={`max-w-[80%] p-4 rounded-2xl shadow-sm ${
              msg.is_admin_reply 
                ? 'bg-white border border-gray-100 text-gray-800 rounded-tl-none' 
                : 'bg-emerald-600 text-white rounded-tr-none'
            }`}>
              <p className="text-sm leading-relaxed">{msg.content}</p>
              <span className={`text-[10px] mt-2 block ${msg.is_admin_reply ? 'text-gray-400' : 'text-emerald-200'}`}>
                {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        ))}
        <div ref={scrollRef} />
      </div>

      <form onSubmit={handleSendMessage} className="relative">
        <input
          type="text"
          placeholder="Type your message..."
          className="w-full bg-gray-50 border-none rounded-2xl py-4 px-6 pr-16 focus:ring-2 focus:ring-emerald-500 shadow-sm"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
        />
        <button 
          type="submit"
          className="absolute right-3 top-2 bg-emerald-600 text-white p-2 rounded-xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100"
        >
          <Send className="h-5 w-5" />
        </button>
      </form>
    </div>
  );
}
