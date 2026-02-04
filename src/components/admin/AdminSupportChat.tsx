import React, { useState, useEffect, useRef } from 'react';
import { useAdminAuth } from '@/hooks/useAdminAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Send, MessageCircle, User, Shield, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

interface Conversation {
  id: string;
  user_id: string;
  admin_id: string | null;
  status: string;
  subject: string | null;
  created_at: string;
  updated_at: string;
  last_message_at: string;
  user_email?: string;
  user_name?: string;
}

interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  sender_type: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export const AdminSupportChat: React.FC = () => {
  const { isAdmin } = useAdminAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isAdmin) {
      loadConversations();
    }
  }, [isAdmin]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (selectedConversation) {
      loadMessages(selectedConversation.id);
      subscribeToMessages(selectedConversation.id);
    }
  }, [selectedConversation]);

  const loadConversations = async () => {
    try {
      const { data, error } = await supabase
        .from('support_conversations')
        .select(`
          *,
          users:user_id (
            email,
            full_name
          )
        `)
        .order('last_message_at', { ascending: false });

      if (error) throw error;

      const formattedConversations = data?.map((conv: any) => ({
        ...conv,
        user_email: conv.users?.email,
        user_name: conv.users?.full_name,
      })) || [];

      setConversations(formattedConversations);
    } catch (error) {
      console.error('Error loading conversations:', error);
      toast.error('Failed to load conversations');
    }
  };

  const loadMessages = async (conversationId: string) => {
    try {
      const { data, error } = await supabase
        .from('support_messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      setMessages(data || []);
    } catch (error) {
      console.error('Error loading messages:', error);
      toast.error('Failed to load messages');
    }
  };

  const subscribeToMessages = (conversationId: string) => {
    const channel = supabase
      .channel(`admin-conversation-${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'support_messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          setMessages((prev) => [...prev, payload.new as Message]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const sendMessage = async () => {
    if (!selectedConversation || !newMessage.trim()) return;

    setIsLoading(true);
    try {
      const { data: messageData, error: messageError } = await supabase
        .from('support_messages')
        .insert({
          conversation_id: selectedConversation.id,
          sender_id: supabase.auth.getUser().then(({ data }) => data.user?.id),
          sender_type: 'admin',
          message: newMessage.trim(),
        })
        .select()
        .single();

      if (messageError) throw messageError;

      // Update conversation status if it's open
      if (selectedConversation.status === 'open') {
        await supabase
          .from('support_conversations')
          .update({
            status: 'in_progress',
            admin_id: supabase.auth.getUser().then(({ data }) => data.user?.id),
            last_message_at: new Date().toISOString()
          })
          .eq('id', selectedConversation.id);
      } else {
        // Just update last_message_at
        await supabase
          .from('support_conversations')
          .update({ last_message_at: new Date().toISOString() })
          .eq('id', selectedConversation.id);
      }

      setNewMessage('');
      // Message will be added via real-time subscription
      loadConversations(); // Refresh conversation list
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Failed to send message');
    } finally {
      setIsLoading(false);
    }
  };

  const updateConversationStatus = async (conversationId: string, status: string) => {
    try {
      const { error } = await supabase
        .from('support_conversations')
        .update({ status })
        .eq('id', conversationId);

      if (error) throw error;

      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === conversationId ? { ...conv, status } : conv
        )
      );

      if (selectedConversation?.id === conversationId) {
        setSelectedConversation((prev) => prev ? { ...prev, status } : null);
      }

      toast.success(`Conversation ${status}`);
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Failed to update status');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'open':
        return <AlertCircle className="h-4 w-4 text-orange-500" />;
      case 'in_progress':
        return <Clock className="h-4 w-4 text-blue-500" />;
      case 'closed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      default:
        return null;
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'open':
        return 'destructive';
      case 'in_progress':
        return 'default';
      case 'closed':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  if (!isAdmin) {
    return (
      <Card className="w-full max-w-4xl mx-auto">
        <CardContent className="p-6">
          <p className="text-center text-muted-foreground">
            Access denied. Admin privileges required.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto p-4">
      <Card className="h-[700px]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Admin Support Chat
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="flex h-[620px]">
            {/* Conversations List */}
            <div className="w-1/3 border-r">
              <div className="p-4 border-b">
                <h3 className="font-medium">All Conversations</h3>
                <p className="text-sm text-muted-foreground">
                  {conversations.length} total conversations
                </p>
              </div>

              <ScrollArea className="h-[520px]">
                <div className="p-2">
                  {conversations.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">
                      No conversations yet
                    </p>
                  ) : (
                    conversations.map((conversation) => (
                      <div
                        key={conversation.id}
                        className={`p-3 mb-2 rounded-lg cursor-pointer transition-colors ${
                          selectedConversation?.id === conversation.id
                            ? 'bg-primary/10 border border-primary/20'
                            : 'hover:bg-muted'
                        }`}
                        onClick={() => setSelectedConversation(conversation)}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-sm truncate">
                            {conversation.subject || 'No subject'}
                          </span>
                          <Badge variant={getStatusBadgeVariant(conversation.status) as any}>
                            {getStatusIcon(conversation.status)}
                            <span className="ml-1 capitalize">{conversation.status}</span>
                          </Badge>
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs text-muted-foreground">
                            {conversation.user_name || conversation.user_email}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatTime(conversation.last_message_at)}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>
            </div>

            {/* Chat Area */}
            <div className="flex-1 flex flex-col">
              {selectedConversation ? (
                <>
                  <div className="p-4 border-b">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium">
                          {selectedConversation.subject || 'Support Conversation'}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {selectedConversation.user_name || selectedConversation.user_email}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        {selectedConversation.status !== 'closed' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateConversationStatus(selectedConversation.id, 'closed')}
                          >
                            Close
                          </Button>
                        )}
                        {selectedConversation.status === 'open' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateConversationStatus(selectedConversation.id, 'in_progress')}
                          >
                            Take
                          </Button>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant={getStatusBadgeVariant(selectedConversation.status) as any}>
                        {getStatusIcon(selectedConversation.status)}
                        <span className="ml-1 capitalize">{selectedConversation.status}</span>
                      </Badge>
                    </div>
                  </div>

                  <ScrollArea className="flex-1 p-4">
                    <div className="space-y-4">
                      {messages.map((message) => (
                        <div
                          key={message.id}
                          className={`flex ${
                            message.sender_type === 'admin' ? 'justify-end' : 'justify-start'
                          }`}
                        >
                          <div
                            className={`max-w-[70%] p-3 rounded-lg ${
                              message.sender_type === 'admin'
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-muted'
                            }`}
                          >
                            <div className="flex items-center gap-2 mb-1">
                              {message.sender_type === 'admin' ? (
                                <Shield className="h-3 w-3" />
                              ) : (
                                <User className="h-3 w-3" />
                              )}
                              <span className="text-xs opacity-75">
                                {message.sender_type === 'admin' ? 'You' : 'User'}
                              </span>
                              <span className="text-xs opacity-75">
                                {formatTime(message.created_at)}
                              </span>
                            </div>
                            <p className="text-sm">{message.message}</p>
                          </div>
                        </div>
                      ))}
                      <div ref={messagesEndRef} />
                    </div>
                  </ScrollArea>

                  <div className="p-4 border-t">
                    <div className="flex gap-2">
                      <Input
                        placeholder="Type your response..."
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyPress={handleKeyPress}
                        disabled={isLoading || selectedConversation.status === 'closed'}
                        className="flex-1"
                      />
                      <Button
                        onClick={sendMessage}
                        disabled={isLoading || !newMessage.trim() || selectedConversation.status === 'closed'}
                        size="icon"
                      >
                        <Send className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-center text-muted-foreground">
                    <MessageCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Select a conversation to start responding</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
