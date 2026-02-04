import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import BottomNavigation from "@/components/BottomNavigation";
import { DepositHistory } from "@/components/DepositHistory";
import WithdrawHistory from "@/components/WithdrawHistory";
import WithdrawForm from "@/components/WithdrawForm";
import CautionBanner from "@/components/CautionBanner";
import { useUserBalance } from "@/hooks/useUserBalance";
import { useUSDTRates } from "@/hooks/useUSDTRates";
import { useUserBankAccounts } from "@/hooks/useUserBankAccounts";
import { useAuth } from "@/hooks/useAuth";

const Wallet = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("deposit");
  const [showWithdrawForm, setShowWithdrawForm] = useState(false);
  const [showBankForm, setShowBankForm] = useState(false);
  const [showAllBanks, setShowAllBanks] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedBankAccount, setSelectedBankAccount] = useState<any>(null);
  const [bankFormData, setBankFormData] = useState({
    accountNumber: "",
    confirmAccountNumber: "",
    ifscCode: "",
    accountHolderName: "",
    bankName: "",
    branchName: "",
  });

  const indianBanks = [
    "State Bank of India (SBI)",
    "HDFC Bank",
    "ICICI Bank",
    "Axis Bank",
    "Kotak Mahindra Bank",
    "Punjab National Bank (PNB)",
    "Bank of Baroda",
    "Canara Bank",
    "Union Bank of India",
    "Indian Bank",
    "Central Bank of India",
    "IDBI Bank",
    "UCO Bank",
    "Bank of Maharashtra",
    "Indian Overseas Bank",
  ];

  // Open modals based on query params (from profile shortcuts)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('openWithdraw')) {
        setShowWithdrawForm(true);
      }
    } catch (e) {
      // ignore
    }
  }, []);

  // Use custom hooks for balance, rates, and bank accounts
  const { balance, loading: balanceLoading } = useUserBalance();
  const { rates, loading: ratesLoading } = useUSDTRates();
  const { bankAccounts, loading: bankLoading } = useUserBankAccounts();

  // Prefill form with existing bank account data
  useEffect(() => {
    if (bankAccounts && bankAccounts.length > 0) {
      const account = bankAccounts[0];
      setBankFormData({
        accountNumber: account.account_number || "",
        confirmAccountNumber: account.account_number || "",
        ifscCode: account.ifsc_code || "",
        accountHolderName: account.account_holder_name || "",
        bankName: account.bank_name || "",
        branchName: account.branch_name || "",
      });
    }
  }, [bankAccounts, showBankForm]);

  // Calculate USDT balance in INR using sell rate
  const usdtInINR = rates && balance ? balance.usdt_balance * rates.sell_rate : 0;

  const handleBankAccountClick = (account: any) => {
    setSelectedBankAccount(account);
    setBankFormData({
      accountNumber: account.account_number || "",
      confirmAccountNumber: account.account_number || "",
      ifscCode: account.ifsc_code || "",
      accountHolderName: account.account_holder_name || "",
      bankName: account.bank_name || "",
      branchName: account.branch_name || "",
    });
    setShowBankForm(true);
  };

  const handleBankSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("User not authenticated");
      return;
    }

    if (bankFormData.accountNumber !== bankFormData.confirmAccountNumber) {
      toast.error("Account numbers do not match");
      return;
    }

    if (!bankFormData.accountNumber || !bankFormData.ifscCode || !bankFormData.accountHolderName || !bankFormData.bankName) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsSubmitting(true);
    try {
      if (bankAccounts && bankAccounts.length > 0) {
        // Check if user is trying to edit within 3 days
        const lastEditTime = bankAccounts[0]?.updated_at;
        if (lastEditTime) {
          const lastEditDate = new Date(lastEditTime);
          const now = new Date();
          const daysSinceEdit = (now.getTime() - lastEditDate.getTime()) / (1000 * 60 * 60 * 24);
          
          if (daysSinceEdit < 3) {
            const daysRemaining = Math.ceil(3 - daysSinceEdit);
            toast.error(`You can only edit bank details once every 3 days. Please try again in ${daysRemaining} day(s).`);
            setIsSubmitting(false);
            return;
          }
        }

        // Update existing account
        const { error } = await supabase
          .from('bank_accounts')
          .update({
            account_number: bankFormData.accountNumber,
            ifsc_code: bankFormData.ifscCode,
            account_holder_name: bankFormData.accountHolderName,
            bank_name: bankFormData.bankName,
            branch_name: bankFormData.branchName,
            updated_at: new Date().toISOString(),
          })
          .eq('user_id', user.id);

        if (error) throw error;
        toast.success("Bank details updated successfully");
      } else {
        // Add new account
        const { error } = await supabase
          .from('bank_accounts')
          .insert([{
            user_id: user.id,
            account_number: bankFormData.accountNumber,
            ifsc_code: bankFormData.ifscCode,
            account_holder_name: bankFormData.accountHolderName,
            bank_name: bankFormData.bankName,
            branch_name: bankFormData.branchName,
          }]);

        if (error) throw error;
        toast.success("Bank account added successfully");
      }
      setShowBankForm(false);
      // Refresh bank accounts
      window.location.reload();
    } catch (error) {
      console.error('Error saving bank account:', error);
      toast.error("Failed to save bank account");
    } finally {
      setIsSubmitting(false);
    }
  };

  return <div className="min-h-screen bg-background pb-20 max-w-md mx-auto">
      <div className="flex items-center justify-between p-4 border-b">
        <button
          onClick={() => navigate("/")}
          className="p-2 hover:bg-muted rounded-full transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-semibold">Wallet</h1>
        <div className="w-9"></div>
      </div>
      
      <CautionBanner content={"UPI payment functionality has been shifted to the Profile section. Users may continue to use UPI for withdrawals ."} />
      
      <main className="px-4 py-6 space-y-6 animate-slide-up">

        {/* User Balance */}
        <Card className="p-4 bg-gray-50">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-muted-foreground font-medium">CURRENT BALANCE (USDT → INR)</p>
              <p className="font-bold text-foreground text-lg">
                {balanceLoading || ratesLoading ? "Loading..." : `₹ ${Math.round(usdtInINR).toLocaleString()}`}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground font-medium">USDT BALANCE</p>
              <p className="text-foreground text-lg font-bold">
                {balanceLoading ? "Loading..." : `${balance?.usdt_balance || 0} USDT`}
              </p>
            </div>
          </div>
          {rates && !ratesLoading && (
            <div className="mt-3 pt-3 border-t">
              <p className="text-xs text-muted-foreground">
                Current Rate: 1 USDT = ₹{rates.sell_rate}
              </p>
            </div>
          )}
        </Card>

        {/* Bank Account Details */}
        <div className="p-3 border border-gray-200 rounded-lg bg-white">
          <h3 className="text-sm font-medium text-muted-foreground mb-3">Bank Account</h3>
          {bankLoading ? (
            <p className="text-sm text-muted-foreground">Loading bank details...</p>
          ) : bankAccounts.length > 0 ? (
            <div className="space-y-2">
              {(showAllBanks ? bankAccounts : bankAccounts.slice(0, 2)).map((account, index) => (
                <button
                  key={`${account.user_id}-${index}`}
                  onClick={() => handleBankAccountClick(account)}
                  className="w-full bg-muted/50 p-3 rounded-lg flex items-center justify-between border border-transparent hover:border-gray-300 hover:bg-muted transition cursor-pointer"
                >
                  <div className="flex items-center gap-3 flex-1">
                    <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center text-sm font-medium text-foreground">
                      {account.bank_name ? account.bank_name.charAt(0) : 'B'}
                    </div>
                    <div className="text-left">
                      <p className="font-medium text-foreground text-sm">{account.account_holder_name}</p>
                      <p className="text-xs text-muted-foreground">****{account.account_number.slice(-4)} • {account.ifsc_code}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No bank account added yet</p>
          )}
        </div>

        {/* UPI moved to Profile - removed UPI list from Wallet */}

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-4">
          <Button
            variant="outline-neon"
            className="h-12"
            onClick={() => setShowBankForm(true)}
          >
            {bankAccounts && bankAccounts.length > 0 ? "Change Bank" : "Add Bank"}
          </Button>
          <Button 
            variant="neon" 
            className="h-12 text-lg font-semibold"
            onClick={() => setShowWithdrawForm(true)}
          >
            📤 Withdraw
          </Button>
        </div>

        {/* Transaction History */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="deposit">Deposit History</TabsTrigger>
            <TabsTrigger value="withdraw">Withdraw History</TabsTrigger>
          </TabsList>
          
          <TabsContent value="deposit" className="space-y-4">
            <DepositHistory />
          </TabsContent>
          
          <TabsContent value="withdraw" className="space-y-4">
            <WithdrawHistory />
          </TabsContent>
        </Tabs>
      </main>

      <BottomNavigation />
      
      <WithdrawForm
        isOpen={showWithdrawForm}
        onClose={() => setShowWithdrawForm(false)}
        onSuccess={() => {
          // Optionally switch to withdraw tab to show the new request
          setActiveTab("withdraw");
        }}
      />

      {/* Bank Form Modal */}
      {showBankForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b sticky top-0 bg-white">
              <h2 className="text-lg font-semibold">
                {bankAccounts && bankAccounts.length > 0 ? "Change Bank" : "Add Bank"}
              </h2>
              <button
                onClick={() => setShowBankForm(false)}
                className="p-2 hover:bg-muted rounded-full transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleBankSubmit} className="p-4 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="bankName">Bank Name *</Label>
                <Select value={bankFormData.bankName} onValueChange={(value) => setBankFormData({ ...bankFormData, bankName: value })}>
                  <SelectTrigger id="bankName">
                    <SelectValue placeholder="Select your bank" />
                  </SelectTrigger>
                  <SelectContent>
                    {indianBanks.map((bank) => (
                      <SelectItem key={bank} value={bank}>
                        {bank}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="accountHolder">Account Holder Name *</Label>
                <Input
                  id="accountHolder"
                  placeholder="Enter account holder name"
                  value={bankFormData.accountHolderName}
                  onChange={(e) => setBankFormData({ ...bankFormData, accountHolderName: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="accountNumber">Account Number *</Label>
                <Input
                  id="accountNumber"
                  placeholder="Enter account number"
                  value={bankFormData.accountNumber}
                  onChange={(e) => setBankFormData({ ...bankFormData, accountNumber: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmAccount">Confirm Account Number *</Label>
                <Input
                  id="confirmAccount"
                  placeholder="Confirm account number"
                  value={bankFormData.confirmAccountNumber}
                  onChange={(e) => setBankFormData({ ...bankFormData, confirmAccountNumber: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="ifsc">IFSC Code *</Label>
                <Input
                  id="ifsc"
                  placeholder="Enter IFSC code"
                  value={bankFormData.ifscCode}
                  onChange={(e) => setBankFormData({ ...bankFormData, ifscCode: e.target.value.toUpperCase() })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="branch">Branch Name</Label>
                <Input
                  id="branch"
                  placeholder="Enter branch name"
                  value={bankFormData.branchName}
                  onChange={(e) => setBankFormData({ ...bankFormData, branchName: e.target.value })}
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => setShowBankForm(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="neon"
                  className="flex-1"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Saving..." : "Save Bank"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>;
};
export default Wallet;