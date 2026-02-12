import { Card, CardContent } from '@/components/ui/card';
import { getRiskZone, getRiskZoneLabel, getRiskZoneDescription } from '@/lib/care-engine';
import { cn } from '@/lib/utils';

interface CareScoreCardProps {
  score: number;
  className?: string;
}

export function CareScoreCard({ score, className }: CareScoreCardProps) {
  const zone = getRiskZone(score);
  const label = getRiskZoneLabel(zone);
  const description = getRiskZoneDescription(zone);

  return (
    <Card className={cn('overflow-hidden', className)}>
      <CardContent className="p-0">
        <div className="flex flex-col md:flex-row">
          {/* Score Display */}
          <div className={cn(
            'flex flex-col items-center justify-center p-8 md:p-12',
            zone === 'green' && 'bg-[hsl(var(--care-green))]',
            zone === 'amber' && 'bg-[hsl(var(--care-amber))]',
            zone === 'red' && 'bg-[hsl(var(--care-red))]',
          )}>
            <span className={cn(
              'text-6xl md:text-7xl font-bold',
              zone === 'green' && 'text-[hsl(var(--care-green-foreground))]',
              zone === 'amber' && 'text-[hsl(var(--care-amber-foreground))]',
              zone === 'red' && 'text-[hsl(var(--care-red-foreground))]',
            )}>
              {Math.round(score)}
            </span>
            <span className={cn(
              'text-sm font-medium mt-1 uppercase tracking-wide',
              zone === 'green' && 'text-[hsl(var(--care-green-foreground))]/80',
              zone === 'amber' && 'text-[hsl(var(--care-amber-foreground))]/80',
              zone === 'red' && 'text-[hsl(var(--care-red-foreground))]/80',
            )}>
              c.a.r.e Score
            </span>
          </div>

          {/* Zone Info */}
          <div className="flex-1 p-6 md:p-8 flex flex-col justify-center">
            <div className="flex items-center gap-3 mb-3">
              <div className={cn(
                'w-3 h-3 rounded-full',
                zone === 'green' && 'bg-[hsl(var(--care-green))]',
                zone === 'amber' && 'bg-[hsl(var(--care-amber))]',
                zone === 'red' && 'bg-[hsl(var(--care-red))]',
              )} />
              <h3 className={cn(
                'text-xl font-semibold',
                zone === 'green' && 'text-[hsl(var(--care-green))]',
                zone === 'amber' && 'text-[hsl(var(--care-amber))]',
                zone === 'red' && 'text-[hsl(var(--care-red))]',
              )}>
                {label}
              </h3>
            </div>
            <p className="text-muted-foreground">
              {description}
            </p>
            <div className="mt-4 flex gap-6 text-sm text-muted-foreground">
              <div>
                <span className="text-[hsl(var(--care-green))] font-medium">0-30</span> Healthy
              </div>
              <div>
                <span className="text-[hsl(var(--care-amber))] font-medium">31-60</span> Rising
              </div>
              <div>
                <span className="text-[hsl(var(--care-red))] font-medium">61-100</span> High
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}