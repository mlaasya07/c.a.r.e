import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  startOfWeek, 
  endOfWeek, 
  format, 
  parseISO, 
  subWeeks,
  isWithinInterval 
} from 'date-fns';
import { TrendingUp, TrendingDown, Minus, Calendar } from 'lucide-react';
import { getRiskZone, getRiskZoneLabel } from '@/lib/care-engine';
import { getActivityType } from '@/lib/activity-types';

interface DailyEntry {
  date: string;
  care_score: number;
  daily_burden: number;
  activity_load: number;
  sleep_score: number;
  fatigue_level: number;
  stress_level: number;
  activity_type?: string;
}

interface WeeklySummaryProps {
  entries: DailyEntry[];
  className?: string;
}

interface WeekData {
  weekStart: Date;
  weekEnd: Date;
  avgCareScore: number;
  avgBurden: number;
  avgSleep: number;
  entriesCount: number;
  topActivity: string;
}

export function WeeklySummary({ entries, className }: WeeklySummaryProps) {
  const weeklyData = useMemo(() => {
    const weeks: WeekData[] = [];
    const today = new Date();
    
    // Calculate last 4 weeks
    for (let i = 0; i < 4; i++) {
      const weekStart = startOfWeek(subWeeks(today, i), { weekStartsOn: 1 });
      const weekEnd = endOfWeek(subWeeks(today, i), { weekStartsOn: 1 });
      
      const weekEntries = entries.filter(entry => {
        const entryDate = parseISO(entry.date);
        return isWithinInterval(entryDate, { start: weekStart, end: weekEnd });
      });
      
      if (weekEntries.length > 0) {
        const avgCareScore = weekEntries.reduce((sum, e) => sum + e.care_score, 0) / weekEntries.length;
        const avgBurden = weekEntries.reduce((sum, e) => sum + e.daily_burden, 0) / weekEntries.length;
        const avgSleep = weekEntries.reduce((sum, e) => sum + e.sleep_score, 0) / weekEntries.length;
        
        // Find most common activity type
        const activityCounts: Record<string, number> = {};
        weekEntries.forEach(e => {
          const type = e.activity_type || 'general';
          activityCounts[type] = (activityCounts[type] || 0) + 1;
        });
        const topActivity = Object.entries(activityCounts)
          .sort((a, b) => b[1] - a[1])[0]?.[0] || 'general';
        
        weeks.push({
          weekStart,
          weekEnd,
          avgCareScore,
          avgBurden,
          avgSleep,
          entriesCount: weekEntries.length,
          topActivity,
        });
      }
    }
    
    return weeks;
  }, [entries]);

  if (weeklyData.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            Weekly Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">
            No weekly data yet. Keep logging daily entries to see weekly trends.
          </p>
        </CardContent>
      </Card>
    );
  }

  const currentWeek = weeklyData[0];
  const previousWeek = weeklyData[1];
  
  const scoreTrend = previousWeek 
    ? currentWeek.avgCareScore - previousWeek.avgCareScore 
    : 0;

  const TrendIcon = scoreTrend > 2 
    ? TrendingUp 
    : scoreTrend < -2 
      ? TrendingDown 
      : Minus;

  const trendColor = scoreTrend > 2 
    ? 'text-[hsl(var(--care-red))]' 
    : scoreTrend < -2 
      ? 'text-[hsl(var(--care-green))]' 
      : 'text-muted-foreground';

  const riskZone = getRiskZone(currentWeek.avgCareScore);
  const zoneColors = {
    green: 'bg-[hsl(var(--care-green))]/10 text-[hsl(var(--care-green))] border-[hsl(var(--care-green))]/30',
    amber: 'bg-[hsl(var(--care-amber))]/10 text-[hsl(var(--care-amber))] border-[hsl(var(--care-amber))]/30',
    red: 'bg-[hsl(var(--care-red))]/10 text-[hsl(var(--care-red))] border-[hsl(var(--care-red))]/30',
  };

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Calendar className="h-5 w-5 text-primary" />
          Weekly Summary
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current Week Stats */}
        <div className="p-4 rounded-lg bg-muted/50">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-muted-foreground">
              {format(currentWeek.weekStart, 'MMM d')} - {format(currentWeek.weekEnd, 'MMM d')}
            </span>
            <Badge variant="outline" className={zoneColors[riskZone]}>
              {getRiskZoneLabel(riskZone)}
            </Badge>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-2xl font-bold">{Math.round(currentWeek.avgCareScore)}</p>
              <p className="text-xs text-muted-foreground">Avg CARE Score</p>
            </div>
            <div className="flex items-center gap-2">
              <TrendIcon className={`h-5 w-5 ${trendColor}`} />
              <div>
                <p className={`text-sm font-medium ${trendColor}`}>
                  {scoreTrend > 0 ? '+' : ''}{scoreTrend.toFixed(1)}
                </p>
                <p className="text-xs text-muted-foreground">vs last week</p>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t">
            <div className="text-center">
              <p className="text-sm font-medium">{currentWeek.avgBurden.toFixed(1)}</p>
              <p className="text-xs text-muted-foreground">Avg Burden</p>
            </div>
            <div className="text-center">
              <p className="text-sm font-medium">{currentWeek.avgSleep.toFixed(1)}</p>
              <p className="text-xs text-muted-foreground">Avg Sleep</p>
            </div>
            <div className="text-center">
              <p className="text-sm font-medium">{getActivityType(currentWeek.topActivity).icon}</p>
              <p className="text-xs text-muted-foreground">Top Activity</p>
            </div>
          </div>
        </div>

        {/* Previous Weeks Mini View */}
        {weeklyData.slice(1).map((week, index) => (
          <div 
            key={index}
            className="flex items-center justify-between p-3 rounded-lg border"
          >
            <span className="text-sm text-muted-foreground">
              {format(week.weekStart, 'MMM d')} - {format(week.weekEnd, 'MMM d')}
            </span>
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium">
                {Math.round(week.avgCareScore)}
              </span>
              <Badge 
                variant="outline" 
                className={zoneColors[getRiskZone(week.avgCareScore)]}
              >
                {week.entriesCount} days
              </Badge>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
