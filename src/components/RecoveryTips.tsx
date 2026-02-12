import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getRiskZone } from '@/lib/care-engine';
import { Lightbulb, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

interface RecoveryTipsProps {
  careScore: number;
  className?: string;
}

interface Tip {
  icon: React.ReactNode;
  title: string;
  description: string;
}

const GREEN_TIPS: Tip[] = [
  {
    icon: <CheckCircle className="h-5 w-5 text-[hsl(var(--care-green))]" />,
    title: 'Maintain consistency',
    description: 'Keep up your current routine - your recovery habits are working well.',
  },
  {
    icon: <Lightbulb className="h-5 w-5 text-[hsl(var(--care-green))]" />,
    title: 'Room for progression',
    description: 'Consider gradually increasing training intensity if your goals require it.',
  },
  {
    icon: <CheckCircle className="h-5 w-5 text-[hsl(var(--care-green))]" />,
    title: 'Sleep quality matters',
    description: 'Continue prioritizing 7-9 hours of quality sleep for optimal recovery.',
  },
];

const AMBER_TIPS: Tip[] = [
  {
    icon: <AlertTriangle className="h-5 w-5 text-[hsl(var(--care-amber))]" />,
    title: 'Monitor your load',
    description: 'Your recovery burden is building up. Consider reducing intensity soon.',
  },
  {
    icon: <Lightbulb className="h-5 w-5 text-[hsl(var(--care-amber))]" />,
    title: 'Prioritize sleep',
    description: 'Focus on getting extra sleep to help bring your burden down.',
  },
  {
    icon: <AlertTriangle className="h-5 w-5 text-[hsl(var(--care-amber))]" />,
    title: 'Manage stress',
    description: 'Try stress-reduction techniques like meditation or light walks.',
  },
];

const RED_TIPS: Tip[] = [
  {
    icon: <XCircle className="h-5 w-5 text-[hsl(var(--care-red))]" />,
    title: 'Take a rest day',
    description: 'Your body needs recovery. Skip intense training for at least 1-2 days.',
  },
  {
    icon: <AlertTriangle className="h-5 w-5 text-[hsl(var(--care-red))]" />,
    title: 'Active recovery only',
    description: 'If you must move, stick to light walking or gentle stretching.',
  },
  {
    icon: <XCircle className="h-5 w-5 text-[hsl(var(--care-red))]" />,
    title: 'Sleep is critical',
    description: 'Aim for 8+ hours of sleep. Consider going to bed 30 minutes earlier.',
  },
  {
    icon: <Lightbulb className="h-5 w-5 text-[hsl(var(--care-red))]" />,
    title: 'Nutrition & hydration',
    description: 'Focus on protein intake and staying well hydrated to support recovery.',
  },
];

export function RecoveryTips({ careScore, className }: RecoveryTipsProps) {
  const riskZone = getRiskZone(careScore);
  
  const tips = riskZone === 'green' 
    ? GREEN_TIPS 
    : riskZone === 'amber' 
      ? AMBER_TIPS 
      : RED_TIPS;

  const zoneColors = {
    green: 'border-l-[hsl(var(--care-green))]',
    amber: 'border-l-[hsl(var(--care-amber))]',
    red: 'border-l-[hsl(var(--care-red))]',
  };

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-primary" />
          Recovery Tips
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {tips.map((tip, index) => (
          <div 
            key={index}
            className={`p-3 rounded-lg bg-muted/50 border-l-4 ${zoneColors[riskZone]}`}
          >
            <div className="flex items-start gap-3">
              {tip.icon}
              <div>
                <h4 className="font-medium text-sm">{tip.title}</h4>
                <p className="text-xs text-muted-foreground mt-1">{tip.description}</p>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
