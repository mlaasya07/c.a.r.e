import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ProfileDropdown } from '@/components/ProfileDropdown';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Heart, ArrowLeft, Trophy, Medal, Award, Flame, TrendingUp } from 'lucide-react';

interface LeaderboardEntry {
  id: string;
  user_id: string;
  display_name: string;
  care_score: number;
  streak_days: number;
  bonus_points: number;
  total_points: number;
  updated_at: string;
}

export default function Leaderboard() {
  const { user } = useAuth();
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [userRank, setUserRank] = useState<number | null>(null);

  useEffect(() => {
    fetchLeaderboard();
  }, [user]);

  const fetchLeaderboard = async () => {
    setLoading(true);
    
    const { data, error } = await supabase
      .from('leaderboard')
      .select('*')
      .order('total_points', { ascending: false })
      .limit(100);

    if (error) {
      console.error('Error fetching leaderboard:', error);
    } else {
      setEntries(data || []);
      
      // Find user's rank
      if (user) {
        const rank = data?.findIndex(e => e.user_id === user.id);
        setUserRank(rank !== undefined && rank >= 0 ? rank + 1 : null);
      }
    }
    
    setLoading(false);
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="h-5 w-5 text-primary" />;
      case 2:
        return <Medal className="h-5 w-5 text-muted-foreground" />;
      case 3:
        return <Award className="h-5 w-5 text-primary/70" />;
      default:
        return <span className="text-sm font-medium text-muted-foreground w-5 text-center">{rank}</span>;
    }
  };

  const getStreakBadge = (days: number) => {
    if (days >= 30) return <Badge className="bg-destructive text-destructive-foreground">🔥 {days} days</Badge>;
    if (days >= 14) return <Badge className="bg-primary text-primary-foreground">🔥 {days} days</Badge>;
    if (days >= 7) return <Badge variant="secondary"><Flame className="h-3 w-3 mr-1" />{days} days</Badge>;
    if (days >= 3) return <Badge variant="outline">{days} day streak</Badge>;
    return null;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/dashboard" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Link>
            <div className="flex items-center gap-2">
              <Heart className="h-6 w-6 text-primary" />
              <span className="font-semibold text-lg">c.a.r.e</span>
            </div>
          </div>
          <ProfileDropdown />
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-3xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
            <Trophy className="h-8 w-8 text-primary" />
            Leaderboard
          </h1>
          <p className="text-muted-foreground">
            Top recovery champions. Updated daily with bonus points for streaks!
          </p>
        </div>

        {/* Scoring Explanation */}
        <Card className="mb-6 bg-primary/5 border-primary/20">
          <CardContent className="pt-6">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              How Points Work
            </h3>
            <div className="grid gap-2 text-sm text-muted-foreground">
              <p>• <strong>Base Score:</strong> (100 - c.a.r.e score) — lower burden = more points</p>
              <p>• <strong>Streak Bonus:</strong> +2 points per consecutive day logged</p>
              <p>• <strong>Leaderboard Bonus:</strong> Extra points for staying in top 10</p>
            </div>
          </CardContent>
        </Card>

        {/* User's Rank Card */}
        {user && userRank && (
          <Card className="mb-6 border-primary">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Your Rank</p>
                  <p className="text-3xl font-bold">#{userRank}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Total Points</p>
                  <p className="text-3xl font-bold text-primary">
                    {entries.find(e => e.user_id === user.id)?.total_points?.toFixed(0) || '—'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Leaderboard List */}
        <Card>
          <CardHeader>
            <CardTitle>Top 100</CardTitle>
            <CardDescription>
              Rankings based on recovery performance and consistency
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {[...Array(10)].map((_, i) => (
                  <Skeleton key={i} className="h-14 w-full" />
                ))}
              </div>
            ) : entries.length === 0 ? (
              <div className="text-center py-12">
                <Trophy className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No entries yet!</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Start logging your daily recovery to appear on the leaderboard.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {entries.map((entry, index) => {
                  const rank = index + 1;
                  const isCurrentUser = user?.id === entry.user_id;
                  
                  return (
                    <div 
                      key={entry.id}
                      className={`flex items-center gap-4 p-3 rounded-lg transition-colors ${
                        isCurrentUser 
                          ? 'bg-primary/10 border border-primary/30' 
                          : rank <= 3 
                            ? 'bg-muted/50' 
                            : 'hover:bg-muted/30'
                      }`}
                    >
                      <div className="w-8 flex justify-center">
                        {getRankIcon(rank)}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium truncate">
                            {entry.display_name}
                            {isCurrentUser && <span className="text-primary ml-1">(You)</span>}
                          </span>
                          {getStreakBadge(entry.streak_days)}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          c.a.r.e score: {entry.care_score.toFixed(1)}
                        </p>
                      </div>
                      
                      <div className="text-right">
                        <p className="font-bold text-lg">{entry.total_points.toFixed(0)}</p>
                        <p className="text-xs text-muted-foreground">points</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
