import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import type { FormEvent } from 'react';
import type { Message, User } from '../../types';
import { useOnlineStatus } from '../../hooks';
import { OnlineIndicator } from '../common/OnlineIndicator';

interface ChatViewProps {
  chatId: string;
  messages: Message[];
  currentUserId: string;
  otherUser: User | null;
  isTyping: boolean;
  onSendMessage: (content: string) => void;
  onStartTyping: () => void;
  onStopTyping: () => void;
  onLoadMore?: () => void;
  hasMore?: boolean;
  isLoadingMore?: boolean;
}

export function ChatView({
  chatId,
  messages,
  currentUserId,
  otherUser,
  isTyping,
  onSendMessage,
  onStartTyping,
  onStopTyping,
  onLoadMore,
  hasMore = false,
  isLoadingMore = false,
}: ChatViewProps) {
  const [messageContent, setMessageContent] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<number | undefined>(undefined);
  const lastMessageIdRef = useRef<string | null>(null);
  const isInitialLoadRef = useRef<boolean>(true);
  const currentChatIdRef = useRef<string>(chatId);
  const isOnline = useOnlineStatus(otherUser?.id);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Reset initial load flag when chat changes
  useEffect(() => {
    if (currentChatIdRef.current !== chatId) {
      isInitialLoadRef.current = true;
      lastMessageIdRef.current = null;
      currentChatIdRef.current = chatId;
    }
  }, [chatId]);

  useEffect(() => {
    const currentLastMessageId = messages.length > 0 ? messages[messages.length - 1].id : null;
    const previousLastMessageId = lastMessageIdRef.current;

    // Always scroll on initial load (when messages first appear)
    if (isInitialLoadRef.current && messages.length > 0) {
      scrollToBottom();
      isInitialLoadRef.current = false;
    }
    // Then only scroll if last message changed (new message added at the end)
    else if (currentLastMessageId && currentLastMessageId !== previousLastMessageId) {
      scrollToBottom();
    }

    lastMessageIdRef.current = currentLastMessageId;
  }, [messages, chatId]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!messageContent.trim()) return;

    onSendMessage(messageContent);
    setMessageContent('');
    onStopTyping();
  };

  const handleInputChange = (value: string) => {
    setMessageContent(value);

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Start typing
    if (value.length > 0) {
      onStartTyping();
      // Stop typing after 3 seconds of inactivity
      typingTimeoutRef.current = setTimeout(() => {
        onStopTyping();
      }, 3000);
    } else {
      onStopTyping();
    }
  };

  const formatMessageTime = (date: string) => {
    const messageDate = new Date(date);
    return messageDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatMessageDate = (date: string) => {
    const messageDate = new Date(date);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (messageDate.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (messageDate.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return messageDate.toLocaleDateString();
    }
  };

  const groupMessagesByDate = () => {
    const groups: { [key: string]: Message[] } = {};
    messages.forEach((msg) => {
      const date = formatMessageDate(msg.createdAt);
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(msg);
    });
    return groups;
  };

  const messageGroups = groupMessagesByDate();

  if (!otherUser) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50">
        <div className="text-center text-gray-500">
          <p>Select a chat to start messaging</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-white">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 bg-white">
        <div className="flex items-center space-x-3">
          <div className="relative">
            {otherUser.profile?.profilePicture ? (
              <img
                src={otherUser.profile.profilePicture}
                alt={otherUser.profile.username || 'User'}
                className="w-10 h-10 rounded-full object-cover"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center">
                <span className="text-white font-semibold">
                  {otherUser.profile?.username?.[0]?.toUpperCase() || otherUser.email[0].toUpperCase()}
                </span>
              </div>
            )}
            {/* Online indicator badge */}
            <div className="absolute -bottom-0.5 -right-0.5">
              <OnlineIndicator isOnline={isOnline} size="md" />
            </div>
          </div>
          <div>
            <Link 
              to={`/profile/${otherUser.id}`}
              className="font-semibold text-blue-600 hover:text-blue-800 hover:underline"
            >
              {otherUser.profile?.firstName && otherUser.profile?.lastName
                ? `${otherUser.profile.firstName} ${otherUser.profile.lastName}`
                : otherUser.profile?.username || 'Anonymous'}
            </Link>
            {isTyping ? (
              <p className="text-sm text-gray-500">typing...</p>
            ) : (
              <div className="flex items-center gap-1.5">
                <OnlineIndicator isOnline={isOnline} size="sm" showText />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {/* Load more button at top */}
        {hasMore && (
          <div className="w-full text-center py-3">
            <button
              onClick={onLoadMore}
              disabled={isLoadingMore}
              className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium shadow-sm"
            >
              {isLoadingMore ? 'Loading...' : 'Load older messages'}
            </button>
          </div>
        )}

        {Object.entries(messageGroups).map(([date, msgs]) => (
          <div key={date}>
            {/* Date Divider */}
            <div className="flex items-center justify-center my-4">
              <div className="bg-gray-200 text-gray-600 text-xs px-3 py-1 rounded-full">
                {date}
              </div>
            </div>

            {/* Messages for this date */}
            {msgs.map((message) => {
              const isOwn = message.senderId === currentUserId;
              return (
                <div
                  key={message.id}
                  className={`flex mb-3 ${isOwn ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-xs lg:max-w-md ${isOwn ? 'order-2' : 'order-1'}`}>
                    <div
                      className={`px-4 py-2 rounded-lg ${
                        isOwn
                          ? 'bg-blue-600 text-white rounded-br-none'
                          : 'bg-white border border-gray-200 text-gray-900 rounded-bl-none'
                      }`}
                    >
                      <p className="break-words">{message.content}</p>
                    </div>
                    <div className={`flex items-center mt-1 space-x-1 ${isOwn ? 'justify-end' : 'justify-start'}`}>
                      <span className="text-xs text-gray-500">
                        {formatMessageTime(message.createdAt)}
                      </span>
                      {isOwn && message.readAt && (
                        <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" />
                        </svg>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-4 border-t border-gray-200 bg-white">
        <div className="flex space-x-2">
          <input
            type="text"
            value={messageContent}
            onChange={(e) => handleInputChange(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={!messageContent.trim()}
            className="px-6 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            Send
          </button>
        </div>
      </form>
    </div>
  );
}
