import { useEffect, useState } from "react";
import { Copy, Users, Share2, MessageCircle, Facebook, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import Header from "@/components/Header";
import BottomNavigation from "@/components/BottomNavigation";
import CautionBanner from "@/components/CautionBanner";
import { toast } from "sonner";
import { useTeamStats } from "@/hooks/useTeamStats";
import { supabase } from "@/integrations/supabase/client";

const Team = () => {
  const [userReferralData, setUserReferralData] = useState<{
    username: string;
    team_members: number;
    earned: number;
    today_commission: number;
    yesterday_commission: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [members, setMembers] = useState<Array<{ name: string, member_user_id: string | null }>>([]);
  const [userNumber, setUserNumber] = useState<string>("000000");
  const [inviteLink, setInviteLink] = useState("https://nrxpay.vercel.app/");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchUserData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user?.id) {
        try {
          // Try to get user_number from user_data table, fallback to user metadata
          let userNumber = null;
          try {
            const { data } = await (supabase as any)
              .from('user_data')
              .select('user_number')
              .eq('user_id', user.id)
              .single();

            if (data) {
              userNumber = data.user_number;
            }
          } catch (error) {
            console.log('user_data table not available, using user ID');
            userNumber = user.id.slice(-6); // Use last 6 characters of user ID as fallback
          }

          if (userNumber) {
            setUserNumber(userNumber);
            const referralCode = generateReferralCode(userNumber);
            setInviteLink(`https://nrxpay.vercel.app/?ref=${referralCode}`);
          }
        } catch (error) {
          console.error('Failed to fetch user data:', error);
        }
      }
    };

    const fetchUserReferralData = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user?.id) {
          const { data, error } = await (supabase as any)
            .from('refers')
            .select('username, team_members, earned, today_commission, yesterday_commission')
            .eq('user_id', user.id)
            .single();

          if (error) {
            console.error('Error fetching referral data:', error);
            // Set default values if no data found
            setUserReferralData({
              username: 'Unknown',
              team_members: 0,
              earned: 0
            });
          } else if (data) {
            setUserReferralData(data);
          }
        }
      } catch (error) {
        console.error('Failed to fetch referral data:', error);
        setUserReferralData({
          username: 'Unknown',
          team_members: 0,
          earned: 0
        });
      } finally {
        setLoading(false);
      }
    };

    const fetchMembers = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user?.id) {
          // Try to fetch team members, but handle if teams table doesn't exist
          try {
            const { data } = await supabase
              .from('teams')
              .select('name, member_user_id')
              .eq('owner_user_id', user.id);

            if (data) setMembers(data as any);
          } catch (error) {
            console.log('teams table not available or no members');
            setMembers([]);
          }
        }
      } catch (e) {
        console.warn('Failed to fetch team members', e);
      }
    };

    fetchUserData();
    fetchUserReferralData();
    fetchMembers();
  }, []);

  const generateReferralCode = (userId: string) => {
    // Generate a consistent referral code based on user ID - always the same for the same user
    const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // Removed similar looking chars like 0/O, 1/I
    let hash = 0;
    for (let i = 0; i < userId.length; i++) {
      const char = userId.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }

    // Convert hash to a consistent 6-character code
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars[Math.abs(hash + i * 7) % chars.length];
    }

    return code;
  };

  const handleShareReferral = () => {
    // Use the already generated consistent referral code
    const referralLink = inviteLink;

    const shareMessage = `Join me on NRXPay and exchange usdt at highest rate in whole market! 🚀\n\nSign up using my link: ${referralLink}`;

    if (navigator.share) {
      navigator.share({
        title: 'Join NRX PAY',
        text: 'Sign up now and start earning!',
        url: referralLink,
      });
    } else {
      navigator.clipboard.writeText(referralLink);
      toast.success("Referral link copied to clipboard!");
    }
  };

  const shareMessage = `Join me on NRXPay and exchange usdt at highest rate in whole market! 🚀\n\nSign up using my link: ${inviteLink}`;

  const copyInviteLink = () => {
    navigator.clipboard.writeText(inviteLink);
    setCopied(true);
    toast.success("Invite link copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    // Update share message when invite link changes
    const message = `Join me on NRXPay and exchange usdt at highest rate in whole market! 🚀\n\nSign up using my link: ${inviteLink}`;
    // This would need to be stored in state if used elsewhere
  }, [inviteLink]);

  const shareOptions = [
    { 
      icon: Send, 
      label: "Telegram", 
      color: "text-blue-500", 
      action: () => {
        window.open(`https://t.me/share/url?url=${encodeURIComponent(inviteLink)}&text=${encodeURIComponent(shareMessage)}`, '_blank');
      }
    },
    { 
      icon: Facebook, 
      label: "Facebook", 
      color: "text-blue-600", 
      action: () => {
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(inviteLink)}&quote=${encodeURIComponent(shareMessage)}`, '_blank');
      }
    },
    { 
      icon: MessageCircle, 
      label: "WhatsApp", 
      color: "text-green-500", 
      action: () => {
        window.open(`https://wa.me/?text=${encodeURIComponent(shareMessage)}`, '_blank');
      }
    },
    { 
      icon: Share2, 
      label: "More", 
      color: "text-gray-600", 
      action: async () => {
        if (navigator.share) {
          try {
            await navigator.share({
              title: 'Join NRXPay',
              text: shareMessage,
              url: inviteLink
            });
          } catch (error) {
            console.log('Share cancelled');
          }
        } else {
          copyInviteLink();
        }
      }
    },
  ];

  return (
    <div className="min-h-screen bg-background pb-20 max-w-md mx-auto">
      <Header />
      
      <main className="px-4 py-6 space-y-6 animate-slide-up">

        {/* Team Stats */}
        <Card className="p-4">
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-600">Today Commissions:</span>
              <span className="text-sm font-bold text-green-600">₹{loading ? "..." : userReferralData?.today_commission?.toFixed(2) || "0.00"}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-600">Yesterday Commissions:</span>
              <span className="text-sm font-bold text-green-600">₹{loading ? "..." : userReferralData?.yesterday_commission?.toFixed(2) || "0.00"}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-600">Team Count:</span>
              <span className="text-sm font-bold text-blue-600">{loading ? "..." : userReferralData?.team_members || 0}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-600">Today Team:</span>
              <span className="text-sm font-bold text-blue-600">{members.length}</span>
            </div>
          </div>
        </Card>

        {/* Invite Link */}
        <Card className="p-4">
          <h3 className="font-semibold mb-3">Invite Link</h3>
          <div className="flex space-x-2">
            <Input 
              value={inviteLink} 
              readOnly 
              className="text-sm bg-gray-50"
            />
            <Button
              onClick={copyInviteLink}
              variant={copied ? "secondary" : "default"}
              size="sm"
            >
              <Copy className="h-4 w-4" />
            </Button>
          </div>
        </Card>

        {/* More Ways to Invite */}
        <Card className="p-4">
          <h3 className="font-semibold mb-3">More ways to invite</h3>
          <div className="grid grid-cols-2 gap-3">
            {shareOptions.map((option, index) => (
              <Button
                key={index}
                variant="outline"
                onClick={() => {
                  if (option.label === 'More') {
                    handleShareReferral();
                  } else {
                    option.action();
                  }
                }}
                className="flex items-center justify-center space-x-2 h-12"
              >
                <option.icon className={`h-5 w-5 ${option.color}`} />
                <span className="text-sm">{option.label}</span>
              </Button>
            ))}
          </div>
        </Card>

        {/* Team Stats */}
        <Card className="p-4">
          <h3 className="font-semibold mb-3">Your Team Stats</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">
                {loading ? "..." : userReferralData?.team_members || 0}
              </p>
              <p className="text-xs text-muted-foreground">Team Members</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">
                ₹{loading ? "..." : userReferralData?.earned.toLocaleString() || "0"}
              </p>
              <p className="text-xs text-muted-foreground">Total Earned</p>
            </div>
          </div>
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              <span className="font-bold">Note:</span> You earn 3.5% commission on all your subline's recharge and withdrawal transactions.
            </p>
          </div>
          {members.length > 0 && (
            <div className="mt-4">
              <h4 className="text-sm font-medium mb-2">Team Members</h4>
              <ul className="list-disc list-inside text-sm text-muted-foreground">
                {members.map((m, idx) => (
                  <li key={idx}>{m.name}</li>
                ))}
              </ul>
            </div>
          )}
        </Card>
      </main>

      <BottomNavigation />
    </div>
  );
};

export default Team;
