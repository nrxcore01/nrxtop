import { useState, useEffect } from "react";
import { ArrowLeft, Plus, Smartphone, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import AddUpiForm from "@/components/AddUpiForm";

interface UPIAccount {
  id: number;
  user_id: string;
  upi_id: string;
  name: string;
  mobile_number: string;
  created_at: string;
  is_active: boolean;
  tool_name?: string;
}

const UPI_APPS = [
  {
    name: "Paytm",
    icon: "/lovable-uploads/paytm.png",
    package: "net.one97.paytm"
  },
  {
    name: "PhonePe",
    icon: "/lovable-uploads/PhonePe_Logo.svg.png",
    package: "com.phonepe.app"
  },
  {
    name: "Mobikwik",
    icon: "/lovable-uploads/mobikwik.png",
    package: "com.mobikwik_new"
  },
  {
    name: "Airtel Thanks",
    icon: "/lovable-uploads/airtel.png",
    package: "com.myairtelapp"
  },
  {
    name: "Freecharge",
    icon: "/lovable-uploads/FreeCharge_Logo.png",
    package: "com.freecharge.android"
  }
];

const bgColors = {
  Paytm: 'bg-sky-700 shadow-lg shadow-sky-900/40',
  PhonePe: 'bg-purple-200 shadow-lg shadow-purple-500/30',
  Mobikwik: 'bg-blue-200 shadow-lg shadow-blue-500/30',
  Airtel: 'bg-red-200 shadow-lg shadow-red-500/30',
  Freecharge: 'bg-orange-200 shadow-lg shadow-orange-500/30'
};

const Tools = () => {
  const navigate = useNavigate();
  const [upiAccounts, setUpiAccounts] = useState<UPIAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedUpiApp, setSelectedUpiApp] = useState<string | null>(null);

  useEffect(() => {
    fetchUPIAccounts();
  }, []);

  const fetchUPIAccounts = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user?.id) {
        const { data, error } = await supabase
          .from('user_upis')
          .select('*')
          .eq('user_id', user.id);

        if (data && !error) {
          setUpiAccounts(data);
        }
      }
    } catch (error) {
      console.error('Error fetching UPI accounts:', error);
      toast.error('Failed to load UPI accounts');
    } finally {
      setLoading(false);
    }
  };

  const openUPIApp = async (appName: string) => {
    try {
      setSelectedUpiApp(appName);
      setIsDialogOpen(true);
    } catch (error) {
      console.error('Error in openUPIApp:', error);
      toast.error('Failed to open UPI app');
    }
  };

  const handleCopyUpiId = (upiId: string) => {
    navigator.clipboard.writeText(upiId);
    toast.success("UPI ID copied to clipboard");
  };

  const handleAddUpiSuccess = () => {
    setIsDialogOpen(false);
    fetchUPIAccounts(); // Refresh the list
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <button
          onClick={() => navigate("/profile")}
          className="p-2 hover:bg-muted rounded-full transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-semibold">Tools</h1>
        <div className="w-9"></div>
      </div>

      <main className="p-4 space-y-6">
        {/* UPI Apps Section */}
        <Card className="p-4">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Smartphone className="h-5 w-5" />
            UPI Apps
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {UPI_APPS.map((app, index) => (
              <button
                key={index}
                onClick={() => openUPIApp(app.name)}
                className="p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors flex flex-col items-center gap-2"
              >
                <img
                  src={app.icon}
                  alt={app.name}
                  className="w-10 h-10 object-contain rounded-lg"
                  onError={(e) => {
                    // Fallback to generic icon if image fails to load
                    e.currentTarget.src = "https://via.placeholder.com/32x32?text=UPI";
                  }}
                />
                <span className="text-xs font-medium text-center">{app.name}</span>
              </button>
            ))}
          </div>
        </Card>

        {/* User's UPI Accounts */}
        <Card className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Your UPI Accounts</h3>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="flex items-center gap-1">
                  <Plus className="h-4 w-4" />
                  Add UPI
                </Button>
              </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Add New UPI Account</DialogTitle>
              </DialogHeader>
              <AddUpiForm onSuccess={handleAddUpiSuccess} toolName={selectedUpiApp ?? undefined} />
            </DialogContent>
            </Dialog>
          </div>

          {loading ? (
            <div className="text-center py-4">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto"></div>
              <p className="text-sm text-muted-foreground mt-2">Loading UPI accounts...</p>
            </div>
          ) : upiAccounts.length > 0 ? (
            <div className="space-y-3">
{upiAccounts.map((account) => {
  const tool = UPI_APPS.find(app => app.name === account.tool_name);
  const bgColor = bgColors[account.tool_name as keyof typeof bgColors] || 'bg-red-700';
  return (
    <div
      key={account.id}
      className={`p-3 ${bgColor} rounded-lg border flex items-center gap-3`}
    >
      {tool && (
        <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center border-2 border-gray-300">
          <img
            src={tool.icon}
            alt={tool.name}
            className="w-7 h-7 object-contain"
            onError={(e) => {
              e.currentTarget.src = "https://via.placeholder.com/32x32?text=UPI";
            }}
          />
        </div>
      )}
      <div className="flex flex-col flex-1">
        <div className="flex items-center justify-between mb-1">
          <span className="text-sm font-bold text-white">{account.upi_id}</span>
          <span className={`text-xs font-bold px-2 py-1 rounded ${account.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {account.is_active ? 'Active' : 'Inactive'}
          </span>
        </div>
        {tool?.name !== 'Paytm' && (
          <p className="text-xs font-medium text-white">{account.mobile_number}</p>
        )}
        {!account.is_active && (
          <p className="text-xs text-yellow-300 mt-1 font-semibold">Consecutive payments failed. Contact support</p>
        )}
      </div>
      <div className="flex items-center ml-4">
        <div
          role="img"
          aria-label={account.is_active ? 'Active' : 'Inactive'}
          className={`w-12 h-6 rounded-full p-1 transition-colors ${account.is_active ? 'bg-green-500' : 'bg-gray-400'}`}
        >
          <div className={`bg-white w-4 h-4 rounded-full shadow transform transition-transform ${account.is_active ? 'translate-x-6' : 'translate-x-0'}`} />
        </div>
      </div>
    </div>
  );
})}
            </div>
          ) : (
            <div className="text-center py-8">
              <Smartphone className="w-12 h-12 mx-auto text-gray-400 mb-2" />
              <p className="text-sm text-muted-foreground">No UPI accounts added yet</p>
              <p className="text-xs text-muted-foreground mt-1">Add your UPI details to manage them easily</p>
            </div>
          )}
        </Card>
      </main>
    </div>
  );
};

export default Tools;