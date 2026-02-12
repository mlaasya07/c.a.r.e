import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/integrations/supabase/client';
import { Sparkles, RefreshCw } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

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

interface AIInsightsProps {
  entries: DailyEntry[];
  currentScore: number;
  className?: string;
}

export function AIInsights({ entries, currentScore, className }: AIInsightsProps) {
  const [insight, setInsight] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateInsight = async () => {
    if (entries.length === 0) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const recentEntries = entries.slice(-14); // Last 2 weeks
      
      const { data, error: fnError } = await supabase.functions.invoke('generate-insights', {
        body: { 
          entries: recentEntries,
          currentScore,
        },
      });

      if (fnError) {
        throw fnError;
      }

      setInsight(data?.insight || 'Unable to generate insights at this time.');
    } catch (err) {
      console.error('Error generating insights:', err);
      setError('Failed to generate insights. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (entries.length >= 3 && !insight && !loading) {
      generateInsight();
    }
  }, [entries.length]);

  if (entries.length < 3) {
    return (
      <Card className={className}>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            AI Insights
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">
            Log at least 3 days of data to unlock personalized AI insights.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            AI Insights
          </CardTitle>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={generateInsight}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        ) : error ? (
          <div className="text-sm text-destructive">{error}</div>
        ) : insight ? (
          <div className="prose prose-sm dark:prose-invert max-w-none">
            <ReactMarkdown>{insight}</ReactMarkdown>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
