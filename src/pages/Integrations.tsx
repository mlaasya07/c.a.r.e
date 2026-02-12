import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { ProfileDropdown } from '@/components/ProfileDropdown';
import { Heart, ArrowLeft, Activity, Moon, Zap, Watch, Smartphone } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Integration {
  id: string;
  name: string;
  description: string;
  icon: string;
  status: 'connected' | 'available' | 'coming_soon';
  dataTypes: string[];
  platform: 'all' | 'ios' | 'android' | 'web';
}

const INTEGRATIONS: Integration[] = [
  {
    id: 'strava',
    name: 'Strava',
    description: 'Import workouts, heart rate, and training load from your Strava activities.',
    icon: '🏃',
    status: 'coming_soon',
    dataTypes: ['Workouts', 'Heart Rate', 'Training Load'],
    platform: 'all'
  },
  {
    id: 'fitbit',
    name: 'Fitbit',
    description: 'Sync sleep, activity, heart rate, and stress data from your Fitbit device.',
    icon: '⌚',
    status: 'coming_soon',
    dataTypes: ['Sleep', 'Steps', 'Heart Rate', 'Stress'],
    platform: 'all'
  },
  {
    id: 'google_fit',
    name: 'Google Fit',
    description: 'Connect to Google Fit for activity, sleep, and health metrics.',
    icon: '💚',
    status: 'coming_soon',
    dataTypes: ['Activity', 'Sleep', 'Heart Rate', 'Steps'],
    platform: 'android'
  },
  {
    id: 'apple_health',
    name: 'Apple Health',
    description: 'Access all your health data from Apple Health including workouts and vitals.',
    icon: '❤️',
    status: 'coming_soon',
    dataTypes: ['Workouts', 'Sleep', 'Heart Rate', 'HRV', 'Respiratory'],
    platform: 'ios'
  },
  {
    id: 'apple_watch',
    name: 'Apple Watch',
    description: 'Real-time workout and recovery data synced via Apple Health.',
    icon: '⌚',
    status: 'coming_soon',
    dataTypes: ['Workouts', 'Heart Rate', 'Activity Rings'],
    platform: 'ios'
  },
  {
    id: 'garmin',
    name: 'Garmin Connect',
    description: 'Import training data, body battery, and recovery metrics.',
    icon: '📡',
    status: 'coming_soon',
    dataTypes: ['Training Load', 'Body Battery', 'Sleep', 'HRV'],
    platform: 'all'
  },
  {
    id: 'whoop',
    name: 'WHOOP',
    description: 'Sync strain, recovery, and sleep data from your WHOOP band.',
    icon: '🔴',
    status: 'coming_soon',
    dataTypes: ['Strain', 'Recovery', 'Sleep', 'HRV'],
    platform: 'all'
  },
  {
    id: 'oura',
    name: 'Oura Ring',
    description: 'Import readiness, sleep, and activity scores from Oura.',
    icon: '💍',
    status: 'coming_soon',
    dataTypes: ['Readiness', 'Sleep', 'Activity', 'HRV'],
    platform: 'all'
  }
];

export default function Integrations() {
  const { toast } = useToast();
  const [connecting, setConnecting] = useState<string | null>(null);

  const handleConnect = async (integration: Integration) => {
    if (integration.status === 'coming_soon') {
      toast({
        title: 'Coming Soon',
        description: `${integration.name} integration will be available in a future update.`,
      });
      return;
    }

    if (integration.platform === 'ios') {
      toast({
        title: 'iOS Only',
        description: `${integration.name} requires the native iOS app. See instructions.txt for setup.`,
      });
      return;
    }

    if (integration.platform === 'android') {
      toast({
        title: 'Android Only',
        description: `${integration.name} requires the native Android app.`,
      });
      return;
    }

    setConnecting(integration.id);
    
    // Simulate OAuth flow start
    toast({
      title: 'Connecting...',
      description: `Opening ${integration.name} authorization...`,
    });

    // In production, this would redirect to OAuth
    setTimeout(() => {
      setConnecting(null);
      toast({
        title: 'Integration Setup Required',
        description: 'OAuth integration requires API credentials. See instructions.txt for setup details.',
      });
    }, 1500);
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'ios': return <Smartphone className="h-3 w-3" />;
      case 'android': return <Smartphone className="h-3 w-3" />;
      default: return null;
    }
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
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Health Integrations</h1>
          <p className="text-muted-foreground">
            Connect your fitness apps and wearables to automatically import recovery data.
          </p>
        </div>

        {/* Data Types Info */}
        <Card className="mb-8 bg-primary/5 border-primary/20">
          <CardContent className="pt-6">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Zap className="h-5 w-5 text-primary" />
              What data can be imported?
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-muted-foreground" />
                <span>Workouts & Activity</span>
              </div>
              <div className="flex items-center gap-2">
                <Heart className="h-4 w-4 text-muted-foreground" />
                <span>Heart Rate & HRV</span>
              </div>
              <div className="flex items-center gap-2">
                <Moon className="h-4 w-4 text-muted-foreground" />
                <span>Sleep Duration & Quality</span>
              </div>
              <div className="flex items-center gap-2">
                <Watch className="h-4 w-4 text-muted-foreground" />
                <span>Steps & Distance</span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-4">
              Imported data will be used to automatically populate your daily inputs. Manual entry remains the primary method.
            </p>
          </CardContent>
        </Card>

        {/* Integrations Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {INTEGRATIONS.map((integration) => (
            <Card 
              key={integration.id}
              className={integration.status === 'coming_soon' ? 'opacity-60' : ''}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{integration.icon}</span>
                    <div>
                      <CardTitle className="text-lg flex items-center gap-2">
                        {integration.name}
                        {integration.platform !== 'all' && (
                          <Badge variant="outline" className="text-xs">
                            {getPlatformIcon(integration.platform)}
                            <span className="ml-1 capitalize">{integration.platform}</span>
                          </Badge>
                        )}
                      </CardTitle>
                      <CardDescription className="text-xs mt-1">
                        {integration.dataTypes.join(' • ')}
                      </CardDescription>
                    </div>
                  </div>
                  {integration.status === 'coming_soon' && (
                    <Badge variant="secondary">Soon</Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  {integration.description}
                </p>
                <Button 
                  variant={integration.status === 'connected' ? 'secondary' : 'default'}
                  className="w-full"
                  disabled={connecting === integration.id || integration.status === 'coming_soon'}
                  onClick={() => handleConnect(integration)}
                >
                  {connecting === integration.id ? (
                    'Connecting...'
                  ) : integration.status === 'connected' ? (
                    'Connected ✓'
                  ) : integration.status === 'coming_soon' ? (
                    'Coming Soon'
                  ) : (
                    'Connect'
                  )}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Manual Entry Note */}
        <Card className="mt-8 bg-muted/50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Heart className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Manual Entry is Primary</h3>
                <p className="text-sm text-muted-foreground">
                  c.a.r.e is designed around subjective daily inputs. Integrations enhance the experience 
                  by providing additional context, but your self-reported fatigue, stress, and sleep 
                  quality remain the core inputs for accurate recovery tracking.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
