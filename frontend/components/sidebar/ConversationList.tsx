'use client';

import { useParams } from 'next/navigation';
import { Conversation } from '@/types';
import ConversationItem from './ConversationItem';

interface ConversationListProps {
  conversations: Conversation[];
  onDelete: (id: string) => void;
}

export default function ConversationList({ conversations, onDelete }: ConversationListProps) {
  const params = useParams<{ conversationId?: string }>();
  const activeId = params?.conversationId;

  if (conversations.length === 0) {
    return (
      <div className="px-3 py-8 text-center">
        <p className="text-xs text-[#525252]">No conversations yet.</p>
        <p className="text-xs text-[#525252] mt-1">Start a new chat above.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-0.5 overflow-y-auto flex-1 px-2 py-1">
      {conversations.map((conv) => (
        <ConversationItem
          key={conv.id}
          conversation={conv}
          isActive={conv.id === activeId}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
