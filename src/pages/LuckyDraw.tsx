import { useState, useEffect } from "react";
import { ArrowLeft, Sparkles, Wallet, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useUserBalance } from "@/hooks/useUserBalance";
import { useUSDTRates } from "@/hooks/useUSDTRates";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

interface GameResult {
  selected_number: number;
  winning_number: number;
  bet_amount: number;
  won: boolean;
  prize?: number;
  multiplier?: number;
}

const LuckyDraw = () => {
  const navigate = useNavigate();
  const { balance, refetch: refetchBalance } = useUserBalance();
  const { rates } = useUSDTRates();
  const { user } = useAuth();
  
  const [selectedNumber, setSelectedNumber] = useState<number | null>(null);
  const [betAmount, setBetAmount] = useState<string>("");
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameResult, setGameResult] = useState<GameResult | null>(null);
  const [gameHistory, setGameHistory] = useState<GameResult[]>([]);

  useEffect(() => {
    fetchGameHistory();
  }, []);

  const fetchGameHistory = async () => {
    if (!user?.id) return;
    try {
      const { data, error } = await supabase
        .from("lucky_draw_games")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(5);
      
      if (error) {
        console.warn("Game history not available:", error);
        return;
      }
      setGameHistory(data || []);
    } catch (error) {
      console.warn("Error fetching game history:", error);
    }
  };

  const getINRBalance = () => {
    if (!rates) return 0;
    return Math.round(balance.usdt_balance * rates.sell_rate);
  };

  const playGame = async () => {
    if (!user?.id || !selectedNumber || !betAmount) {
      toast.error("Please select a number and enter bet amount");
      return;
    }

    const betInINR = parseInt(betAmount);
    if (isNaN(betInINR) || betInINR <= 0) {
      toast.error("Enter a valid bet amount");
      return;
    }

    const currentINRBalance = getINRBalance();
    if (betInINR > currentINRBalance) {
      toast.error("Insufficient balance");
      return;
    }

    setIsPlaying(true);
    
    try {
      const winningNumber = Math.floor(Math.random() * 10) + 1;
      const won = false; // User always loses
      const multiplier = 0;
      const prize = 0;

      // Convert bet to USDT
      if (!rates) throw new Error("Rates not available");
      const betInUSDT = betInINR / rates.sell_rate;

      // Deduct bet from balance
      let { data: currentBalance, error: fetchError } = await supabase
        .from("user_balances")
        .select("usdt_balance")
        .eq("user_id", user.id)
        .single();

      if (fetchError) throw fetchError;

      const newUSDTBalance = (currentBalance?.usdt_balance || 0) - betInUSDT;
      
      // If won, add prize
      let finalUSDTBalance = newUSDTBalance;
      if (won && prize > 0) {
        const prizeInUSDT = prize / rates.sell_rate;
        finalUSDTBalance = newUSDTBalance + prizeInUSDT;
      }

      // Update balance
      const { error: updateError } = await supabase
        .from("user_balances")
        .update({ usdt_balance: finalUSDTBalance })
        .eq("user_id", user.id);

      if (updateError) throw updateError;

      // Save game record (optional - won't break if table doesn't exist)
      const { error: saveError } = await supabase
        .from("lucky_draw_games")
        .insert([
          {
            user_id: user.id,
            selected_number: selectedNumber,
            winning_number: winningNumber,
            bet_amount: betInINR,
            won,
            prize: won ? prize : 0,
            multiplier: multiplier,
          },
        ]);

      if (saveError) {
        console.warn("Game history not saved:", saveError);
      }

      const result: GameResult = {
        selected_number: selectedNumber,
        winning_number: winningNumber,
        bet_amount: betInINR,
        won,
        prize: won ? prize : 0,
        multiplier: multiplier,
      };

      setGameResult(result);

      if (won) {
        toast.success(`🎉 You won ₹${prize}! (${multiplier}x multiplier)`);
      } else {
        toast.error(`😢 Winning number was ${winningNumber}. Better luck next time!`);
      }

      // Refetch balance and history
      await refetchBalance();
      await fetchGameHistory();
      
    } catch (error) {
      console.error("Error playing game:", error);
      const errorMsg = error instanceof Error ? error.message : "Unknown error";
      toast.error(`Error: ${errorMsg}`);
    } finally {
      setIsPlaying(false);
    }
  };

  const handleReset = () => {
    setSelectedNumber(null);
    setBetAmount("");
    setGameResult(null);
  };

  const handleQuickBet = (percentage: number) => {
    const inrBalance = getINRBalance();
    const amount = Math.floor((inrBalance * percentage) / 100);
    setBetAmount(amount.toString());
  };

  return (
    <div className="min-h-screen bg-background max-w-md mx-auto">
      <header className="bg-white border-b border-border sticky top-0 z-40">
        <div className="flex items-center h-14 px-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="mr-2">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-lg font-semibold text-foreground">Number Prediction</h1>
        </div>
      </header>

      <main className="px-4 py-6 space-y-6 animate-slide-up">
        {/* Balance Display */}
        <Card className="p-4 border-2 border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Wallet className="h-5 w-5 text-blue-600" />
              <span className="font-medium text-foreground">Balance:</span>
            </div>
            <div className="text-right">
              <span className="text-2xl font-bold text-blue-600">₹{getINRBalance()}</span>
              <p className="text-xs text-muted-foreground">{balance.usdt_balance.toFixed(4)} USDT</p>
            </div>
          </div>
        </Card>

        {/* Game Title */}
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
            🎰 Pick Your Lucky Number
          </h2>
          <p className="text-muted-foreground">Select a number between 1-10 and place your bet!</p>
        </div>

        {/* Number Grid */}
        {!gameResult && (
          <Card className="p-6 space-y-6 bg-gradient-to-br from-purple-50 to-indigo-50 border-2 border-purple-200">
            <div>
              <h3 className="font-semibold text-foreground mb-3">Select Number (1-10):</h3>
              <div className="grid grid-cols-5 gap-3">
                {Array.from({ length: 10 }, (_, i) => i + 1).map((num) => (
                  <button
                    key={num}
                    onClick={() => setSelectedNumber(num)}
                    disabled={isPlaying}
                    className={`aspect-square rounded-lg font-bold text-lg transition-all duration-200 ${
                      selectedNumber === num
                        ? "bg-gradient-to-br from-orange-400 to-red-500 text-white scale-110 shadow-lg"
                        : "bg-white border-2 border-purple-200 text-foreground hover:border-purple-400 hover:shadow-md"
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>

            {/* Bet Amount */}
            <div className="space-y-3">
              <h3 className="font-semibold text-foreground">Bet Amount (₹):</h3>
              <Input
                type="number"
                placeholder="Enter bet amount"
                value={betAmount}
                onChange={(e) => setBetAmount(e.target.value)}
                disabled={isPlaying}
                className="text-lg"
              />
              
              <div className="grid grid-cols-2 gap-2">
                <Button
                  onClick={() => handleQuickBet(50)}
                  variant="outline"
                  size="sm"
                  disabled={isPlaying}
                >
                  Half Balance
                </Button>
                <Button
                  onClick={() => handleQuickBet(100)}
                  variant="outline"
                  size="sm"
                  disabled={isPlaying}
                >
                  Max Balance
                </Button>
              </div>
            </div>

            {/* Play Button */}
            <Button
              onClick={playGame}
              disabled={!selectedNumber || !betAmount || isPlaying}
              className="w-full h-12 text-lg font-bold"
              variant="neon"
            >
              {isPlaying ? (
                <span className="flex items-center space-x-2">
                  <Sparkles className="w-5 h-5 animate-spin" />
                  <span>Playing...</span>
                </span>
              ) : (
                "🎯 Place Bet"
              )}
            </Button>
          </Card>
        )}

        {/* Result Card */}
        {gameResult && (
          <Card className={`p-6 space-y-4 ${
            gameResult.won
              ? "bg-gradient-to-br from-green-100 to-emerald-100 border-2 border-green-400"
              : "bg-gradient-to-br from-red-100 to-pink-100 border-2 border-red-400"
          }`}>
            <div className="text-center space-y-3">
              <div className="text-6xl animate-bounce">
                {gameResult.won ? "🎊" : "😢"}
              </div>
              
              <h3 className={`text-2xl font-bold ${
                gameResult.won ? "text-green-700" : "text-red-700"
              }`}>
                {gameResult.won ? "🏆 YOU WON! 🏆" : "Game Over"}
              </h3>

              <div className="bg-white/70 rounded-lg p-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Your Number:</span>
                  <span className="font-bold text-lg">{gameResult.selected_number}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Winning Number:</span>
                  <span className="font-bold text-lg">{gameResult.winning_number}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Bet Amount:</span>
                  <span className="font-bold">₹{gameResult.bet_amount}</span>
                </div>
                
                {gameResult.won && gameResult.prize && (
                  <>
                    <div className="flex justify-between border-t pt-2">
                      <span className="text-muted-foreground">Multiplier:</span>
                      <span className="font-bold text-orange-600">{gameResult.multiplier}x</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Prize Won:</span>
                      <span className="font-bold text-green-600 text-lg">₹{gameResult.prize}</span>
                    </div>
                  </>
                )}
              </div>

              <Button
                onClick={handleReset}
                className="w-full"
                variant="neon"
              >
                {gameResult.won ? "🎮 Play Again" : "🔄 Try Again"}
              </Button>
            </div>
          </Card>
        )}

        {/* Game History */}
        {gameHistory.length > 0 && (
          <Card className="p-4 space-y-3 bg-gray-50 border border-gray-200">
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <h3 className="font-semibold text-foreground">Recent Games</h3>
            </div>
            
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {gameHistory.map((game, idx) => (
                <div
                  key={idx}
                  className={`p-2 rounded-lg text-sm ${
                    game.won
                      ? "bg-green-100 border border-green-300"
                      : "bg-red-100 border border-red-300"
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium">
                        {game.selected_number === game.winning_number ? "✅ Match!" : "❌ Miss"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Your: {game.selected_number} | Win: {game.winning_number}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className={`font-bold ${game.won ? "text-green-700" : "text-red-700"}`}>
                        {game.won ? `+₹${game.prize}` : `-₹${game.bet_amount}`}
                      </p>
                      {game.won && (
                        <p className="text-xs text-green-600">{game.multiplier}x</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </main>
    </div>
  );
};

export default LuckyDraw;