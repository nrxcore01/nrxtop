import { User, RotateCcw, Edit, HelpCircle, Lock, Coins, Gamepad2, Star, Settings, Gift, Crown, ChevronRight, Banknote, Wallet, Smartphone, Copy, LogOut, Bell, Building2, MessageSquare, Briefcase } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import BottomNavigation from "@/components/BottomNavigation";
import CautionBanner from "@/components/CautionBanner";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { useUserBalance } from "@/hooks/useUserBalance";
import { useUSDTRates } from "@/hooks/useUSDTRates";
import BenefitsPopup from "@/components/BenefitsPopup";

const Profile = () => {
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const { isAdmin } = useAdminAuth();
  const [userNumber, setUserNumber] = useState<string>("000000");
  const [mobileNumber, setMobileNumber] = useState<string>("N/A");
  const [todayRecharge, setTodayRecharge] = useState<number>(0);
  const [totalRecharge, setTotalRecharge] = useState<number>(0);
  const [vipLevel, setVipLevel] = useState<number>(1);
  const [showBenefitsPopup, setShowBenefitsPopup] = useState<boolean>(false);
  const navigate = useNavigate();

  // Use custom hooks for balance and rates
  const { balance, loading: balanceLoading } = useUserBalance();
  const { rates, loading: ratesLoading } = useUSDTRates();

  // Calculate INR balance from USDT balance using sell rate
  const inrBalance = rates && balance ? balance.usdt_balance * rates.sell_rate : 0;




  useEffect(() => {
    const fetchUserData = async () => {
      if (user?.id) {
        try {
          const { data, error } = await supabase
            .from('user_data')
            .select('user_number, mobile_number')
            .eq('user_id', user.id)
            .single();

          if (data && !error) {
            setUserNumber(data.user_number);
            setMobileNumber(data.mobile_number);
          }
        } catch (error) {
          console.error('Failed to fetch user data:', error);
        }
      }
    };

    const fetchRechargeData = async () => {
      if (user?.id) {
        try {
          // Fetch today's recharge
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          const tomorrow = new Date(today);
          tomorrow.setDate(tomorrow.getDate() + 1);

          const { data: todayData, error: todayError } = await supabase
            .from('deposits')
            .select('amount')
            .eq('user_id', user.id)
            .eq('status', 'approved')
            .gte('created_at', today.toISOString())
            .lt('created_at', tomorrow.toISOString());

          if (todayData && !todayError) {
            const totalToday = todayData.reduce((sum, deposit) => sum + deposit.amount, 0);
            setTodayRecharge(totalToday);
          }

          // Fetch total recharge for VIP calculation
          const { data: totalData, error: totalError } = await supabase
            .from('deposits')
            .select('amount')
            .eq('user_id', user.id)
            .eq('status', 'approved');

          if (totalData && !totalError) {
            const totalAmount = totalData.reduce((sum, deposit) => sum + deposit.amount, 0);
            setTotalRecharge(totalAmount);

            // Calculate VIP level based on total recharge
            let vip = 1;
            if (totalAmount >= 30000) vip = 5; // 30,000
            else if (totalAmount >= 10000) vip = 4; // 10,000
            else if (totalAmount >= 5000) vip = 3; // 5,000
            else if (totalAmount >= 2500) vip = 2; // 2,500
            else if (totalAmount >= 1000) vip = 1; // 1,000
            // Default VIP 1 for < 1,000

            setVipLevel(vip);
          }
        } catch (error) {
          console.error('Failed to fetch recharge data:', error);
        }
      }
    };

    fetchUserData();
    fetchRechargeData();
  }, [user?.id]);
  
  const userInfo = {
    name: user?.user_metadata?.username || "User",
    userId: userNumber,
  };

  const handleCopyId = () => {
    navigator.clipboard.writeText(userNumber);
    toast({
      title: "Copied!",
      description: "User ID copied to clipboard"
    });
  };

  const handleLogout = async () => {
    try {
      await signOut();
      toast({
        title: "Success",
        description: "Logged out successfully"
      });
      navigate("/");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to logout",
        variant: "destructive"
      });
    }
  };

  const actionButtons = [
    { icon: RotateCcw, label: "Reset", color: "bg-red-100 text-red-600", action: () => {} },
    { icon: Edit, label: "Edit", color: "bg-blue-100 text-blue-600", action: () => navigate("/edit-profile") },
    { icon: HelpCircle, label: "Support", color: "bg-green-100 text-green-600", action: () => navigate("/support-guide") },
  ];

  const profileOptions = [
    { icon: Gift, label: "Bonus", action: () => navigate("/bonus-checklist"), isImageIcon: false },
    { icon: "/lovable-uploads/support.png", label: "Support", action: () => navigate("/support-guide"), isImageIcon: true },
    { icon: Coins, label: "Coin Flip", action: () => toast({ title: "Locked", description: "Coin Flip is currently locked" }), isImageIcon: false },
    { icon: Star, label: "Lucky Draw", action: () => toast({ title: "Locked", description: "Lucky Draw is currently locked" }), isImageIcon: false },
    { icon: Bell, label: "Inbox", action: () => navigate("/notifications"), isImageIcon: false },
    { icon: Lock, label: "PIN", action: () => navigate("/set-pin"), isImageIcon: false },
  ];

  return (
    <div className="min-h-screen bg-background pb-20 w-full max-w-md mx-auto">
      <Header />
      
      <main className="px-4 py-6 space-y-6 animate-slide-up">
        {/* Profile Card */}
        <div className="bg-white rounded-lg">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                  {userInfo.name.charAt(0).toUpperCase()}
                </div>
                <div className="space-y-1">
                  <p className="font-semibold text-gray-800 text-sm uppercase">{user?.user_metadata?.username || "User"}</p>
                  <div className="flex items-center space-x-2">
                    <Copy className="w-4 h-4 text-gray-400 cursor-pointer hover:text-gray-600" onClick={handleCopyId} />
                    <p className="text-xs font-bold text-gray-600">ID: {userNumber}</p>
                  </div>
                </div>
              </div>
              <Settings className="w-4 h-4 text-gray-600 cursor-pointer hover:text-gray-800" onClick={() => navigate("/edit-profile")} />
            </div>
            <div className="mt-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Crown className="w-4 h-4 text-yellow-500" />
                  <span className="text-sm font-medium text-gray-700">VIP {vipLevel}</span>
                </div>
                <Button variant="outline" size="sm" className="text-xs" onClick={() => setShowBenefitsPopup(true)}>
                  Benefits
                </Button>
              </div>
              <div className="w-full bg-gray-300 rounded-full h-2 mt-2">
                <div
                  className="bg-yellow-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min((totalRecharge / (vipLevel === 1 ? 1000 : vipLevel === 2 ? 5000 : vipLevel === 3 ? 10000 : vipLevel === 4 ? 30000 : 50000)) * 100, 100)}%` }}
                ></div>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                ${totalRecharge.toLocaleString()}/${(vipLevel === 5 ? (totalRecharge >= 50000 ? totalRecharge.toLocaleString() : '50000') : vipLevel === 4 ? '30000' : vipLevel === 3 ? '10000' : vipLevel === 2 ? '5000' : '1000')}
              </p>
            </div>
          </div>

          {/* Quota & Earnings */}
          <div className="bg-black px-4 py-3 border-t border-gray-700">
            <p className="text-sm text-gray-300 mb-1">Balance</p>
            <div className="flex items-center justify-between">
              <p className="text-xl font-bold text-white">
                {balanceLoading || ratesLoading ? "Loading..." : `₹ ${Math.round(inrBalance).toLocaleString()}`}
              </p>
              <Button variant="outline" size="sm" className="text-xs">
                Details
              </Button>
            </div>
            <p className="text-sm text-white mt-1">
              Today: + {balanceLoading || ratesLoading ? "Loading..." : `$ ${(todayRecharge * 0.1).toFixed(2)}`}
            </p>
          </div>
        </div>

        {/* Common Functions Section */}
        <div className="space-y-2">
          <h2 className="text-sm font-bold text-left text-gray-900">Common functions</h2>
          <div className="grid grid-cols-4 gap-4">
            <button
              onClick={() => navigate("/quota-history")}
              className="w-full h-16 px-2 flex flex-col items-center justify-center bg-transparent border-none outline-none focus:outline-none"
            >
              <Coins className="h-5 w-5 mb-1 text-gray-600" />
              <span className="text-[10px] font-medium text-center">Transactions</span>
            </button>
            <button
              onClick={() => navigate("/tools")}
              className="w-full h-16 px-2 flex flex-col items-center justify-center bg-transparent border-none outline-none focus:outline-none"
            >
              <img src="/lovable-uploads/upilogo.png" alt="Tools" className="h-5 w-5 object-contain mb-1" />
              <span className="text-[10px] font-medium">Tools</span>
            </button>
            <button
              onClick={() => navigate("/crypto-exchange")}
              className="w-full h-16 px-2 flex flex-col items-center justify-center bg-transparent border-none outline-none focus:outline-none"
            >
              <Coins className="h-5 w-5 mb-1 text-gray-600" />
              <span className="text-[10px] font-medium">Crypto</span>
            </button>
            <button
              onClick={() => navigate("/corporate-account")}
              className="w-full h-16 px-2 flex flex-col items-center justify-center bg-transparent border-none outline-none focus:outline-none"
            >
              <img src="/lovable-uploads/banking.png" alt="Corporate" className="h-5 w-5 mb-1" />
              <span className="text-[10px] font-medium">Corporate</span>
            </button>
          </div>
        </div>
{/* Profile Options List */}
<div className="-mx-4 px-4">
  <h2 className="text-sm font-bold text-left text-gray-900 mb-2">Other functions</h2>
  <div className="space-y-2">
    <div className="grid grid-cols-4 gap-4">
      {profileOptions.slice(0, 4).map((option, index) => (
        <button
          key={index}
          onClick={option.action}
          className="w-full h-16 px-2 flex flex-col items-center justify-center bg-transparent border-none outline-none focus:outline-none"
        >
          {option.isImageIcon ? (
            <img src={option.icon as string} alt={option.label} className="h-5 w-5 mb-1" />
          ) : (
            <option.icon className={`h-5 w-5 mb-1 ${option.label === "Bonus" ? "text-red-500 fill-yellow-400" : "text-gray-600"}`} />
          )}
          <span className="text-[11px] font-medium">{option.label}</span>
        </button>
      ))}
    </div>
    <div className="grid grid-cols-4 gap-4">
      {profileOptions.slice(4).map((option, index) => (
        <button
          key={index}
          onClick={option.action}
          className="w-full h-16 px-2 flex flex-col items-center justify-center bg-transparent border-none outline-none focus:outline-none"
        >
          {option.isImageIcon ? (
            <img src={option.icon as string} alt={option.label} className="h-5 w-5 mb-1" />
          ) : (
            <option.icon className="h-5 w-5 mb-1 text-gray-600" />
          )}
          <span className="text-[10px] font-medium text-center">{option.label}</span>
        </button>
      ))}
      <div></div>
      <div></div>
    </div>

    {isAdmin && (
      <Button
        variant="ghost"
        onClick={() => navigate("/admin")}
        className="w-full justify-start h-12 px-4 hover:bg-blue-50 text-blue-600"
      >
        <Settings className="h-5 w-5 mr-3 text-blue-600" />
        <span className="text-sm font-medium">Access Admin Panel</span>
      </Button>
    )}

    <Button
      variant="ghost"
      onClick={handleLogout}
      className="w-full justify-start h-12 px-4 hover:bg-red-50 text-red-600"
    >
      <span className="text-sm font-medium">Logout</span>
    </Button>
          </div>
        </div>

      </main>

      <BottomNavigation />
      {showBenefitsPopup && (
        <BenefitsPopup
          onClose={() => setShowBenefitsPopup(false)}
          currentVipLevel={vipLevel}
        />
      )}
    </div>
  );
};

export default Profile;