import { useState, useEffect } from "react";
import { ArrowLeft, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

const SecurityPin = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [pin, setPin] = useState("");
  const [targetRoute, setTargetRoute] = useState("");
  const [loading, setLoading] = useState(false);
  const [hasPinSet, setHasPinSet] = useState<boolean | null>(null);
  const [userNumber, setUserNumber] = useState<string>("000000");

  // Fetch user number
  useEffect(() => {
    const fetchUserNumber = async () => {
      if (user?.id) {
        try {
          const { data, error } = await supabase
            .from('user_data')
            .select('user_number')
            .eq('user_id', user.id)
            .single();
          
          if (data && !error) {
            setUserNumber(data.user_number);
          }
        } catch (error) {
          console.error('Failed to fetch user number:', error);
        }
      }
    };
    
    fetchUserNumber();
  }, [user?.id]);

  // Simple hash function for PIN (matches the one in SetPin)
  const hashPin = (pinValue: string) => {
    return btoa(pinValue);
  };

  const verifyPinInDatabase = async (pinValue: string) => {
    if (!user) {
      toast.error("User not authenticated");
      return false;
    }

    setLoading(true);
    try {
      // Check if user is suspended (username starts with [SUSPENDED])
      const { data: userData } = await supabase
        .from('user_data')
        .select('username')
        .eq('user_id', user.id)
        .single();

      if (userData?.username?.startsWith('[SUSPENDED]')) {
        toast.error("Your account has been suspended. Please contact support.");
        return false;
      }

      const hashedPin = hashPin(pinValue);
      
      const { data: pinRecord, error } = await supabase
        .from('pins')
        .select('pin_hash, is_active')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          toast.error("No PIN set. Please set up your PIN first.");
          navigate("/set-pin");
          return false;
        }
        throw error;
      }

      if (pinRecord && pinRecord.pin_hash === hashedPin) {
        return true;
      } else {
        return false;
      }
    } catch (error) {
      console.error('Error verifying PIN:', error);
      toast.error("Failed to verify PIN. Please try again.");
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Check if user has PIN set and get target route
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setTargetRoute(params.get("target") || "/wallet");
    
    const checkPinExists = async () => {
      if (!user) return;
      
      try {
        const { data: pinRecord, error } = await supabase
          .from('pins')
          .select('id')
          .eq('user_id', user.id)
          .eq('is_active', true)
          .single();
          
        setHasPinSet(!!pinRecord);
      } catch (error) {
        setHasPinSet(false);
      }
    };
    
    checkPinExists();
  }, [user]);

  const handlePinInput = (digit: string) => {
    if (pin.length < 4) {
      setPin(prev => prev + digit);
    }
  };

  const handleDelete = () => {
    setPin(prev => prev.slice(0, -1));
  };

  const handleSubmit = async () => {
    if (pin.length === 4) {
      const isValid = await verifyPinInDatabase(pin);
      
      if (isValid) {
        toast.success("PIN verified successfully!");
        if (targetRoute === "change-bank") {
          navigate("/change-bank");
        } else {
          navigate(targetRoute);
        }
      } else {
        toast.error("Invalid PIN. Please try again.");
        setPin("");
      }
    }
  };

  const [showForgetDialog, setShowForgetDialog] = useState(false);

  const openTelegramSupport = () => {
    setShowForgetDialog(true);
  };

  // Show PIN already set message for users coming from profile or if explicitly checking
  if (hasPinSet === true && (targetRoute === "/profile" || targetRoute === "/set-pin")) {
    return (
      <div className="min-h-screen bg-white max-w-md mx-auto">
        <header className="bg-white sticky top-0 z-40">
          <div className="flex items-center h-14 px-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate(-1)}
              className="mr-2"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-lg font-semibold text-gray-900">Security PIN</h1>
          </div>
        </header>

        <main className="flex items-center justify-center min-h-[calc(100vh-3.5rem)] px-4">
          <div className="w-full max-w-sm">
            <div className="p-6 bg-white">
              <div className="text-center mb-6">
                <h2 className="text-lg font-medium text-gray-900 mb-2">PIN Already Set</h2>
                <p className="text-gray-600 text-sm">You have already set up your security PIN</p>
              </div>

              <div className="space-y-3">
                <Button
                  onClick={openTelegramSupport}
                  variant="outline"
                  className="w-full h-11 text-gray-600 border-gray-300 hover:bg-gray-50"
                >
                  Reset PIN
                </Button>

                <Button
                  onClick={() => navigate(-1)}
                  variant="outline"
                  className="w-full h-11"
                >
                  Go Back
                </Button>
              </div>
            </div>

            {/* Forget PIN Dialog */}
            {showForgetDialog && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                <div className="p-4 bg-white max-w-sm w-full">
                  <div className="text-center mb-4">
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Reset PIN</h3>
                    <p className="text-gray-600 text-sm">
                      Contact @NRXPAYSUPPORT on Telegram with user number: {userNumber}
                    </p>
                  </div>

                  <div className="flex space-x-3">
                    <Button
                      onClick={() => setShowForgetDialog(false)}
                      variant="outline"
                      className="flex-1"
                    >
                      Close
                    </Button>
                    <Button
                      onClick={() => window.open('https://t.me/NRXPAYSUPPORT', '_blank')}
                      className="flex-1 bg-gray-900 hover:bg-gray-800 text-white"
                    >
                      Open Telegram
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    );
  }

  if (hasPinSet === null) {
    return (
      <div className="min-h-screen bg-white max-w-md mx-auto flex items-center justify-center">
        <div className="text-gray-900">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white max-w-md mx-auto">
      <header className="bg-white sticky top-0 z-40">
        <div className="flex items-center h-14 px-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(-1)}
            className="mr-2"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-lg font-semibold text-gray-900">Security PIN</h1>
        </div>
      </header>

      <main className="flex items-center justify-center min-h-[calc(100vh-3.5rem)] px-4">
        <div className="w-full max-w-sm">
          <div className="p-6 bg-white">
            <div className="text-center mb-6">
              <h2 className="text-xl font-medium text-gray-900 mb-2">Enter PIN</h2>
              <p className="text-gray-600 text-sm">Enter your 4-digit security PIN</p>
            </div>

            {/* PIN Display */}
            <div className="flex justify-center space-x-2 mb-6">
              {[...Array(4)].map((_, index) => (
                <div
                  key={index}
                  className={`w-10 h-10 rounded border-2 flex items-center justify-center ${
                    pin.length > index
                      ? "border-gray-900 bg-white"
                      : "border-gray-300 bg-white"
                  }`}
                >
                  {pin.length > index && (
                    <div className="w-2 h-2 bg-gray-900 rounded-full" />
                  )}
                </div>
              ))}
            </div>

            {/* Number Pad */}
            <div className="grid grid-cols-3 gap-3 mb-4">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                <Button
                  key={num}
                  variant="outline"
                  onClick={() => handlePinInput(num.toString())}
                  className="h-12 text-lg font-medium border-gray-300 text-gray-900 hover:bg-gray-50"
                >
                  {num}
                </Button>
              ))}
              <div />
              <Button
                variant="outline"
                onClick={() => handlePinInput("0")}
                className="h-12 text-lg font-medium border-gray-300 text-gray-900 hover:bg-gray-50"
              >
                0
              </Button>
              <Button
                variant="outline"
                onClick={handleDelete}
                className="h-12 text-red-500 border-red-200 hover:bg-red-50"
              >
                ←
              </Button>
            </div>

            <Button
              onClick={handleSubmit}
              disabled={pin.length !== 4 || loading}
              className="w-full h-11 bg-gray-900 hover:bg-gray-800 text-white font-medium mb-3"
            >
              {loading ? "Verifying..." : "Verify PIN"}
            </Button>

            <div className="text-center">
              <Button
                variant="ghost"
                onClick={openTelegramSupport}
                className="text-gray-600 hover:text-gray-800 text-sm"
              >
                Forgot PIN?
              </Button>
            </div>
          </div>

          {/* Forget PIN Dialog for regular PIN entry */}
          {showForgetDialog && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className="p-4 bg-white max-w-sm w-full">
                <div className="text-center mb-4">
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Reset PIN</h3>
                  <p className="text-gray-600 text-sm">
                    Contact @NRXPAYSUPPORT on Telegram with your user number: {userNumber}
                  </p>
                </div>

                <div className="flex space-x-3">
                  <Button
                    onClick={() => setShowForgetDialog(false)}
                    variant="outline"
                    className="flex-1"
                  >
                    Close
                  </Button>
                  <Button
                    onClick={() => window.open('https://t.me/NRXPAYSUPPORT', '_blank')}
                    className="flex-1 bg-blue-500 hover:bg-blue-600 text-white"
                  >
                    Open Telegram
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default SecurityPin;