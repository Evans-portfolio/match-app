import React from 'react';
import { ChatPage } from './ChatPage';

// ChatView as a page component - delegates to ChatPage which handles individual chats
export default function ChatView() {
  return <ChatPage />;
}
