import { Link } from 'react-router-dom';
import { ProfileDropdown } from '@/components/ProfileDropdown';
import { CareScoreCard } from '@/components/CareScoreCard';
import { CareTrendChart } from '@/components/CareTrendChart';
import { DailyInputForm } from '@/components/DailyInputForm';
import { RecoveryTips } from '@/components/RecoveryTips';
import { WeeklySummary } from '@/components/WeeklySummary';
import { AIInsights } from '@/components/AIInsights';
import { RiskPrediction } from '@/components/RiskPrediction';
import { useCareData } from '@/hooks/useCareData';
import { useLeaderboard } from '@/hooks/useLeaderboard';
import { Heart, Trophy, Radio } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';

export default function Dashboard() {
  const { entries, loading, todayEntry, latestCareScore, submitDailyEntry } = useCareData();
  const { updateLeaderboardEntry } = useLeaderboard();

  // Calculate streak for leaderboard
  const calculateStreak = () => {
    if (!entries.length) return 0;
    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    for (let i = 0; i < entries.length; i++) {
      const entryDate = new Date(entries[i].date);
      entryDate.setHours(0, 0, 0, 0);
      
      const expectedDate = new Date(today);
      expectedDate.setDate(expectedDate.getDate() - i);
      
      if (entryDate.getTime() === expectedDate.getTime()) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  };

  // Update leaderboard when entries change
  const handleSubmitWithLeaderboard = async (data: Parameters<typeof submitDailyEntry>[0]): Promise<{ error: Error | null }> => {
    const result = await submitDailyEntry(data);
    if (!result.error) {
      const streak = calculateStreak() + (todayEntry ? 0 : 1);
      await updateLeaderboardEntry(latestCareScore, streak);
    }
    return result;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="h-6 w-6 text-primary" />
            <span className="font-semibold text-lg">c.a.r.e</span>
          </div>
          <div className="flex items-center gap-2 md:gap-4">
            <Link to="/leaderboard">
              <Button variant="ghost" size="icon" title="Leaderboard">
                <Trophy className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/simulation">
              <Button variant="outline" size="sm" className="flex items-center gap-2">
                <Radio className="h-4 w-4" />
                <span className="hidden sm:inline">Simulation</span>
              </Button>
            </Link>
            <ProfileDropdown />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Recovery Dashboard</h1>
          <p className="text-muted-foreground">
            Track your cumulative recovery burden and make informed decisions about your activity.
          </p>
        </div>

        {loading ? (
          <div className="space-y-6">
            <Skeleton className="h-[200px] w-full" />
            <div className="grid gap-6 lg:grid-cols-3">
              <Skeleton className="h-[400px] lg:col-span-2" />
              <Skeleton className="h-[400px]" />
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* CARE Score Card */}
            <CareScoreCard score={latestCareScore} />

            {/* Chart and Input Form */}
            <div className="grid gap-6 lg:grid-cols-3">
              <CareTrendChart 
                entries={entries} 
                className="lg:col-span-2" 
              />
              <DailyInputForm 
                onSubmit={handleSubmitWithLeaderboard}
                existingEntry={todayEntry}
              />
            </div>

            {/* Risk Prediction and AI Insights */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              <RiskPrediction
                currentScore={latestCareScore}
                entries={entries}
                className="lg:col-span-1"
              />
              <AIInsights 
                entries={entries}
                currentScore={latestCareScore}
                className="lg:col-span-1"
              />
              <WeeklySummary 
                entries={entries}
                className="lg:col-span-1"
              />
            </div>

            {/* Recovery Tips */}
            <div className="grid gap-6 md:grid-cols-1">
              <RecoveryTips 
                careScore={latestCareScore}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}