import { useState } from "react";
import { ArrowLeft, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

const SavingsAccountForm = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    bankName: "",
    accountNumber: "",
    holderName: "",
    ifscCode: "",
    mobileNumber: "",
    accountType: "savings",
    aadharPhoto: null as File | null,
    panPhoto: null as File | null,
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
    "Bank of India",
    "United Bank of India",
    "Punjab & Sind Bank",
    "IndusInd Bank",
    "Federal Bank",
    "RBL Bank",
    "South Indian Bank",
    "City Union Bank",
    "Karnataka Bank",
    "Dhanlaxmi Bank",
    "Jammu & Kashmir Bank",
    "Nainital Bank",
    "Bandhan Bank",
    "IDFC First Bank",
    "Yes Bank",
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast.error("Please login to submit your account details");
      return;
    }

    if (!formData.bankName || !formData.accountNumber || !formData.holderName || !formData.ifscCode || !formData.mobileNumber) {
      toast.error("Please fill all required fields");
      return;
    }

    // Check if UPI details are partially filled
    const upiFields = [formData.upiId, formData.upiName, formData.upiIcon];
    const filledUpiFields = upiFields.filter(field => field && field.trim() !== "");
    if (filledUpiFields.length > 0 && filledUpiFields.length < 3) {
      toast.error("Please fill all UPI fields or leave them all empty");
      return;
    }

    setLoading(true);
    
    try {
      let aadharPhotoUrl = null;
      let panPhotoUrl = null;

      // Note: File upload functionality removed - using bank_accounts table instead

      const { data, error } = await supabase
        .from('bank_accounts')
        .insert({
          user_id: user.id,
          account_number: formData.accountNumber,
          account_holder_name: formData.holderName,
          bank_name: formData.bankName,
          branch_name: 'Savings Account',
          ifsc_code: formData.ifscCode,
          is_active: true
        });

      if (error) throw error;

      toast.success("Savings account application submitted successfully!");
      navigate("/");
    } catch (error) {
      console.error('Error submitting account:', error);
      toast.error("Failed to submit account application. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (field: string, file: File | null) => {
    setFormData(prev => ({ ...prev, [field]: file }));
  };

  return (
    <div className="min-h-screen bg-background max-w-md mx-auto">
      <header className="bg-white border-b border-border sticky top-0 z-40">
        <div className="flex items-center h-14 px-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/")}
            className="mr-2"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-lg font-semibold text-foreground">Savings Account Form</h1>
        </div>
      </header>
      
      <main className="px-4 py-6 animate-slide-up pb-20">
        {/* Poster with tagline */}
        <Card className="p-6 mb-6 bg-gradient-to-br from-green-600 via-emerald-600 to-teal-700 text-white">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-2">💰 Savings Account Benefits</h2>
            <p className="text-lg font-semibold bg-yellow-400 text-black px-4 py-2 rounded-lg inline-block">
              Earn More with Savings Account
            </p>
            <p className="text-sm mt-2 text-white/90">
              Upload your savings account details and start earning more today
            </p>
          </div>
        </Card>

        <Card className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="bankName">Bank Name</Label>
              <Select value={formData.bankName} onValueChange={(value) => setFormData(prev => ({ ...prev, bankName: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select your bank" />
                </SelectTrigger>
                <SelectContent className="bg-white border shadow-lg z-50">
                  {indianBanks.map((bank) => (
                    <SelectItem key={bank} value={bank}>{bank}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="accountNumber">Account Number</Label>
              <Input
                id="accountNumber"
                value={formData.accountNumber}
                onChange={(e) => setFormData(prev => ({ ...prev, accountNumber: e.target.value }))}
                placeholder="Enter account number"
                required
              />
            </div>

            <div>
              <Label htmlFor="holderName">Account Holder's Name</Label>
              <Input
                id="holderName"
                value={formData.holderName}
                onChange={(e) => setFormData(prev => ({ ...prev, holderName: e.target.value }))}
                placeholder="Enter full name"
                required
              />
            </div>

            <div>
              <Label htmlFor="ifscCode">IFSC Code</Label>
              <Input
                id="ifscCode"
                value={formData.ifscCode}
                onChange={(e) => setFormData(prev => ({ ...prev, ifscCode: e.target.value }))}
                placeholder="Enter IFSC code"
                required
              />
            </div>

            <div>
              <Label htmlFor="mobileNumber">Mobile Number</Label>
              <Input
                id="mobileNumber"
                value={formData.mobileNumber}
                onChange={(e) => setFormData(prev => ({ ...prev, mobileNumber: e.target.value }))}
                placeholder="Enter mobile number"
                required
              />
            </div>

            <div>
              <Label>Aadhar Photo</Label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload('aadharPhoto', e.target.files?.[0] || null)}
                  className="hidden"
                  id="aadhar"
                />
                <label htmlFor="aadhar" className="cursor-pointer">
                  <Upload className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                  <p className="text-sm text-gray-600">
                    {formData.aadharPhoto ? formData.aadharPhoto.name : "Click to upload Aadhar photo"}
                  </p>
                </label>
              </div>
            </div>

            <div>
              <Label>PAN Photo</Label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload('panPhoto', e.target.files?.[0] || null)}
                  className="hidden"
                  id="pan"
                />
                <label htmlFor="pan" className="cursor-pointer">
                  <Upload className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                  <p className="text-sm text-gray-600">
                    {formData.panPhoto ? formData.panPhoto.name : "Click to upload PAN photo"}
                  </p>
                </label>
              </div>
            </div>

            <Button type="submit" disabled={loading} className="w-full mt-6 bg-purple-500 hover:bg-purple-600 text-white">
              {loading ? "Submitting..." : "Submit Savings Account Application"}
            </Button>
          </form>
        </Card>
      </main>
    </div>
  );
};

export default SavingsAccountForm;