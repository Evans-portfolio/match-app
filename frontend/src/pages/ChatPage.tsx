import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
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
  const [hasMoreMessages, setHasMoreMessages] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set());
  const [chatsWithDetails, setChatsWithDetails] = useState<Chat[]>([]);
  const [errorNotification, setErrorNotification] = useState<string | null>(null);

  const userIdParam = searchParams.get('userId');

  // Get all chats (returns IDs only)
  const { data: chatsData, isLoading: chatsLoading, error: chatsError } = useQuery({
    queryKey: ['chats'],
    queryFn: () => chatService.getChats(),
    retry: false, // Don't retry on error
  });

  // Load chat details for each chat ID using React Query
  useEffect(() => {
    if (!chatsData?.chats) {
      setChatsWithDetails([]);
      return;
    }

    const loadChatDetails = async () => {
      try {
        // Use Promise.all to fetch all chat details
        const detailsPromises = chatsData.chats.map(chatId =>
          queryClient.fetchQuery({
            queryKey: ['chat-details', chatId],
            queryFn: () => chatService.getChatDetails(chatId),
            staleTime: 0, // Always refetch to get latest message
          })
        );

        const details = await Promise.all(detailsPromises);
        setChatsWithDetails(details);
      } catch (error) {
        console.error('Error loading chat details:', error);
        setChatsWithDetails([]);
      }
    };

    loadChatDetails();
  }, [chatsData, queryClient]);

  // Get selected chat details
  const { data: selectedChat } = useQuery({
    queryKey: ['chat', selectedChatId],
    queryFn: () => chatService.getChatDetails(selectedChatId!),
    enabled: !!selectedChatId,
  });

  // Get messages for selected chat
  const { data: messagesData, error: messagesError } = useQuery({
    queryKey: ['messages', selectedChatId],
    queryFn: () => chatService.getMessages(selectedChatId!),
    enabled: !!selectedChatId,
    retry: false,
    staleTime: 0, // Always consider data stale
    refetchOnMount: 'always', // Always refetch when component mounts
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

  // Mark as read mutation
  const markAsReadMutation = useMutation({
    mutationFn: (chatId: string) => chatService.markAsRead(chatId),
    onSuccess: async (_, chatId) => {
      // Invalidate and refetch chat details to update the unread indicator immediately
      await queryClient.invalidateQueries({ queryKey: ['chat-details', chatId] });
      
      // Force reload chat details for the list
      if (chatsData?.chats) {
        const details = await Promise.all(
          chatsData.chats.map(id =>
            queryClient.fetchQuery({
              queryKey: ['chat-details', id],
              queryFn: () => chatService.getChatDetails(id),
              staleTime: 0,
            })
          )
        );
        setChatsWithDetails(details);
      }
    },
  });

  // Load more (older) messages
  const loadMoreMessages = async () => {
    if (!selectedChatId || !hasMoreMessages || isLoadingMore || messages.length === 0) {
      return;
    }

    setIsLoadingMore(true);
    try {
      const oldestMessageId = messages[0].id; // First message is oldest (chronological order)
      const result = await chatService.getMessages(selectedChatId, oldestMessageId);
      
      if (result.messages.length > 0) {
        // Prepend older messages to the beginning
        setMessages((prev) => [...result.messages, ...prev]);
        setHasMoreMessages(result.hasMore);
      }
    } catch (error) {
      console.error('Failed to load more messages:', error);
    } finally {
      setIsLoadingMore(false);
    }
  };

  // Initialize chat from URL param
  useEffect(() => {
    if (userIdParam && !selectedChatId) {
      console.log('Creating chat with user:', userIdParam);
      createChatMutation.mutate(userIdParam);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userIdParam]);

  // Load messages when chat is selected or messages data changes
  useEffect(() => {
    if (messagesData) {
      console.log('💾 [DEBUG] Messages loaded from API:', {
        chatId: selectedChatId,
        count: messagesData.messages.length,
        firstMessage: messagesData.messages[0]?.content,
        lastMessage: messagesData.messages[messagesData.messages.length - 1]?.content,
      });
      setMessages(messagesData.messages);
      setHasMoreMessages(messagesData.hasMore);
    } else if (selectedChatId) {
      console.log('🧹 [DEBUG] No messages data, clearing state');
      // Clear messages when selecting a chat but data hasn't loaded yet
      setMessages([]);
      setHasMoreMessages(false);
    }
  }, [messagesData, selectedChatId]);

  // Clear selected chat if it becomes inaccessible
  useEffect(() => {
    if (messagesError && selectedChatId) {
      console.log('Chat is no longer accessible, clearing selection');
      setSelectedChatId(null);
      setMessages([]);
    }
  }, [messagesError, selectedChatId]);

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
    const cleanupError = socket.onError((data) => {
      console.error('Socket error:', data.message);
      setErrorNotification(data.message);
      // Clear error after 5 seconds
      setTimeout(() => setErrorNotification(null), 5000);
    });

    const cleanupNewMessage = socket.onNewMessage((data) => {
      console.log('📨 [DEBUG] new_message event received:', {
        messageId: data.messageId,
        chatId: data.chatId,
        selectedChatId,
        match: data.chatId === selectedChatId,
        content: data.content.substring(0, 20),
      });
      
      // Always invalidate queries for any new message (even if chat not selected)
      queryClient.invalidateQueries({ queryKey: ['chats'] });
      queryClient.invalidateQueries({ queryKey: ['chat-details', data.chatId] });
      queryClient.invalidateQueries({ queryKey: ['messages', data.chatId] });
      
      // Only update UI if this is the currently selected chat
      if (data.chatId === selectedChatId) {
        const newMessage: Message = {
          id: data.messageId,
          chatId: data.chatId,
          senderId: data.senderId,
          content: data.content,
          readAt: null,
          createdAt: data.createdAt,
        };
        
        setMessages((prev) => {
          // Check if we already have this message (from optimistic update or duplicate event)
          const existingIndex = prev.findIndex(msg => 
            (msg.id === data.messageId) || 
            (msg.senderId === data.senderId && msg.content === data.content && msg.id.startsWith('temp-'))
          );
          
          if (existingIndex !== -1) {
            // Replace the optimistic/existing message with the real one
            const updated = [...prev];
            updated[existingIndex] = newMessage;
            return updated;
          } else {
            // Add new message (from other user)
            return [...prev, newMessage];
          }
        });
        
        // Mark as read if chat is open and message is from other user
        if (data.senderId !== currentUserId) {
          markAsReadMutation.mutate(data.chatId);
        }
      }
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
      cleanupError();
      cleanupNewMessage();
      cleanupUserTyping();
      cleanupUserStoppedTyping();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedChatId, currentUserId]);

  const handleSendMessage = (content: string) => {
    if (!selectedChatId || !currentUserId) return;
    
    console.log('📤 [DEBUG] Sending message:', {
      chatId: selectedChatId,
      content: content.substring(0, 20),
    });
    
    // Optimistically add message to UI immediately
    const optimisticMessage: Message = {
      id: `temp-${Date.now()}`, // Temporary ID
      chatId: selectedChatId,
      senderId: currentUserId,
      content: content,
      readAt: null,
      createdAt: new Date().toISOString(),
    };
    
    setMessages((prev) => [...prev, optimisticMessage]);
    
    // Send via socket
    socket.sendMessage(selectedChatId, content);
    
    // Immediately invalidate chat details to update last message preview
    queryClient.invalidateQueries({ queryKey: ['chat-details', selectedChatId] });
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
        {messagesError ? (
          <div className="flex-1 flex items-center justify-center bg-white">
            <div className="text-center p-8">
              <div className="text-6xl mb-4">🔒</div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Chat Unavailable</h2>
              <p className="text-gray-600">
                This chat is no longer accessible. You can only chat with connected users.
              </p>
            </div>
          </div>
        ) : (
          <ChatView
            chatId={selectedChatId || ''}
            messages={messages}
            currentUserId={currentUserId || ''}
            otherUser={getOtherUser()}
            isTyping={isOtherUserTyping()}
            onSendMessage={handleSendMessage}
            onStartTyping={handleStartTyping}
            onStopTyping={handleStopTyping}
            onLoadMore={loadMoreMessages}
            hasMore={hasMoreMessages}
            isLoadingMore={isLoadingMore}
          />
        )}
      </div>

      {/* Socket Connection Indicator */}
      {!socket.isConnected && (
        <div className="fixed bottom-4 right-4 bg-yellow-500 text-white px-4 py-2 rounded-lg shadow-lg">
          Connecting to chat server...
        </div>
      )}

      {/* Error Notification */}
      {errorNotification && (
        <div className="fixed top-4 right-4 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg max-w-md">
          <div className="flex items-center">
            <span className="text-xl mr-2">⚠️</span>
            <span>{errorNotification}</span>
          </div>
        </div>
      )}
    </div>
  );
}
