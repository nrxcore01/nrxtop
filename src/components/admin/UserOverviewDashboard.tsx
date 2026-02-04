import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Edit, Save, X, ArrowLeft, Search } from "lucide-react";

interface UserData {
  user_id: string;
  username: string;
  user_number: string;
  mobile_number: string;
  usdt_balance: number;
  current_balance: number;
  bank_accounts: any[];
  upi_accounts?: any[];
  created_at: string;
}

export default function UserOverviewDashboard() {
  const [users, setUsers] = useState<UserData[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingUser, setEditingUser] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<UserData>>({});
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    // Filter users based on search term
    if (searchTerm.trim() === "") {
      setFilteredUsers(users);
    } else {
      const filtered = users.filter(user =>
        user.user_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.username.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredUsers(filtered);
    }
  }, [users, searchTerm]);

  const fetchUsers = async () => {
    try {
      setLoading(true);

      // Fetch user data
      const { data: userData, error: userError } = await supabase
        .from('user_data')
        .select('*')
        .order('created_at', { ascending: false });

      if (userError) throw userError;

      // Fetch user balances
      const { data: balanceData, error: balanceError } = await supabase
        .from('user_balances')
        .select('*');

      if (balanceError) throw balanceError;

          // Fetch bank accounts
          const { data: bankData, error: bankError } = await supabase
            .from('bank_accounts')
            .select('user_id, account_holder_name, account_number, bank_name, ifsc_code, is_active');
    
          if (bankError) throw bankError;
    
          // Fetch UPI accounts
          const { data: upiData, error: upiError } = await supabase
            .from('user_upis')
            .select('user_id, upi_id, name');
    
          if (upiError) throw upiError;

      // Combine data
      const combinedUsers = userData?.map(user => {
        const balance = balanceData?.find(b => b.user_id === user.user_id);
        const banks = bankData?.filter(b => b.user_id === user.user_id && b.is_active) || [];
        const upis = upiData?.filter(u => u.user_id === user.user_id) || [];

        return {
          ...user,
          usdt_balance: balance?.usdt_balance || 0,
          current_balance: balance?.current_balance || 0,
          bank_accounts: banks,
          upi_accounts: upis
        };
      }) || [];

      setUsers(combinedUsers);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error("Failed to load user data");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (user: UserData) => {
    setEditingUser(user.user_id);
    setEditForm({
      username: user.username,
      mobile_number: user.mobile_number,
      usdt_balance: user.usdt_balance,
      current_balance: user.current_balance
    });
  };

  const handleSave = async (userId: string) => {
    try {
      // Update user_data
      const { error: userError } = await supabase
        .from('user_data')
        .update({
          username: editForm.username,
          mobile_number: editForm.mobile_number
        })
        .eq('user_id', userId);

      if (userError) {
        console.error('User data update error:', userError);
        toast.error(`Failed to update user data: ${userError.message}`);
        return;
      }

      // Update user_balances - try update first, then insert if not exists
      const { error: balanceUpdateError } = await supabase
        .from('user_balances')
        .update({
          usdt_balance: editForm.usdt_balance || 0,
          current_balance: editForm.current_balance || 0,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', userId);

      if (balanceUpdateError) {
        // If update failed (no row exists), try insert
        const { error: balanceInsertError } = await supabase
          .from('user_balances')
          .insert({
            user_id: userId,
            usdt_balance: editForm.usdt_balance || 0,
            current_balance: editForm.current_balance || 0,
            updated_at: new Date().toISOString()
          });

        if (balanceInsertError) {
          console.error('Balance insert error:', balanceInsertError);
          toast.error(`Failed to update balance: ${balanceInsertError.message}`);
          return;
        }
      }

      toast.success("User updated successfully");
      setEditingUser(null);
      fetchUsers();
    } catch (error) {
      console.error('Error updating user:', error);
      toast.error("Failed to update user");
    }
  };

  const handleCancel = () => {
    setEditingUser(null);
    setEditForm({});
  };

  const formatINR = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="w-full h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading user data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-screen bg-white p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">User Overview Dashboard</h1>
          <p className="text-gray-600 mt-2">Comprehensive view of all users and their information</p>
        </div>
        <Button
          variant="outline"
          onClick={() => window.history.back()}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Admin
        </Button>
      </div>

      <div className="mb-4">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            type="text"
            placeholder="Search by User ID or Username..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-lg overflow-hidden h-[calc(100vh-120px)]">
        <div className="overflow-auto h-full">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-20">ID</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Username</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mobile</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-48">Bank Account</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-32">UPI ID</th>
                <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider w-24">USDT Balance</th>
                <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider w-28">INR Balance</th>
                <th className="px-6 py-4 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-24">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredUsers.map((user) => (
                <tr key={user.user_id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.user_number}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {editingUser === user.user_id ? (
                      <Input
                        value={editForm.username || ''}
                        onChange={(e) => setEditForm(prev => ({ ...prev, username: e.target.value }))}
                        className="h-8 text-sm"
                      />
                    ) : (
                      <span className="text-sm text-gray-900">{user.username}</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {editingUser === user.user_id ? (
                      <Input
                        value={editForm.mobile_number || ''}
                        onChange={(e) => setEditForm(prev => ({ ...prev, mobile_number: e.target.value }))}
                        className="h-8 text-sm"
                      />
                    ) : (
                      <span className="text-sm text-gray-900">{user.mobile_number}</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {user.bank_accounts.length > 0 ? (
                      <div className="text-sm">
                        <div className="font-medium text-gray-900">{user.bank_accounts[0].account_holder_name}</div>
                        <div className="text-gray-500">{user.bank_accounts[0].bank_name}</div>
                        <div className="text-gray-500 font-mono">{user.bank_accounts[0].account_number}</div>
                      </div>
                    ) : (
                      <span className="text-sm text-gray-500 italic">No bank account</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {user.upi_accounts && user.upi_accounts.length > 0 ? (
                      <div className="text-sm">
                        <div className="font-medium text-gray-900">{user.upi_accounts[0].name}</div>
                        <div className="text-gray-500 font-mono">{user.upi_accounts[0].upi_id}</div>
                      </div>
                    ) : (
                      <span className="text-sm text-gray-500 italic">No UPI</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    {editingUser === user.user_id ? (
                      <Input
                        type="number"
                        value={editForm.usdt_balance || 0}
                        onChange={(e) => setEditForm(prev => ({ ...prev, usdt_balance: parseFloat(e.target.value) || 0 }))}
                        className="h-8 w-24 text-sm text-right"
                      />
                    ) : (
                      <span className="text-sm font-medium text-gray-900">{user.usdt_balance.toFixed(2)}</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    {editingUser === user.user_id ? (
                      <Input
                        type="number"
                        value={editForm.current_balance || 0}
                        onChange={(e) => setEditForm(prev => ({ ...prev, current_balance: parseFloat(e.target.value) || 0 }))}
                        className="h-8 w-28 text-sm text-right"
                      />
                    ) : (
                      <span className="text-sm font-medium text-gray-900">{formatINR(user.current_balance)}</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    {editingUser === user.user_id ? (
                      <div className="flex gap-2 justify-center">
                        <Button size="sm" onClick={() => handleSave(user.user_id)} className="h-8 px-2">
                          <Save className="h-4 w-4 mr-1" />
                          Save
                        </Button>
                        <Button size="sm" variant="outline" onClick={handleCancel} className="h-8 px-2">
                          <X className="h-4 w-4 mr-1" />
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <Button size="sm" onClick={() => handleEdit(user)} className="h-8 px-3">
                        <Edit className="h-4 w-4 mr-1" />
                        Edit
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}