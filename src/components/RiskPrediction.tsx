import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { predictCareScores, generateTrendAlert, PredictionPoint, TrendAlert } from '@/lib/care-predictor';
import { TrendingUp, TrendingDown, Minus, AlertTriangle, ShieldCheck, AlertCircle } from 'lucide-react';

interface RiskPredictionProps {
  currentScore: number;
  entries: { daily_burden: number; care_score: number; date: string }[];
  className?: string;
}

export function RiskPrediction({ currentScore, entries, className }: RiskPredictionProps) {
  const { predictions, alert } = useMemo(() => {
    const recentBurdens = entries.slice(-7).map(e => e.daily_burden);
    const preds = predictCareScores(currentScore, recentBurdens, 5);
    const al = generateTrendAlert(currentScore, preds);
    return { predictions: preds, alert: al };
  }, [currentScore, entries]);

  if (entries.length < 2) {
    return (
      <Card className={className}>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Risk Forecast
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">
            Log at least 2 days of data to see risk predictions.
          </p>
        </CardContent>
      </Card>
    );
  }

  const getZoneColor = (zone: string) => {
    switch (zone) {
      case 'green': return 'hsl(var(--care-green))';
      case 'amber': return 'hsl(var(--care-amber))';
      case 'red': return 'hsl(var(--care-red))';
      default: return 'hsl(var(--primary))';
    }
  };

  const getAlertIcon = (alert: TrendAlert) => {
    switch (alert.severity) {
      case 'critical': return <AlertTriangle className="h-4 w-4 text-[hsl(var(--care-red))]" />;
      case 'warning': return <AlertCircle className="h-4 w-4 text-[hsl(var(--care-amber))]" />;
      default: return <ShieldCheck className="h-4 w-4 text-[hsl(var(--care-green))]" />;
    }
  };

  const getAlertBadge = (alert: TrendAlert) => {
    switch (alert.type) {
      case 'rising': return <Badge variant="destructive" className="text-xs">Rising</Badge>;
      case 'improving': return <Badge className="text-xs bg-[hsl(var(--care-green))] text-[hsl(var(--care-green-foreground))]">Improving</Badge>;
      default: return <Badge variant="secondary" className="text-xs">Stable</Badge>;
    }
  };

  const getTrendIcon = (alert: TrendAlert) => {
    switch (alert.type) {
      case 'rising': return <TrendingUp className="h-4 w-4 text-[hsl(var(--care-red))]" />;
      case 'improving': return <TrendingDown className="h-4 w-4 text-[hsl(var(--care-green))]" />;
      default: return <Minus className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload?.length) return null;
    const data = payload[0].payload as PredictionPoint;
    return (
      <div className="bg-card border rounded-lg p-2 shadow-lg text-sm">
        <p className="font-medium">{data.label}</p>
        <p style={{ color: getZoneColor(data.zone) }}>
          Predicted: <span className="font-bold">{Math.round(data.predictedScore)}</span>
        </p>
        <p className="text-xs text-muted-foreground capitalize">{data.zone} zone</p>
      </div>
    );
  };

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Risk Forecast
          </CardTitle>
          {alert && getAlertBadge(alert)}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Mini forecast chart */}
        <div className="h-[120px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={predictions} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="forecastGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="label" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine y={30} stroke="hsl(var(--care-green))" strokeDasharray="3 3" strokeOpacity={0.5} />
              <ReferenceLine y={60} stroke="hsl(var(--care-amber))" strokeDasharray="3 3" strokeOpacity={0.5} />
              <Area
                type="monotone"
                dataKey="predictedScore"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                fill="url(#forecastGradient)"
                dot={(props: any) => {
                  const { cx, cy, payload } = props;
                  return (
                    <circle
                      key={payload.day}
                      cx={cx}
                      cy={cy}
                      r={3}
                      fill={getZoneColor(payload.zone)}
                      stroke="hsl(var(--background))"
                      strokeWidth={1.5}
                    />
                  );
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Trend alert */}
        {alert && (
          <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
            <div className="mt-0.5">{getAlertIcon(alert)}</div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                {getTrendIcon(alert)}
                <span className="text-sm font-medium capitalize">{alert.type} Trend</span>
              </div>
              <p className="text-xs text-muted-foreground">{alert.message}</p>
            </div>
          </div>
        )}

        {/* Zone legend */}
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[hsl(var(--care-green))]" /> Green
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[hsl(var(--care-amber))]" /> Amber
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[hsl(var(--care-red))]" /> Red
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
