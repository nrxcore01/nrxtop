import { useState, useEffect, useRef } from "react";
import { Play, ChevronRight, Coins, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useNavigate, useLocation } from "react-router-dom";
import Header from "@/components/Header";
import BottomNavigation from "@/components/BottomNavigation";
import CautionBanner from "@/components/CautionBanner";
import AttentionPopup from "@/components/AttentionPopup";
import Popup from "@/components/Popup";
import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useUSDTRates } from "@/hooks/useUSDTRates";
import { useSpinWheelConfig } from "@/hooks/useSpinWheelConfig";

const Home = () => {
  const { rates } = useUSDTRates();
  const { pathname } = useLocation();
  const containerRef = useRef<HTMLDivElement | null>(null);
  // spin wheel removed
  const navigate = useNavigate();
  const [showAttentionPopup, setShowAttentionPopup] = useState(false);
  const [showCorporateRechargePopup, setShowCorporateRechargePopup] = useState(false);
  const [showCurrentRechargePopup, setShowCurrentRechargePopup] = useState(false);
  const [showSavingsRechargePopup, setShowSavingsRechargePopup] = useState(false);
  const [showFundTypePopup, setShowFundTypePopup] = useState(false);
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {
    // Show popup only once per user session
    const hasSeenPopup = localStorage.getItem('hasSeenAttentionPopup');
    if (!hasSeenPopup) {
      setShowAttentionPopup(true);
    }
  }, []);

  useEffect(() => {
    if (pathname === '/home') {
      // Show Popup every time user visits home
      setShowPopup(true);
    } else {
      setShowPopup(false);
    }
  }, [pathname]);


  const handleClosePopup = () => {
    setShowAttentionPopup(false);
    localStorage.setItem('hasSeenAttentionPopup', 'true');
  };

  const handleFundTypeSelect = (type: 'gaming' | 'stock') => {
    setShowFundTypePopup(false);
    // Always show popup - remove localStorage logic
    navigate(`/recharge?fundType=${type}`);
  };



  return (
    <div ref={containerRef} className="relative min-h-screen bg-background pb-20 max-w-md mx-auto">
      <Header />
      
      <main className="px-4 py-4 space-y-4 animate-slide-up">
        {/* Poster Banner */}
        <div className="w-full">
          <img
            src="/lovable-uploads/banner-106.png"
            alt="NRX PAY Promotion Banner - 1 USDT = 106 rs ONLY ON NRX PAY"
            className="w-full rounded-lg shadow-lg"
          />
        </div>

        {/* RechargeSpinWheel removed */}

        {/* Tutorial Section */}
        <Card 
          className="p-4 bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700 text-white cursor-pointer hover:scale-105 transition-transform shadow-lg border-0"
          onClick={() => navigate("/earning-guide")}
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold mb-1 text-white">How to Earn Using NRX PAY</h3>
              <p className="text-xs text-white/90 font-medium">
                Discover earning opportunities & maximize your profits
              </p>
            </div>
            <Play className="h-6 w-6 text-white/90" />
          </div>
        </Card>

        {/* Crypto Exchange Section */}
        <Card 
          className="relative overflow-hidden p-4 bg-gradient-to-br from-orange-500 via-yellow-500 to-amber-600 text-white cursor-pointer hover:scale-105 transition-all duration-300 shadow-xl hover:shadow-2xl border-0 rounded-2xl ring-1 ring-white/20"
          onClick={() => navigate("/crypto-exchange")}
        >
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/20 rounded-full blur-2xl"></div>
          <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-white/10 rounded-full blur-3xl"></div>
          <div className="relative flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold mb-1 text-white">Exchange Crypto at Highest Rates</h3>
              <p className="text-xs text-white/90 font-medium">
                BTC, Ethereum, Solana, Litecoin
              </p>
            </div>
            <Coins className="h-6 w-6 text-white/90" />
          </div>
        </Card>

        {/* Corporate Account Section */}
        <div className="text-sm text-muted-foreground font-medium mb-2">
          Upload Corporate Account
        </div>
        <Card
          className="p-4 bg-gray-50 cursor-pointer hover:scale-105 transition-transform"
          onClick={() => setShowCorporateRechargePopup(true)}
        >
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <span className="text-blue-600 text-sm">📋</span>
            </div>
            <div>
              <h3 className="text-lg font-bold text-foreground">
                Earn <span className="text-xl text-orange-600 font-extrabold">50K</span> every day!
              </h3>
            </div>
          </div>
        </Card>

        {/* Current Account Section */}
        <div className="text-sm text-muted-foreground font-medium mb-2">
          Upload Current Account
        </div>
        <Card
          className="p-4 bg-gray-50 cursor-pointer hover:scale-105 transition-transform"
          onClick={() => setShowCurrentRechargePopup(true)}
        >
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
              <span className="text-green-600 text-sm">🏦</span>
            </div>
            <div>
              <h3 className="text-lg font-bold text-foreground">
                Earn <span className="text-xl text-blue-600 font-extrabold">30K</span> every day!
              </h3>
            </div>
          </div>
        </Card>

        {/* Savings Account Section */}
        <div className="text-sm text-muted-foreground font-medium mb-2">
          Upload Savings Account
        </div>
        <Card
          className="p-4 bg-gray-50 cursor-pointer hover:scale-105 transition-transform"
          onClick={() => setShowSavingsRechargePopup(true)}
        >
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
              <span className="text-purple-600 text-sm">💰</span>
            </div>
            <div>
              <h3 className="text-lg font-bold text-foreground">
                Earn <span className="text-xl text-green-600 font-extrabold">10K</span> every day!
              </h3>
            </div>
          </div>
        </Card>

        {/* Recharge Button */}
        <Button
          onClick={() => navigate("/recharge")}
          className="w-full h-14 text-lg font-bold gradient-success text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
        >
          <span className="mr-2 text-xl">💳</span>
          Recharge Now
        </Button>

        {/* Guide Section */}
        <div className="space-y-4 mt-8">
          <div className="text-left mb-4">
            <h3 className="text-xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              📖 Guide
            </h3>
            <div className="w-12 h-0.5 bg-gradient-to-r from-indigo-500 to-purple-500 mt-1"></div>
          </div>
          
          {/* Guide Items */}
          <div className="space-y-2">
            <button 
              onClick={() => navigate("/bank-guide")}
              className="w-full p-3 bg-gray-50 hover:bg-gray-100 rounded-lg text-left transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">How to add a Bank account?</span>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </button>
            
            <button 
              onClick={() => navigate("/pin-guide")}
              className="w-full p-3 bg-gray-50 hover:bg-gray-100 rounded-lg text-left transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">How to change PIN?</span>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </button>
            
            <button 
              onClick={() => navigate("/support-guide")}
              className="w-full p-3 bg-gray-50 hover:bg-gray-100 rounded-lg text-left transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">How to contact Customer Support?</span>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </button>
          </div>
        </div>

        {/* Join Us & Copyright */}
        <div className="text-center space-y-2 pt-4">
          <p className="text-base font-medium neon-text">Join us</p>
          <p className="text-xs text-muted-foreground">© NRX PAY 2025</p>
        </div>
      </main>

      {/* Fund Type Selection Popup */}
      <AlertDialog open={showFundTypePopup} onOpenChange={setShowFundTypePopup}>
        <AlertDialogContent className="max-w-sm mx-auto">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-center text-lg font-bold">Select Fund Type</AlertDialogTitle>
            <AlertDialogDescription className="text-center text-sm text-muted-foreground">
              Choose the type of funds you're recharging for different rates
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-4 px-2">
            <Button
              onClick={() => handleFundTypeSelect('gaming')}
              className="w-full h-16 bg-blue-100 hover:bg-blue-200 text-blue-800"
            >
              <div className="text-center space-y-1">
                <div className="text-lg font-bold">Gaming Funds</div>
                <div className="text-base font-semibold">₹{rates?.buy_rate || 98} per USDT</div>
              </div>
            </Button>
            <Button
              onClick={() => handleFundTypeSelect('stock')}
              className="w-full h-16 bg-green-100 hover:bg-green-200 text-green-800"
            >
              <div className="text-center space-y-1">
                <div className="text-lg font-bold">Stock Funds</div>
                <div className="text-base font-semibold">₹115 per USDT</div>
              </div>
            </Button>
            <div className="text-center text-xs text-muted-foreground px-4">
              How to recharge - <button onClick={() => {
                setShowFundTypePopup(false);
                navigate("/recharge-guide");
              }} className="text-blue-500 hover:text-blue-700 underline">Click here</button>
            </div>
          </div>
        </AlertDialogContent>
      </AlertDialog>

      {/* Corporate Account Recharge Popup */}

      {/* Corporate Account Recharge Popup */}
      <AlertDialog open={showCorporateRechargePopup} onOpenChange={setShowCorporateRechargePopup}>
        <AlertDialogContent className="max-w-sm mx-auto animate-fade-in">
          <AlertDialogHeader className="relative">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowCorporateRechargePopup(false)}
              className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
            >
              <X className="h-4 w-4" />
            </Button>
            <AlertDialogDescription className="text-center space-y-4 pt-4">
              <p className="text-base font-semibold text-center text-gray-900">
                Running corporate account requires minimal recharge
              </p>
              <p className="text-sm text-center bg-yellow-100 text-yellow-800 px-3 py-2 rounded-md border border-yellow-300">
                Contact support to proceed after uploading the account
              </p>
              <div className="space-y-3">
                <Button
                  onClick={() => {
                    setShowCorporateRechargePopup(false);
                    navigate("/corporate-account");
                  }}
                  variant="outline"
                  className="w-full bg-white hover:bg-gray-50 border-gray-300"
                >
                  Proceed to Upload Corporate Account
                </Button>
                <Button
                  onClick={() => window.open('https://t.me/NRXPAYSUPPORT', '_blank')}
                  variant="outline"
                  className="w-full bg-white hover:bg-gray-50 border-gray-300"
                >
                  Contact Telegram Support
                </Button>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
        </AlertDialogContent>
      </AlertDialog>

      {/* Current Account Recharge Popup */}
      <AlertDialog open={showCurrentRechargePopup} onOpenChange={setShowCurrentRechargePopup}>
        <AlertDialogContent className="max-w-sm mx-auto animate-fade-in">
          <AlertDialogHeader className="relative">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowCurrentRechargePopup(false)}
              className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
            >
              <X className="h-4 w-4" />
            </Button>
            <AlertDialogDescription className="text-center space-y-4 pt-4">
              <p className="text-base font-semibold text-center text-gray-900">
                Running current account requires minimal recharge
              </p>
              <p className="text-sm text-center bg-yellow-100 text-yellow-800 px-3 py-2 rounded-md border border-yellow-300">
                Contact support to proceed after uploading the account
              </p>
              <div className="space-y-3">
                <Button
                  onClick={() => {
                    setShowCurrentRechargePopup(false);
                    navigate("/current-account");
                  }}
                  variant="outline"
                  className="w-full bg-white hover:bg-gray-50 border-gray-300"
                >
                  Proceed to Upload Current Account
                </Button>
                <Button
                  onClick={() => window.open('https://t.me/NRXPAYSUPPORT', '_blank')}
                  variant="outline"
                  className="w-full bg-white hover:bg-gray-50 border-gray-300"
                >
                  Contact Telegram Support
                </Button>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
        </AlertDialogContent>
      </AlertDialog>

      {/* Savings Account Recharge Popup */}
      <AlertDialog open={showSavingsRechargePopup} onOpenChange={setShowSavingsRechargePopup}>
        <AlertDialogContent className="max-w-sm mx-auto animate-fade-in">
          <AlertDialogHeader className="relative">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowSavingsRechargePopup(false)}
              className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
            >
              <X className="h-4 w-4" />
            </Button>
            <AlertDialogDescription className="text-center space-y-4 pt-4">
              <p className="text-base font-semibold text-center text-gray-900">
                Running savings account requires minimal recharge
              </p>
              <p className="text-sm text-center bg-yellow-100 text-yellow-800 px-3 py-2 rounded-md border border-yellow-300">
                Contact support to proceed after uploading the account
              </p>
              <div className="space-y-3">
                <Button
                  onClick={() => {
                    setShowSavingsRechargePopup(false);
                    navigate("/savings-account");
                  }}
                  variant="outline"
                  className="w-full bg-white hover:bg-gray-50 border-gray-300"
                >
                  Proceed to Upload Savings Account
                </Button>
                <Button
                  onClick={() => window.open('https://t.me/NRXPAYSUPPORT', '_blank')}
                  variant="outline"
                  className="w-full bg-white hover:bg-gray-50 border-gray-300"
                >
                  Contact Telegram Support
                </Button>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
        </AlertDialogContent>
      </AlertDialog>

      {/* RechargeSpinWheel removed */}

      {/* Conditional rendering of the popup */}
      {showPopup && (
        <Popup
          title="NRX PAY Important Notice"
          message={`
            INR orders will be available soon on platform. Stay tuned!

            In case of order timeout, contact support for faster processing. In case of rejections, carefully read the remark and contact support for specific solution.

            For INR orders recommended to go with 25,000 INR minimum for faster withdrawal as large orders are always prioritized. Thanks for choosing NRX PAY!
          `}
          duration={3000} // Display for 3 seconds
          onDismiss={() => {
            setShowPopup(false);
          }} // Callback to hide the popup
        />
      )}

      <BottomNavigation />
    </div>
  );
};

export default Home;