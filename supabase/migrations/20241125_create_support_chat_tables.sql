-- Create support conversations table
CREATE TABLE public.support_conversations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  admin_id UUID NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed', 'in_progress')),
  subject TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  last_message_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create support messages table
CREATE TABLE public.support_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  conversation_id UUID NOT NULL,
  sender_id UUID NOT NULL,
  sender_type TEXT NOT NULL CHECK (sender_type IN ('user', 'admin')),
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.support_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_messages ENABLE ROW LEVEL SECURITY;

-- RLS Policies for support_conversations
-- Users can view their own conversations
CREATE POLICY "Users can view their own conversations"
ON public.support_conversations
FOR SELECT
USING (auth.uid() = user_id);

-- Users can create conversations
CREATE POLICY "Users can create conversations"
ON public.support_conversations
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can update their own conversations (for closing)
CREATE POLICY "Users can update their own conversations"
ON public.support_conversations
FOR UPDATE
USING (auth.uid() = user_id);

-- Admins can view all conversations
CREATE POLICY "Admins can view all conversations"
ON public.support_conversations
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid() AND role = 'admin'
  )
);

-- Admins can update all conversations
CREATE POLICY "Admins can update all conversations"
ON public.support_conversations
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid() AND role = 'admin'
  )
);

-- RLS Policies for support_messages
-- Users can view messages in their own conversations
CREATE POLICY "Users can view messages in their conversations"
ON public.support_messages
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.support_conversations
    WHERE id = conversation_id AND user_id = auth.uid()
  )
);

-- Users can insert messages in their own conversations
CREATE POLICY "Users can insert messages in their conversations"
ON public.support_messages
FOR INSERT
WITH CHECK (
  sender_type = 'user' AND
  sender_id = auth.uid() AND
  EXISTS (
    SELECT 1 FROM public.support_conversations
    WHERE id = conversation_id AND user_id = auth.uid()
  )
);

-- Admins can view all messages
CREATE POLICY "Admins can view all messages"
ON public.support_messages
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid() AND role = 'admin'
  )
);

-- Admins can insert messages in any conversation
CREATE POLICY "Admins can insert messages in any conversation"
ON public.support_messages
FOR INSERT
WITH CHECK (
  sender_type = 'admin' AND
  sender_id = auth.uid() AND
  EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid() AND role = 'admin'
  )
);

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_support_conversations_updated_at
BEFORE UPDATE ON public.support_conversations
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create indexes for better performance
CREATE INDEX idx_support_conversations_user_id ON public.support_conversations(user_id);
CREATE INDEX idx_support_conversations_admin_id ON public.support_conversations(admin_id);
CREATE INDEX idx_support_conversations_status ON public.support_conversations(status);
CREATE INDEX idx_support_conversations_last_message_at ON public.support_conversations(last_message_at DESC);

CREATE INDEX idx_support_messages_conversation_id ON public.support_messages(conversation_id);
CREATE INDEX idx_support_messages_sender_id ON public.support_messages(sender_id);
CREATE INDEX idx_support_messages_created_at ON public.support_messages(created_at DESC);

-- Add foreign key constraints
ALTER TABLE public.support_messages
ADD CONSTRAINT fk_support_messages_conversation
FOREIGN KEY (conversation_id) REFERENCES public.support_conversations(id) ON DELETE CASCADE;

ALTER TABLE public.support_conversations
ADD CONSTRAINT fk_support_conversations_user
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.support_conversations
ADD CONSTRAINT fk_support_conversations_admin
FOREIGN KEY (admin_id) REFERENCES auth.users(id) ON DELETE SET NULL;
