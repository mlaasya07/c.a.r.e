import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { DailyInput } from '@/lib/care-engine';
import { ACTIVITY_TYPES } from '@/lib/activity-types';
import { Activity, Moon, Brain, Zap, CheckCircle } from 'lucide-react';

interface DailyInputFormProps {
  onSubmit: (input: DailyInput & { activity_type: string }) => Promise<{ error: Error | null }>;
  existingEntry?: {
    activity_load: number;
    sleep_score: number;
    fatigue_level: number;
    stress_level: number;
    activity_type?: string;
  } | null;
  className?: string;
}

export function DailyInputForm({ onSubmit, existingEntry, className }: DailyInputFormProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  
  const [activityLoad, setActivityLoad] = useState(existingEntry?.activity_load ?? 5);
  const [sleepScore, setSleepScore] = useState(existingEntry?.sleep_score ?? 7);
  const [fatigueLevel, setFatigueLevel] = useState(existingEntry?.fatigue_level ?? 2);
  const [stressLevel, setStressLevel] = useState(existingEntry?.stress_level ?? 2);
  const [activityType, setActivityType] = useState(existingEntry?.activity_type ?? 'general');

  // Update form when existingEntry changes
  useEffect(() => {
    if (existingEntry) {
      setActivityLoad(existingEntry.activity_load);
      setSleepScore(existingEntry.sleep_score);
      setFatigueLevel(existingEntry.fatigue_level);
      setStressLevel(existingEntry.stress_level);
      setActivityType(existingEntry.activity_type ?? 'general');
    }
  }, [existingEntry]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const input = {
      activity_load: activityLoad,
      sleep_score: sleepScore,
      fatigue_level: fatigueLevel,
      stress_level: stressLevel,
      activity_type: activityType,
    };

    const { error } = await onSubmit(input);

    if (error) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    } else {
      toast({
        title: existingEntry ? 'Entry Updated' : 'Entry Submitted',
        description: 'Your daily recovery data has been recorded.',
      });
    }

    setLoading(false);
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          {existingEntry ? (
            <>
              <CheckCircle className="h-5 w-5 text-[hsl(var(--care-green))]" />
              Today's Entry
            </>
          ) : (
            'Daily Recovery Input'
          )}
        </CardTitle>
        <CardDescription>
          {existingEntry 
            ? 'You can update your entry for today.'
            : 'Rate your activity and recovery for today.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Activity Type Selection */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-primary" />
              Activity Type
            </Label>
            <Select value={activityType} onValueChange={setActivityType}>
              <SelectTrigger>
                <SelectValue placeholder="Select activity type" />
              </SelectTrigger>
              <SelectContent>
                {ACTIVITY_TYPES.map((type) => (
                  <SelectItem key={type.id} value={type.id}>
                    <span className="flex items-center gap-2">
                      <span>{type.icon}</span>
                      <span>{type.label}</span>
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Activity Load */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-primary" />
                Activity Load
              </Label>
              <span className="text-sm font-medium text-muted-foreground">
                {activityLoad}/10
              </span>
            </div>
            <Slider
              value={[activityLoad]}
              onValueChange={([v]) => setActivityLoad(v)}
              min={0}
              max={10}
              step={1}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Rest day</span>
              <span>Intense</span>
            </div>
          </div>

          {/* Sleep Score */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="flex items-center gap-2">
                <Moon className="h-4 w-4 text-primary" />
                Sleep Quality
              </Label>
              <span className="text-sm font-medium text-muted-foreground">
                {sleepScore}/10
              </span>
            </div>
            <Slider
              value={[sleepScore]}
              onValueChange={([v]) => setSleepScore(v)}
              min={0}
              max={10}
              step={1}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Poor</span>
              <span>Excellent</span>
            </div>
          </div>

          {/* Fatigue Level */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-primary" />
                Fatigue Level
              </Label>
              <span className="text-sm font-medium text-muted-foreground">
                {fatigueLevel}/5
              </span>
            </div>
            <Slider
              value={[fatigueLevel]}
              onValueChange={([v]) => setFatigueLevel(v)}
              min={1}
              max={5}
              step={1}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Energized</span>
              <span>Exhausted</span>
            </div>
          </div>

          {/* Stress Level */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="flex items-center gap-2">
                <Brain className="h-4 w-4 text-primary" />
                Stress Level
              </Label>
              <span className="text-sm font-medium text-muted-foreground">
                {stressLevel}/5
              </span>
            </div>
            <Slider
              value={[stressLevel]}
              onValueChange={([v]) => setStressLevel(v)}
              min={1}
              max={5}
              step={1}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Calm</span>
              <span>Very stressed</span>
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Saving...' : existingEntry ? 'Update Entry' : 'Submit Entry'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}