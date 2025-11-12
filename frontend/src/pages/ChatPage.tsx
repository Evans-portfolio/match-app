import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { chatService } from '../services/chat.service';
import { useAuth, useSocket } from '../hooks';
import { ChatList } from '../components/chat/ChatList';
import { ChatView } from '../components/chat/ChatView';
import type { Message, User, Chat } from '../types';

export function ChatPage() {
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const { userId: currentUserId } = useAuth();
  const socket = useSocket();

  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set());
  const [chatsWithDetails, setChatsWithDetails] = useState<Chat[]>([]);

  const userIdParam = searchParams.get('userId');

  // Get all chats (returns IDs only)
  const { data: chatsData, isLoading: chatsLoading, error: chatsError } = useQuery({
    queryKey: ['chats'],
    queryFn: () => chatService.getChats(),
    retry: false, // Don't retry on error
  });

  // Load chat details for each chat ID
  useEffect(() => {
    if (!chatsData?.chats) return;

    const loadChatDetails = async () => {
      try {
        const detailsPromises = chatsData.chats.map(chatId => 
          chatService.getChatDetails(chatId)
        );
        
        const details = await Promise.all(detailsPromises);
        setChatsWithDetails(details.filter(Boolean));
      } catch (error) {
        console.error('Error loading chat details:', error);
      }
    };

    loadChatDetails();
  }, [chatsData]);

  // Get selected chat details
  const { data: selectedChat } = useQuery({
    queryKey: ['chat', selectedChatId],
    queryFn: () => chatService.getChatDetails(selectedChatId!),
    enabled: !!selectedChatId,
  });

  // Get messages for selected chat
  const { data: messagesData } = useQuery({
    queryKey: ['messages', selectedChatId],
    queryFn: () => chatService.getMessages(selectedChatId!, 1, 50),
    enabled: !!selectedChatId,
  });

  // Create chat mutation
  const createChatMutation = useMutation({
    mutationFn: (userId: string) => chatService.getOrCreateChat(userId),
    onSuccess: (chat) => {
      console.log('Chat created/retrieved:', chat);
      queryClient.invalidateQueries({ queryKey: ['chats'] });
      setSelectedChatId(chat.id);
    },
    onError: (error) => {
      console.error('Failed to create/get chat:', error);
    },
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: (content: string) =>
      chatService.sendMessage({ chatId: selectedChatId!, content }),
    onSuccess: (message) => {
      setMessages((prev) => [...prev, message]);
      queryClient.invalidateQueries({ queryKey: ['chats'] });
      queryClient.invalidateQueries({ queryKey: ['messages', selectedChatId] });
    },
  });

  // Mark as read mutation
  const markAsReadMutation = useMutation({
    mutationFn: (chatId: string) => chatService.markAsRead(chatId),
  });

  // Initialize chat from URL param
  useEffect(() => {
    if (userIdParam && !selectedChatId) {
      console.log('Creating chat with user:', userIdParam);
      createChatMutation.mutate(userIdParam);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userIdParam]);

  // Load messages when chat is selected
  useEffect(() => {
    if (messagesData) {
      setMessages(messagesData.messages);
    }
  }, [messagesData]);

  // Join chat room and mark as read
  useEffect(() => {
    if (selectedChatId) {
      socket.joinChat(selectedChatId);
      markAsReadMutation.mutate(selectedChatId);

      return () => {
        socket.leaveChat(selectedChatId);
      };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedChatId]);

  // Socket event handlers
  useEffect(() => {
    const cleanupNewMessage = socket.onNewMessage((data) => {
      if (data.chatId === selectedChatId) {
        const newMessage: Message = {
          id: data.messageId,
          chatId: data.chatId,
          senderId: data.senderId,
          content: data.content,
          readAt: null,
          createdAt: data.createdAt,
        };
        setMessages((prev) => [...prev, newMessage]);
        
        // Mark as read if chat is open
        if (data.senderId !== currentUserId) {
          markAsReadMutation.mutate(data.chatId);
        }
      }
      
      // Refresh chat list
      queryClient.invalidateQueries({ queryKey: ['chats'] });
    });

    const cleanupUserTyping = socket.onUserTyping((data) => {
      if (data.chatId === selectedChatId) {
        setTypingUsers((prev) => new Set(prev).add(data.userId));
      }
    });

    const cleanupUserStoppedTyping = socket.onUserStoppedTyping((data) => {
      if (data.chatId === selectedChatId) {
        setTypingUsers((prev) => {
          const updated = new Set(prev);
          updated.delete(data.userId);
          return updated;
        });
      }
    });

    return () => {
      cleanupNewMessage();
      cleanupUserTyping();
      cleanupUserStoppedTyping();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedChatId, currentUserId]);

  const handleSendMessage = (content: string) => {
    if (!selectedChatId) return;
    sendMessageMutation.mutate(content);
  };

  const handleStartTyping = () => {
    if (selectedChatId) {
      socket.startTyping(selectedChatId);
    }
  };

  const handleStopTyping = () => {
    if (selectedChatId) {
      socket.stopTyping(selectedChatId);
    }
  };

  const getOtherUser = (): User | null => {
    if (!selectedChat) return null;
    
    const chat = chatsWithDetails.find(c => c.id === selectedChatId);
    if (!chat || !chat.participants) return null;
    
    return chat.participants.find(p => p.id !== currentUserId) || null;
  };

  const isOtherUserTyping = () => {
    const otherUser = getOtherUser();
    return otherUser ? typingUsers.has(otherUser.id) : false;
  };

  if (chatsLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-xl">Loading chats...</div>
      </div>
    );
  }

  // Handle errors gracefully - chats might be empty for new users
  if (chatsError) {
    console.warn('Chat error (this is normal for new users):', chatsError);
    // Continue rendering - just show empty state
  }

  return (
    <div className="h-screen flex flex-col bg-gray-100">
      {/* Navigation */}
      <nav className="bg-white shadow-md flex-shrink-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <Link to="/" className="text-2xl font-bold text-blue-600">
              Match-Me
            </Link>
            <div className="flex space-x-4">
              <Link to="/profile" className="text-gray-600 hover:text-gray-900">
                My Profile
              </Link>
              <Link to="/recommendations" className="text-gray-600 hover:text-gray-900">
                Recommendations
              </Link>
              <Link to="/connections" className="text-gray-600 hover:text-gray-900">
                Connections
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Chat Container */}
      <div className="flex-1 flex overflow-hidden">
        {/* Chat List */}
        <div className="w-80 flex-shrink-0">
          <ChatList
            chats={chatsWithDetails}
            selectedChatId={selectedChatId}
            onSelectChat={setSelectedChatId}
            currentUserId={currentUserId || ''}
          />
        </div>

        {/* Chat View */}
        <ChatView
          chatId={selectedChatId || ''}
          messages={messages}
          currentUserId={currentUserId || ''}
          otherUser={getOtherUser()}
          isTyping={isOtherUserTyping()}
          onSendMessage={handleSendMessage}
          onStartTyping={handleStartTyping}
          onStopTyping={handleStopTyping}
        />
      </div>

      {/* Socket Connection Indicator */}
      {!socket.isConnected && (
        <div className="fixed bottom-4 right-4 bg-yellow-500 text-white px-4 py-2 rounded-lg shadow-lg">
          Connecting to chat server...
        </div>
      )}
    </div>
  );
}
