import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface UPIAccount {
  id: number;
  user_id: string;
  upi_id: string;
  name: string;
  mobile_number: string;
  is_active: boolean;
  created_at: string;
}

const UPIManagement = () => {
  const [upiAccounts, setUpiAccounts] = useState<UPIAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchUPIAccounts();
  }, []);

  const fetchUPIAccounts = async () => {
    try {
      const { data, error } = await supabase
        .from('user_upis')
        .select('*')
        .order('created_at', { ascending: false });

      if (data && !error) {
        setUpiAccounts(data);
      }
    } catch (error) {
      console.error('Error fetching UPI accounts:', error);
      toast.error('Failed to load UPI accounts');
    } finally {
      setLoading(false);
    }
  };

  const toggleUPIStatus = async (id: number, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('user_upis')
        .update({ is_active: !currentStatus })
        .eq('id', id);

      if (!error) {
        setUpiAccounts(prevAccounts => prevAccounts.map(account =>
          account.id === id ? { ...account, is_active: !currentStatus } : account
        ));
        toast.success(`UPI account ${!currentStatus ? 'activated' : 'deactivated'}`);
      } else {
        console.error('Supabase error updating UPI status:', error);
        toast.error(`Failed to update UPI status: ${error?.message || 'Unknown error'}`);
      }
    } catch (error: any) {
      console.error('Caught error updating UPI status:', error);
      toast.error(`Failed to update UPI status: ${error?.message || error.toString()}`);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>UPI Account Management</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="mb-4">
          <input
            type="text"
            placeholder="Search by UPI ID or Name"
            className="w-full p-2 border border-gray-300 rounded"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
        {loading ? (
          <div className="text-center py-4">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto"></div>
            <p className="text-sm text-muted-foreground mt-2">Loading UPI accounts...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2">User ID</th>
                  <th className="text-left py-2">UPI ID</th>
                  <th className="text-left py-2">Name</th>
                  <th className="text-left py-2">Mobile</th>
                  <th className="text-left py-2">Status</th>
                  <th className="text-left py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {upiAccounts.length > 0 ? (
                  upiAccounts
                    .filter(account => {
                      const term = searchTerm.toLowerCase();
                      return (
                        account.upi_id.toLowerCase().includes(term) ||
                        account.name.toLowerCase().includes(term)
                      );
                    })
                    .map(account => (
                      <tr key={account.id} className="border-b">
                        <td className="py-2">{account.user_id}</td>
                    <td className="py-2 whitespace-nowrap">{account.upi_id}</td>
                        <td className="py-2">{account.name}</td>
                        <td className="py-2">{account.mobile_number}</td>
                        <td className="py-2">
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-2 h-2 rounded-full ${
                                account.is_active ? "bg-green-500" : "bg-red-500"
                              }`}
                            ></span>
                            {account.is_active ? "Active" : "Inactive"}
                          </div>
                        </td>
                        <td className="py-2">
                          <Switch
                            checked={account.is_active}
                            onCheckedChange={() => toggleUPIStatus(account.id, account.is_active)}
                          />
                        </td>
                      </tr>
                    ))
                ) : (
                  <tr>
                    <td colSpan={6} className="text-center py-8">
                      <p className="text-sm text-muted-foreground">No UPI accounts found</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default UPIManagement;
