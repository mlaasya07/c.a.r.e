import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.care.recovery',
  appName: 'c.a.r.e',
  webDir: 'dist',
  server: {
    // For development with hot-reload, uncomment and set your preview URL:
    // cleartext: true
  },
  plugins: {
    // HealthKit configuration for Apple Health integration
    // Requires: npm install @nickreynolds/capacitor-healthkit
    // HealthKit: {
    //   all: ['activity', 'sleep', 'heartRate', 'respiratoryRate', 'workout']
    // }
  },
  ios: {
    contentInset: 'automatic',
    backgroundColor: '#0a0a0a'
  },
  android: {
    backgroundColor: '#0a0a0a'
  }
};

export default config;
