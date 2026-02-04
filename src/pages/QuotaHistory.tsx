import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DepositHistory } from "@/components/DepositHistory";
import WithdrawHistory from "@/components/WithdrawHistory";

const QuotaHistory = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'deposit' | 'withdrawal'>('deposit');

  return (
    <div className="min-h-screen bg-background pb-20 max-w-md mx-auto">
      <header className="bg-white border-b border-border sticky top-0 z-40">
        <div className="flex items-center h-14 px-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(-1)}
            className="mr-2"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-lg font-semibold text-foreground">Transaction History</h1>
        </div>
      </header>

      <main className="px-4 py-6 animate-slide-up pb-20">
        {/* Tab Navigation */}
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg mb-6">
          <button
            onClick={() => setActiveTab('deposit')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'deposit'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Deposit History
          </button>
          <button
            onClick={() => setActiveTab('withdrawal')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'withdrawal'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Withdrawal History
          </button>
        </div>

        {/* Content */}
        {activeTab === 'deposit' ? <DepositHistory /> : <WithdrawHistory />}
      </main>
    </div>
  );
};

export default QuotaHistory;