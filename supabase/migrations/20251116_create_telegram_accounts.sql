-- Create telegram_accounts table for linking Telegram accounts to NRX PAY users
CREATE TABLE public.telegram_accounts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  telegram_user_id BIGINT NOT NULL,
  telegram_username TEXT,
  telegram_chat_id BIGINT NOT NULL,
  is_linked BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id),
  UNIQUE(telegram_user_id)
);

-- Enable Row Level Security
ALTER TABLE public.telegram_accounts ENABLE ROW LEVEL SECURITY;

-- Create policies for telegram_accounts
CREATE POLICY "Users can view their own Telegram account links"
ON public.telegram_accounts
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their own Telegram account links"
ON public.telegram_accounts
FOR ALL
USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all Telegram account links"
ON public.telegram_accounts
FOR ALL
USING (is_admin(auth.uid()));

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_telegram_accounts_updated_at
BEFORE UPDATE ON public.telegram_accounts
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();