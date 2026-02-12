import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { format, parseISO, eachDayOfInterval, subDays } from 'date-fns';
import { getActivityType } from '@/lib/activity-types';

interface TrendEntry {
  date: string;
  care_score: number;
  activity_type?: string;
}

interface CareTrendChartProps {
  entries: TrendEntry[];
  className?: string;
}

export function CareTrendChart({ entries, className }: CareTrendChartProps) {
  // Create continuous data with interpolation for missing days
  const chartData = useMemo(() => {
    if (entries.length === 0) return [];
    
    // Get date range - last 30 days or from first entry
    const today = new Date();
    const thirtyDaysAgo = subDays(today, 30);
    const firstEntryDate = parseISO(entries[0].date);
    const startDate = firstEntryDate < thirtyDaysAgo ? thirtyDaysAgo : firstEntryDate;
    
    const allDays = eachDayOfInterval({ start: startDate, end: today });
    const entryMap = new Map(entries.map(e => [e.date, e]));
    
    let lastKnownScore = 0;
    
    return allDays.map(day => {
      const dateStr = format(day, 'yyyy-MM-dd');
      const entry = entryMap.get(dateStr);
      
      if (entry) {
        lastKnownScore = entry.care_score;
        return {
          date: dateStr,
          displayDate: format(day, 'MMM d'),
          care_score: entry.care_score,
          activity_type: entry.activity_type,
          hasData: true,
        };
      }
      
      // Interpolate missing days - decay by 0.85 each day
      lastKnownScore = lastKnownScore * 0.85;
      return {
        date: dateStr,
        displayDate: format(day, 'MMM d'),
        care_score: Math.max(0, lastKnownScore),
        activity_type: null,
        hasData: false,
      };
    });
  }, [entries]);

  if (entries.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-lg">CARE Score Trend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] flex items-center justify-center text-muted-foreground">
            <p>No data yet. Submit your first daily entry to see trends.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    
    const data = payload[0].payload;
    const activityInfo = data.activity_type ? getActivityType(data.activity_type) : null;
    
    return (
      <div className="bg-card border rounded-lg p-3 shadow-lg">
        <p className="font-medium">{label}</p>
        <p className="text-sm text-primary">
          CARE Score: <span className="font-bold">{Math.round(data.care_score)}</span>
        </p>
        {activityInfo && (
          <p className="text-sm text-muted-foreground">
            {activityInfo.icon} {activityInfo.label}
          </p>
        )}
        {!data.hasData && (
          <p className="text-xs text-muted-foreground italic">Projected value</p>
        )}
      </div>
    );
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-lg">CARE Score Trend</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 20, right: 20, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="careGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                </linearGradient>
              </defs>
              
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis 
                dataKey="displayDate" 
                tick={{ fontSize: 11 }}
                className="text-muted-foreground"
                interval="preserveStartEnd"
                tickMargin={8}
              />
              <YAxis 
                domain={[0, 100]} 
                tick={{ fontSize: 12 }}
                className="text-muted-foreground"
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              
              {/* Threshold lines */}
              <ReferenceLine 
                y={30} 
                stroke="hsl(145, 60%, 45%)" 
                strokeDasharray="5 5" 
                label={{ value: 'Green', position: 'right', fontSize: 10, fill: 'hsl(145, 60%, 45%)' }}
              />
              <ReferenceLine 
                y={60} 
                stroke="hsl(38, 90%, 50%)" 
                strokeDasharray="5 5" 
                label={{ value: 'Amber', position: 'right', fontSize: 10, fill: 'hsl(38, 90%, 50%)' }}
              />
              
              <Area
                type="monotone"
                dataKey="care_score"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                fill="url(#careGradient)"
                dot={(props: any) => {
                  const { cx, cy, payload } = props;
                  if (!payload.hasData) return null;
                  return (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={4}
                      fill="hsl(var(--primary))"
                      stroke="hsl(var(--background))"
                      strokeWidth={2}
                    />
                  );
                }}
                activeDot={{ r: 6, fill: 'hsl(var(--primary))' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}