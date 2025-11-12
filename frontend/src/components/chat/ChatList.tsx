import type { Chat } from '../../types';
import { useOnlineStatus } from '../../hooks';
import { OnlineIndicator } from '../common/OnlineIndicator';

interface ChatListProps {
  chats: Chat[];
  selectedChatId: string | null;
  onSelectChat: (chatId: string) => void;
  currentUserId: string;
}

function ChatListItem({ 
  chat, 
  selectedChatId, 
  onSelectChat, 
  currentUserId 
}: { 
  chat: Chat; 
  selectedChatId: string | null; 
  onSelectChat: (chatId: string) => void;
  currentUserId: string;
}) {
  const otherUser = chat.participants?.find(p => p.id !== currentUserId);
  const isOnline = useOnlineStatus(otherUser?.id);

  if (!otherUser) return null;

  const isSelected = chat.id === selectedChatId;
  const hasUnread = chat.lastMessage && 
                  chat.lastMessage.senderId !== currentUserId && 
                  !chat.lastMessage.readAt;

  const formatTime = (date: string) => {
    const messageDate = new Date(date);
    const now = new Date();
    const diffMs = now.getTime() - messageDate.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return messageDate.toLocaleDateString();
  };

  return (
    <button
      onClick={() => onSelectChat(chat.id)}
      className={`w-full p-4 hover:bg-gray-50 transition-colors text-left ${
        isSelected ? 'bg-blue-50' : ''
      }`}
    >
      <div className="flex items-start space-x-3">
        {/* Avatar with online indicator */}
        <div className="flex-shrink-0 relative">
          {otherUser.profile?.profilePicture ? (
            <img
              src={otherUser.profile.profilePicture}
              alt={otherUser.profile.username || 'User'}
              className="w-12 h-12 rounded-full object-cover"
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center">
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

        {/* Chat Info */}
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-baseline">
            <h3 className={`text-sm font-semibold ${hasUnread ? 'text-gray-900' : 'text-gray-700'} truncate`}>
              {otherUser.profile?.firstName && otherUser.profile?.lastName
                ? `${otherUser.profile.firstName} ${otherUser.profile.lastName}`
                : otherUser.profile?.username || 'Anonymous'}
            </h3>
            {chat.lastMessage && (
              <span className="text-xs text-gray-500 ml-2 flex-shrink-0">
                {formatTime(chat.lastMessage.createdAt)}
              </span>
            )}
          </div>
          {chat.lastMessage && (
            <p className={`text-sm mt-1 truncate ${hasUnread ? 'font-medium text-gray-900' : 'text-gray-600'}`}>
              {chat.lastMessage.senderId === currentUserId && 'You: '}
              {chat.lastMessage.content}
            </p>
          )}
        </div>

        {/* Unread Indicator */}
        {hasUnread && (
          <div className="flex-shrink-0">
            <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
          </div>
        )}
      </div>
    </button>
  );
}

export function ChatList({ chats, selectedChatId, onSelectChat, currentUserId }: ChatListProps) {
  return (
    <div className="bg-white border-r border-gray-200 overflow-y-auto">
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-xl font-semibold text-gray-900">Messages</h2>
      </div>
      <div className="divide-y divide-gray-200">
        {chats.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <p>No messages yet</p>
            <p className="text-sm mt-2">Start a conversation with your connections</p>
          </div>
        ) : (
          chats.map((chat) => (
            <ChatListItem
              key={chat.id}
              chat={chat}
              selectedChatId={selectedChatId}
              onSelectChat={onSelectChat}
              currentUserId={currentUserId}
            />
          ))
        )}
      </div>
    </div>
  );
}
