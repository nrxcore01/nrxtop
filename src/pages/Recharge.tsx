import { useState, useEffect } from "react";
import { ArrowLeft, HelpCircle, Gift } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { useUSDTRates } from "@/hooks/useUSDTRates";
import { DepositForm } from "@/components/DepositForm";
import { DepositHistory } from "@/components/DepositHistory";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";

const Recharge = () => {
  const { rates } = useUSDTRates();
  const navigate = useNavigate();
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [showDepositForm, setShowDepositForm] = useState(false);
  const [customAmount, setCustomAmount] = useState("");
  const [showFundTypePopup, setShowFundTypePopup] = useState(false);
  const [selectedFundType, setSelectedFundType] = useState<'gaming' | 'stock' | null>(null);

  const handleProceed = () => {
    if (!selectedAmount) {
      toast.error("Please select an amount");
      return;
    }
    if (selectedAmount < 100) {
      toast.error("Minimum amount is $100");
      return;
    }
    setShowFundTypePopup(true);
  };

  const handleCustomAmountSet = () => {
    const amount = parseFloat(customAmount);
    if (isNaN(amount) || amount < 100) {
      toast.error("Please enter a valid amount above $100");
      return;
    }
    setSelectedAmount(amount);
    setCustomAmount("");
    toast.success(`Custom amount $${amount} selected`);
  };

  const handleDepositSuccess = () => {
    setShowDepositForm(false);
    setSelectedAmount(null);
    toast.success("Deposit request submitted! It will be reviewed by admin.");
  };

  const handleTimerEnd = () => {
    setShowDepositForm(false);
    setSelectedAmount(null);
    navigate("/");
  };

  const rechargeAmounts = [100, 250, 500, 1000, 2000, 5000];

  const getCurrentRate = () => {
    if (!selectedFundType) return rates?.buy_rate || 98;
    return selectedFundType === 'gaming' ? (rates?.buy_rate || 98) : 115;
  };

  const handleFundTypeSelect = (type: 'gaming' | 'stock') => {
    setSelectedFundType(type);
    setShowFundTypePopup(false);
    setShowDepositForm(true);
  };

  // Read `amount` and `fundType` from query param to preselect values
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const amt = params.get('amount');
      const fundType = params.get('fundType');
      if (amt) {
        const num = parseFloat(amt);
        if (!isNaN(num)) setSelectedAmount(num);
      }
      if (fundType === 'gaming' || fundType === 'stock') {
        setSelectedFundType(fundType);
      }
    } catch (e) {
      // ignore
    }
  }, []);


  if (showDepositForm && selectedAmount) {
    return (
      <div className="min-h-screen bg-background">
        <div className="flex items-center justify-between p-4 border-b">
          <button
            onClick={() => setShowDepositForm(false)}
            className="p-2 hover:bg-muted rounded-full transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-lg font-semibold">Complete Deposit</h1>
          <div className="w-9"></div>
        </div>
        <main className="p-4 space-y-6">
          <DepositForm
            amount={selectedAmount}
            onSuccess={handleDepositSuccess}
            onCancel={() => setShowDepositForm(false)}
            onTimerEnd={handleTimerEnd}
          />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <button
          onClick={() => navigate("/")}
          className="p-2 hover:bg-muted rounded-full transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-semibold">Recharge</h1>
        <div className="w-9"></div>
      </div>

      <main className="p-4 space-y-6">
        {/* Exchange Rate */}
        <Card className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
          <div className="text-center">
            <p className="text-sm text-muted-foreground">Current Rate</p>
            <div className="text-2xl font-bold">
              <span className="text-foreground">1 USDT = </span>
              <span className="neon-text">{getCurrentRate()} INR</span>
            </div>
            {selectedFundType && (
              <p className="text-xs text-muted-foreground mt-1">
                Rate for {selectedFundType === 'gaming' ? 'Gaming' : 'Stock'} funds
              </p>
            )}
          </div>
        </Card>

        {/* How Buy Quota Button */}
        <button
          onClick={() => navigate("/recharge-guide")}
          className="w-full flex items-center justify-between p-4 bg-yellow-50 border border-yellow-200 rounded-lg hover:bg-yellow-100 transition-colors"
        >
          <span className="font-medium text-yellow-800">How Buy Quota</span>
          <HelpCircle className="h-5 w-5 text-yellow-600" />
        </button>

        {/* Recharge Amounts */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Select Amount (USDT)</h3>
          <div className="grid grid-cols-2 gap-3">
            {rechargeAmounts.map((amount) => (
              <button
                key={amount}
                onClick={() => setSelectedAmount(amount)}
                className={`relative p-4 rounded-lg border-2 transition-all ${
                  selectedAmount === amount
                    ? "border-primary bg-primary/10 neon-text"
                    : "border-muted hover:border-primary/50"
                }`}
              >
                <div className="text-xl font-bold">${amount}</div>
                <div className="text-sm text-muted-foreground">
                  ≈ ₹{amount * getCurrentRate()}
                </div>
                <div className="absolute top-2 right-2 bg-red-400 text-white text-xs font-bold px-1 py-0.5 rounded flex items-center">
                  <Gift className="h-4 w-4 text-yellow-400" />
                  +{Math.round(amount * 0.02)}$
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Custom Amount */}
        <Card className="p-4">
          <h4 className="font-medium mb-3">Custom Amount (Min: $100)</h4>
          <div className="flex gap-2">
            <input
              type="number"
              placeholder="Enter USDT amount"
              value={customAmount}
              onChange={(e) => setCustomAmount(e.target.value)}
              min="50"
              className="flex-1 p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <Button 
              variant="outline" 
              className="px-6"
              onClick={handleCustomAmountSet}
              disabled={!customAmount.trim()}
            >
              Set
            </Button>
          </div>
          {selectedAmount && !rechargeAmounts.includes(selectedAmount) && (
            <p className="text-sm text-green-600 mt-2">
              Custom amount: ${selectedAmount} selected
            </p>
          )}
        </Card>

        {/* Payment Methods */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Payment Method</h3>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="font-bold text-blue-600">₿</span>
                </div>
                <div className="flex-1">
                  <p className="font-medium">Pay Using Crypto App</p>
                  <p className="text-sm text-muted-foreground">Binance, Bybit or any crypto wallet</p>
                </div>
                {/* Description removed - now in the flex-1 div above */}
              </div>
              <input type="radio" name="payment" defaultChecked />
            </div>
          </Card>
        </div>

        {/* Proceed Button */}
        <Button
          variant="neon"
          className="w-full h-12 text-lg font-semibold"
          disabled={!selectedAmount}
          onClick={handleProceed}
        >
          Proceed to Deposit {selectedAmount ? `$${selectedAmount}` : ""}
        </Button>

        {/* Note */}
        <Card className="p-4 bg-yellow-50 border-yellow-200">
          <p className="text-xs text-yellow-800">
            <strong>Note:</strong> Minimum recharge amount is $100. Processing time: 2-5 minutes.
          </p>
        </Card>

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
                All transactions are encrypted and secure
              </div>
            </div>
          </AlertDialogContent>
        </AlertDialog>
      </main>
    </div>
  );
};

export default Recharge;