import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useCareData } from '@/hooks/useCareData';
import { CSVDataManager } from '@/components/CSVDataManager';
import {
  Heart, ArrowLeft, User, Bell, Plug, Shield, Save, Loader2,
  Activity, Moon, Zap, Watch, Smartphone, FileSpreadsheet,
} from 'lucide-react';

// Integrations data
const INTEGRATIONS = [
  { id: 'strava', name: 'Strava', icon: '🏃', description: 'Import workouts, heart rate, and training load.', dataTypes: ['Workouts', 'Heart Rate', 'Training Load'], platform: 'all' as const },
  { id: 'fitbit', name: 'Fitbit', icon: '⌚', description: 'Sync sleep, activity, heart rate, and stress data.', dataTypes: ['Sleep', 'Steps', 'Heart Rate', 'Stress'], platform: 'all' as const },
  { id: 'google_fit', name: 'Google Fit', icon: '💚', description: 'Connect for activity, sleep, and health metrics.', dataTypes: ['Activity', 'Sleep', 'Heart Rate', 'Steps'], platform: 'android' as const },
  { id: 'apple_health', name: 'Apple Health', icon: '❤️', description: 'Access health data including workouts and vitals.', dataTypes: ['Workouts', 'Sleep', 'Heart Rate', 'HRV'], platform: 'ios' as const },
  { id: 'apple_watch', name: 'Apple Watch', icon: '⌚', description: 'Real-time workout and recovery data.', dataTypes: ['Workouts', 'Heart Rate', 'Activity Rings'], platform: 'ios' as const },
  { id: 'garmin', name: 'Garmin Connect', icon: '📡', description: 'Import training data and recovery metrics.', dataTypes: ['Training Load', 'Body Battery', 'Sleep', 'HRV'], platform: 'all' as const },
  { id: 'whoop', name: 'WHOOP', icon: '🔴', description: 'Sync strain, recovery, and sleep data.', dataTypes: ['Strain', 'Recovery', 'Sleep', 'HRV'], platform: 'all' as const },
  { id: 'oura', name: 'Oura Ring', icon: '💍', description: 'Import readiness, sleep, and activity scores.', dataTypes: ['Readiness', 'Sleep', 'Activity', 'HRV'], platform: 'all' as const },
];

export default function Profile() {
  const { toast } = useToast();
  const { user } = useAuth();
  const { profile, updateProfile, loading: profileLoading } = useProfile();
  const { entries, refetch } = useCareData();

  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [saving, setSaving] = useState(false);
  const [notifications, setNotifications] = useState({
    dailyReminder: true,
    weeklyDigest: false,
    redZoneAlert: true,
  });

  const handleSaveProfile = async () => {
    setSaving(true);
    const { error } = await updateProfile(fullName);
    setSaving(false);
    if (error) {
      toast({ title: 'Error', description: 'Failed to update profile.', variant: 'destructive' });
    } else {
      toast({ title: 'Profile Updated', description: 'Your profile has been saved.' });
    }
  };

  const handleIntegrationConnect = (name: string) => {
    toast({ title: 'Coming Soon', description: `${name} integration will be available in a future update.` });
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
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Profile & Settings</h1>
          <p className="text-muted-foreground">Manage your profile, integrations, and data.</p>
        </div>

        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="profile" className="flex items-center gap-1.5">
              <User className="h-4 w-4" />
              <span className="hidden sm:inline">Profile</span>
            </TabsTrigger>
            <TabsTrigger value="integrations" className="flex items-center gap-1.5">
              <Plug className="h-4 w-4" />
              <span className="hidden sm:inline">Integrations</span>
            </TabsTrigger>
            <TabsTrigger value="data" className="flex items-center gap-1.5">
              <FileSpreadsheet className="h-4 w-4" />
              <span className="hidden sm:inline">Data</span>
            </TabsTrigger>
            <TabsTrigger value="privacy" className="flex items-center gap-1.5">
              <Shield className="h-4 w-4" />
              <span className="hidden sm:inline">Privacy</span>
            </TabsTrigger>
          </TabsList>

          {/* Profile Tab */}
          <TabsContent value="profile" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><User className="h-5 w-5 text-primary" />Profile</CardTitle>
                <CardDescription>Update your personal information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" value={user?.email || ''} disabled className="bg-muted" />
                  <p className="text-xs text-muted-foreground">Email cannot be changed</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Enter your full name" />
                </div>
                <Button onClick={handleSaveProfile} disabled={saving || profileLoading}>
                  {saving ? (<><Loader2 className="h-4 w-4 animate-spin" />Saving...</>) : (<><Save className="h-4 w-4" />Save Profile</>)}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Bell className="h-5 w-5 text-primary" />Notifications</CardTitle>
                <CardDescription>Configure how you want to be notified</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { key: 'dailyReminder' as const, label: 'Daily Reminder', desc: 'Remind me to log my daily entry' },
                  { key: 'weeklyDigest' as const, label: 'Weekly Digest', desc: 'Send me a weekly summary email' },
                  { key: 'redZoneAlert' as const, label: 'Red Zone Alert', desc: 'Alert me when my c.a.r.e score enters red zone' },
                ].map((item, i) => (
                  <div key={item.key}>
                    {i > 0 && <Separator className="mb-4" />}
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>{item.label}</Label>
                        <p className="text-sm text-muted-foreground">{item.desc}</p>
                      </div>
                      <Switch
                        checked={notifications[item.key]}
                        onCheckedChange={(checked) => setNotifications(prev => ({ ...prev, [item.key]: checked }))}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Integrations Tab */}
          <TabsContent value="integrations" className="space-y-6">
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="pt-6">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Zap className="h-5 w-5 text-primary" />What data can be imported?
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div className="flex items-center gap-2"><Activity className="h-4 w-4 text-muted-foreground" /><span>Workouts & Activity</span></div>
                  <div className="flex items-center gap-2"><Heart className="h-4 w-4 text-muted-foreground" /><span>Heart Rate & HRV</span></div>
                  <div className="flex items-center gap-2"><Moon className="h-4 w-4 text-muted-foreground" /><span>Sleep Duration & Quality</span></div>
                  <div className="flex items-center gap-2"><Watch className="h-4 w-4 text-muted-foreground" /><span>Steps & Distance</span></div>
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-4 md:grid-cols-2">
              {INTEGRATIONS.map((integration) => (
                <Card key={integration.id} className="opacity-60">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{integration.icon}</span>
                        <div>
                          <CardTitle className="text-base flex items-center gap-2">
                            {integration.name}
                            {integration.platform !== 'all' && (
                              <Badge variant="outline" className="text-xs">
                                <Smartphone className="h-3 w-3 mr-1" />
                                {integration.platform}
                              </Badge>
                            )}
                          </CardTitle>
                          <CardDescription className="text-xs mt-1">{integration.dataTypes.join(' • ')}</CardDescription>
                        </div>
                      </div>
                      <Badge variant="secondary">Soon</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-3">{integration.description}</p>
                    <Button className="w-full" disabled>Coming Soon</Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Data Tab */}
          <TabsContent value="data" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><FileSpreadsheet className="h-5 w-5 text-primary" />Export & Import</CardTitle>
                <CardDescription>Manage your recovery data</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Export your data as CSV for backup, or import historical data from a CSV file.
                </p>
                <CSVDataManager entries={entries} onImportComplete={refetch} />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Privacy Tab */}
          <TabsContent value="privacy" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Shield className="h-5 w-5 text-primary" />Privacy & Data</CardTitle>
                <CardDescription>Control your data and privacy settings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Appear on Leaderboard</Label>
                    <p className="text-sm text-muted-foreground">Show my name on the public leaderboard</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <Separator />
                <div className="pt-2">
                  <p className="text-sm text-muted-foreground mb-4">
                    Your recovery data is stored securely and never shared with third parties.
                  </p>
                  <Button variant="destructive" size="sm">Delete All My Data</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
