import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Users, DollarSign, Search, Edit, Save, X } from "lucide-react";

interface TeamStats {
  user_id: string;
  team_members: number;
  total_earned: number;
  today_commission?: number;
  yesterday_commission?: number;
  user_email?: string;
  username?: string;
}

export function TeamManagement() {
  const [teamStats, setTeamStats] = useState<TeamStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [editingUser, setEditingUser] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    team_members: 0,
    total_earned: 0,
    today_commission: 0,
    yesterday_commission: 0
  });

  const fetchTeamStats = async () => {
    try {
      setLoading(true);

      // Fetch data from the refers table
      const { data, error } = await (supabase as any)
        .from('refers')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching refers data:', error);
        throw error;
      }

      if (data) {
        // Format data for display
        const formattedData = data.map(item => ({
          user_id: item.user_id,
          username: item.username,
          team_members: item.team_members,
          total_earned: item.earned,
          today_commission: item.today_commission || 0,
          yesterday_commission: item.yesterday_commission || 0,
          created_at: item.created_at
        }));
        setTeamStats(formattedData);
      } else {
        setTeamStats([]);
      }
    } catch (error) {
      console.error('Error fetching refers data:', error);
      toast.error("Failed to fetch referral data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeamStats();
  }, []);

  const handleEdit = (user: TeamStats) => {
    setEditingUser(user.user_id);
    setEditForm({
      team_members: user.team_members,
      total_earned: user.total_earned,
      today_commission: user.today_commission || 0,
      yesterday_commission: user.yesterday_commission || 0
    });
  };

  const handleSave = async () => {
    if (!editingUser) return;

    try {
      const { error } = await (supabase as any)
        .from('refers')
        .update({
          team_members: editForm.team_members,
          earned: editForm.total_earned,
          today_commission: editForm.today_commission,
          yesterday_commission: editForm.yesterday_commission
        })
        .eq('user_id', editingUser);

      if (error) throw error;

      toast.success("Team statistics updated successfully");
      setEditingUser(null);
      fetchTeamStats();
    } catch (error) {
      console.error('Error updating refers data:', error);
      toast.error("Failed to update team statistics");
    }
  };

  const handleCancel = () => {
    setEditingUser(null);
  };

  const filteredStats = teamStats.filter(stat =>
    stat.user_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    stat.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    stat.user_id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Team Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search by email, username, or user ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="space-y-4">
            {filteredStats.map((stat) => (
              <Card key={stat.user_id} className="p-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="font-medium">
                      {stat.username || 'Unknown User'}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {stat.user_email}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      ID: {stat.user_id}
                    </p>
                  </div>

                  {editingUser === stat.user_id ? (
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        onClick={handleSave}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <Save className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={handleCancel}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEdit(stat)}
                    >
                      <Edit className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-4 mt-4">
                  <div>
                    <Label className="text-sm font-medium">Team Members</Label>
                    {editingUser === stat.user_id ? (
                      <Input
                        type="number"
                        value={editForm.team_members}
                        onChange={(e) => setEditForm(prev => ({
                          ...prev,
                          team_members: parseInt(e.target.value) || 0
                        }))}
                        className="mt-1"
                      />
                    ) : (
                      <p className="text-2xl font-bold text-blue-600 mt-1">
                        {stat.team_members}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label className="text-sm font-medium">Total Earned</Label>
                    {editingUser === stat.user_id ? (
                      <Input
                        type="number"
                        step="0.01"
                        value={editForm.total_earned}
                        onChange={(e) => setEditForm(prev => ({
                          ...prev,
                          total_earned: parseFloat(e.target.value) || 0
                        }))}
                        className="mt-1"
                      />
                    ) : (
                      <p className="text-2xl font-bold text-green-600 mt-1">
                        ₹{stat.total_earned.toLocaleString()}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label className="text-sm font-medium">Today Commission</Label>
                    {editingUser === stat.user_id ? (
                      <Input
                        type="number"
                        step="0.01"
                        value={editForm.today_commission}
                        onChange={(e) => setEditForm(prev => ({
                          ...prev,
                          today_commission: parseFloat(e.target.value) || 0
                        }))}
                        className="mt-1"
                      />
                    ) : (
                      <p className="text-2xl font-bold text-orange-600 mt-1">
                        ₹{stat.today_commission?.toFixed(2) || "0.00"}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label className="text-sm font-medium">Yesterday Commission</Label>
                    {editingUser === stat.user_id ? (
                      <Input
                        type="number"
                        step="0.01"
                        value={editForm.yesterday_commission}
                        onChange={(e) => setEditForm(prev => ({
                          ...prev,
                          yesterday_commission: parseFloat(e.target.value) || 0
                        }))}
                        className="mt-1"
                      />
                    ) : (
                      <p className="text-2xl font-bold text-orange-600 mt-1">
                        ₹{stat.yesterday_commission?.toFixed(2) || "0.00"}
                      </p>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {filteredStats.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No team statistics found
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
