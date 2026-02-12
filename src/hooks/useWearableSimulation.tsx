import { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from './useAuth';

export interface VitalReading {
  id: string;
  user_id: string;
  timestamp: string;
  heart_rate: number;
  spo2: number;
  stress_score: number;
  sleep_score: number;
}

export interface InsightResult {
  risk_score: number;
  risk_category: 'Normal' | 'Moderate' | 'High';
  insight: string;
  anomalies: string[];
  moving_averages: {
    heart_rate: number;
    spo2: number;
    stress_score: number;
    sleep_score: number;
  };
}

export interface AlertEvent {
  id: string;
  timestamp: string;
  risk_score: number;
  message: string;
  notification_type: 'sms' | 'email';
  acknowledged: boolean;
}

type ProcessingStatus = 'Idle' | 'Receiving' | 'Processing' | 'Stable';

function generateReading(userId: string): VitalReading {
  return {
    id: crypto.randomUUID(),
    user_id: userId,
    timestamp: new Date().toISOString(),
    heart_rate: Math.floor(60 + Math.random() * 80),
    spo2: Math.floor(90 + Math.random() * 11),
    stress_score: Math.floor(Math.random() * 101),
    sleep_score: Math.floor(Math.random() * 101),
  };
}

function computeMovingAverage(readings: VitalReading[]): InsightResult['moving_averages'] {
  const last5 = readings.slice(-5);
  const avg = (fn: (r: VitalReading) => number) =>
    last5.reduce((s, r) => s + fn(r), 0) / last5.length;
  return {
    heart_rate: Math.round(avg(r => r.heart_rate) * 10) / 10,
    spo2: Math.round(avg(r => r.spo2) * 10) / 10,
    stress_score: Math.round(avg(r => r.stress_score) * 10) / 10,
    sleep_score: Math.round(avg(r => r.sleep_score) * 10) / 10,
  };
}

function analyzeReadings(readings: VitalReading[]): InsightResult {
  const latest = readings[readings.length - 1];
  const ma = computeMovingAverage(readings);
  const anomalies: string[] = [];

  if (ma.heart_rate > 120) anomalies.push('Elevated heart rate');
  if (ma.spo2 < 92) anomalies.push('Low blood oxygen');
  if (ma.stress_score > 75) anomalies.push('High stress levels');

  // Risk score based on anomalies and latest values
  let risk = 0;
  risk += Math.max(0, (latest.heart_rate - 100) * 1.5);
  risk += Math.max(0, (95 - latest.spo2) * 8);
  risk += latest.stress_score * 0.4;
  risk += Math.max(0, (50 - latest.sleep_score) * 0.5);
  risk = Math.min(100, Math.max(0, Math.round(risk)));

  const risk_category: InsightResult['risk_category'] =
    risk >= 70 ? 'High' : risk >= 40 ? 'Moderate' : 'Normal';

  // Generate insight
  const parts: string[] = [];
  if (anomalies.includes('Elevated heart rate') && anomalies.includes('High stress levels')) {
    parts.push('Elevated heart rate detected alongside high stress levels. Recommend rest and breathing exercises.');
  } else if (anomalies.includes('Elevated heart rate')) {
    parts.push('Heart rate trending above normal range. Consider reducing activity intensity.');
  }
  if (anomalies.includes('Low blood oxygen')) {
    parts.push('SpO2 levels are below optimal. Monitor closely and seek medical attention if persistent.');
  }
  if (anomalies.includes('High stress levels')) {
    parts.push('Stress score is elevated. Consider mindfulness or a break from activity.');
  }
  if (parts.length === 0) {
    parts.push('All vitals within normal range. Recovery is progressing well.');
  }

  return { risk_score: risk, risk_category, insight: parts.join(' '), anomalies, moving_averages: ma };
}

export function useWearableSimulation() {
  const { user } = useAuth();
  const [running, setRunning] = useState(false);
  const [readings, setReadings] = useState<VitalReading[]>([]);
  const [insight, setInsight] = useState<InsightResult | null>(null);
  const [alerts, setAlerts] = useState<AlertEvent[]>([]);
  const [status, setStatus] = useState<ProcessingStatus>('Idle');
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const processReading = useCallback((newReading: VitalReading, allReadings: VitalReading[]) => {
    setStatus('Processing');
    const result = analyzeReadings(allReadings);
    setInsight(result);

    if (result.risk_category === 'High') {
      const alert: AlertEvent = {
        id: crypto.randomUUID(),
        timestamp: newReading.timestamp,
        risk_score: result.risk_score,
        message: result.insight,
        notification_type: Math.random() > 0.5 ? 'sms' : 'email',
        acknowledged: false,
      };
      setAlerts(prev => [alert, ...prev].slice(0, 50));
    }

    setTimeout(() => setStatus('Stable'), 500);
  }, []);

  const start = useCallback(() => {
    if (!user || running) return;
    setRunning(true);
    setStatus('Receiving');

    intervalRef.current = setInterval(() => {
      setStatus('Receiving');
      const reading = generateReading(user.id);

      setReadings(prev => {
        const updated = [...prev, reading].slice(-50);
        if (updated.length >= 2) {
          processReading(reading, updated);
        }
        return updated;
      });
    }, 5000);
  }, [user, running, processReading]);

  const stop = useCallback(() => {
    setRunning(false);
    setStatus('Idle');
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const acknowledgeAlert = useCallback((id: string) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, acknowledged: true } : a));
  }, []);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return { running, start, stop, readings, insight, alerts, status, acknowledgeAlert };
}
