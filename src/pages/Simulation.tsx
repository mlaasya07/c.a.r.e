import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useWearableSimulation, VitalReading, AlertEvent } from '@/hooks/useWearableSimulation';
import { ProfileDropdown } from '@/components/ProfileDropdown';
import {
  Heart, ArrowLeft, Play, Square, Activity, Droplets, Brain, Moon,
  AlertTriangle, CheckCircle, Radio, Mail, Smartphone,
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { format, parseISO } from 'date-fns';

function StatusBadge({ status }: { status: string }) {
  const variant = status === 'Stable' ? 'default' : status === 'Processing' ? 'secondary' : status === 'Receiving' ? 'outline' : 'secondary';
  return (
    <Badge variant={variant} className="flex items-center gap-1.5">
      {status === 'Receiving' && <Radio className="h-3 w-3 animate-pulse" />}
      {status === 'Processing' && <Activity className="h-3 w-3 animate-spin" />}
      {status === 'Stable' && <CheckCircle className="h-3 w-3" />}
      {status}
    </Badge>
  );
}

function RiskGauge({ score, category }: { score: number; category: string }) {
  const color = category === 'High' ? 'hsl(var(--care-red))' : category === 'Moderate' ? 'hsl(var(--care-amber))' : 'hsl(var(--care-green))';
  const rotation = (score / 100) * 180 - 90;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-40 h-20 overflow-hidden">
        <svg viewBox="0 0 200 100" className="w-full h-full">
          <path d="M 10 100 A 90 90 0 0 1 190 100" fill="none" stroke="hsl(var(--border))" strokeWidth="16" strokeLinecap="round" />
          <path d="M 10 100 A 90 90 0 0 1 190 100" fill="none" stroke={color} strokeWidth="16" strokeLinecap="round"
            strokeDasharray={`${(score / 100) * 283} 283`} />
          <line x1="100" y1="100" x2="100" y2="20" stroke={color} strokeWidth="3" strokeLinecap="round"
            transform={`rotate(${rotation}, 100, 100)`} />
          <circle cx="100" cy="100" r="6" fill={color} />
        </svg>
      </div>
      <div className="text-center">
        <p className="text-2xl font-bold" style={{ color }}>{score}</p>
        <Badge variant={category === 'High' ? 'destructive' : category === 'Moderate' ? 'outline' : 'default'}>
          {category}
        </Badge>
      </div>
    </div>
  );
}

export default function Simulation() {
  const { running, start, stop, readings, insight, alerts, status, acknowledgeAlert } = useWearableSimulation();

  const chartData = readings.slice(-20).map(r => ({
    time: format(parseISO(r.timestamp), 'HH:mm:ss'),
    'Heart Rate': r.heart_rate,
    'SpO2': r.spo2,
    'Stress': r.stress_score,
    'Sleep': r.sleep_score,
  }));

  const latest = readings.length > 0 ? readings[readings.length - 1] : null;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/dashboard" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft className="h-4 w-4" />Back
            </Link>
            <div className="flex items-center gap-2">
              <Heart className="h-6 w-6 text-primary" />
              <span className="font-semibold text-lg">c.a.r.e</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status={status} />
            <Button
              onClick={running ? stop : start}
              variant={running ? 'destructive' : 'default'}
              size="sm"
            >
              {running ? <><Square className="h-4 w-4" />Stop</> : <><Play className="h-4 w-4" />Start Simulation</>}
            </Button>
            <ProfileDropdown />
          </div>
        </div>
      </header>

      {/* High risk alert banner */}
      {insight?.risk_category === 'High' && (
        <div className="bg-destructive text-destructive-foreground px-4 py-3 flex items-center gap-3">
          <AlertTriangle className="h-5 w-5 flex-shrink-0" />
          <p className="text-sm font-medium flex-1">{insight.insight}</p>
          <Badge variant="outline" className="border-destructive-foreground/30 text-destructive-foreground">
            Risk: {insight.risk_score}
          </Badge>
        </div>
      )}

      <main className="container mx-auto px-4 py-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Wearable Simulation</h1>
            <p className="text-muted-foreground text-sm">{readings.length} readings collected • Last 50 stored</p>
          </div>
        </div>

        {/* Live Vitals Cards */}
        {latest && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-4 pb-4 flex items-center gap-3">
                <Heart className="h-8 w-8 text-care-red" />
                <div>
                  <p className="text-2xl font-bold">{latest.heart_rate}</p>
                  <p className="text-xs text-muted-foreground">Heart Rate (bpm)</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 pb-4 flex items-center gap-3">
                <Droplets className="h-8 w-8 text-primary" />
                <div>
                  <p className="text-2xl font-bold">{latest.spo2}%</p>
                  <p className="text-xs text-muted-foreground">SpO2</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 pb-4 flex items-center gap-3">
                <Brain className="h-8 w-8 text-care-amber" />
                <div>
                  <p className="text-2xl font-bold">{latest.stress_score}</p>
                  <p className="text-xs text-muted-foreground">Stress Score</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 pb-4 flex items-center gap-3">
                <Moon className="h-8 w-8 text-care-green" />
                <div>
                  <p className="text-2xl font-bold">{latest.sleep_score}</p>
                  <p className="text-xs text-muted-foreground">Sleep Score</p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Chart + Risk Gauge Row */}
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Live Vitals Chart</CardTitle>
            </CardHeader>
            <CardContent>
              {chartData.length > 1 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="time" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                    <YAxis stroke="hsl(var(--muted-foreground))" tick={{ fontSize: 10 }} />
                    <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8 }} />
                    <Legend />
                    <Line type="monotone" dataKey="Heart Rate" stroke="hsl(var(--care-red))" dot={false} strokeWidth={2} />
                    <Line type="monotone" dataKey="SpO2" stroke="hsl(var(--primary))" dot={false} strokeWidth={2} />
                    <Line type="monotone" dataKey="Stress" stroke="hsl(var(--care-amber))" dot={false} strokeWidth={2} />
                    <Line type="monotone" dataKey="Sleep" stroke="hsl(var(--care-green))" dot={false} strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[280px] flex items-center justify-center text-muted-foreground">
                  {running ? 'Waiting for data...' : 'Start simulation to see live data'}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Risk Score</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center">
              {insight ? (
                <>
                  <RiskGauge score={insight.risk_score} category={insight.risk_category} />
                  {insight.moving_averages && (
                    <div className="w-full mt-4 space-y-1 text-xs text-muted-foreground">
                      <p>Avg HR: <span className="text-foreground font-medium">{insight.moving_averages.heart_rate}</span></p>
                      <p>Avg SpO2: <span className="text-foreground font-medium">{insight.moving_averages.spo2}%</span></p>
                      <p>Avg Stress: <span className="text-foreground font-medium">{insight.moving_averages.stress_score}</span></p>
                    </div>
                  )}
                </>
              ) : (
                <div className="h-32 flex items-center justify-center text-muted-foreground text-sm">
                  No data yet
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* AI Insight + Alert History */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <Brain className="h-5 w-5 text-primary" />Insight Engine
              </CardTitle>
            </CardHeader>
            <CardContent>
              {insight ? (
                <div className="space-y-3">
                  <p className="text-sm">{insight.insight}</p>
                  {insight.anomalies.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {insight.anomalies.map(a => (
                        <Badge key={a} variant="destructive" className="text-xs">{a}</Badge>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Start simulation to generate insights.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-care-red" />Alert History
              </CardTitle>
            </CardHeader>
            <CardContent>
              {alerts.length > 0 ? (
                <div className="max-h-60 overflow-auto space-y-2">
                  {alerts.slice(0, 10).map(alert => (
                    <div key={alert.id} className={`p-2.5 rounded-lg border text-sm ${alert.acknowledged ? 'opacity-50' : 'border-destructive/30 bg-destructive/5'}`}>
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-1.5">
                          {alert.notification_type === 'sms' ? <Smartphone className="h-3 w-3" /> : <Mail className="h-3 w-3" />}
                          <span className="text-xs text-muted-foreground">
                            {format(parseISO(alert.timestamp), 'HH:mm:ss')}
                          </span>
                        </div>
                        {!alert.acknowledged && (
                          <Button variant="ghost" size="sm" className="h-6 text-xs" onClick={() => acknowledgeAlert(alert.id)}>
                            Dismiss
                          </Button>
                        )}
                      </div>
                      <p className="text-xs">{alert.message}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No alerts triggered yet.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
