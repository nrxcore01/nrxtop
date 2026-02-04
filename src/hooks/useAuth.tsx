import { useState, useEffect, createContext, useContext } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  isSuspended: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Track active user session in localStorage
let currentUserId: string | null = null;

// Generate a unique device ID
const generateDeviceId = () => {
  return `device_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSuspended, setIsSuspended] = useState(false);

  const checkUserSuspension = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('user_data')
        .select('username')
        .eq('user_id', userId)
        .single();

      if (!error && data) {
        setIsSuspended(data.username?.startsWith('[SUSPENDED]') || false);
      } else {
        setIsSuspended(false);
      }
    } catch (error) {
      console.error('Error checking user suspension:', error);
      setIsSuspended(false);
    }
  };

  useEffect(() => {
    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        // Handle single device login logic
        if (event === 'SIGNED_IN' && session?.user) {
          const currentDeviceId = localStorage.getItem('device_id') || generateDeviceId();
          localStorage.setItem('device_id', currentDeviceId);

          // Store current user ID to prevent concurrent logins
          currentUserId = session.user.id;

          // Check if another user is already logged in on this device
          const storedUserId = localStorage.getItem('active_user_id');
          if (storedUserId && storedUserId !== session.user.id) {
            // User is logging in from same device but different account - prevent concurrent device sessions
            await supabase.auth.signOut();
            toast.error("You can only be logged in with one account at a time on this device.");
            setLoading(false);
            return;
          }

          // Store this user's session
          localStorage.setItem('active_user_id', session.user.id);
        }

        if (event === 'SIGNED_OUT') {
          // Clean up stored user ID
          localStorage.removeItem('active_user_id');
          currentUserId = null;
        }

        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);

        // Defer suspension check to avoid deadlock
        if (session?.user) {
          setTimeout(() => {
            checkUserSuspension(session.user.id);
          }, 0);
        } else {
          setIsSuspended(false);
        }
      }
    );

    // Check for existing session
    supabase.auth.getSession().then(async ({ data: { session }, error }) => {
      if (error) {
        console.error('Error getting session:', error);
        setLoading(false);
        return;
      }
      
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        await checkUserSuspension(session.user.id);
      } else {
        setIsSuspended(false);
      }
      
      setLoading(false);
    }).catch((error) => {
      console.error('Session check failed:', error);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    // Clear local session data before signing out
    localStorage.removeItem('active_user_id');
    localStorage.removeItem('active_device_id');
    localStorage.removeItem('session_timestamp');
    currentUserId = null;

    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, isSuspended, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};