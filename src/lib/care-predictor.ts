// c.a.r.e Risk Prediction Engine
// Forecasts future CARE scores using exponential decay + rolling burden averages

import { getRiskZone } from './care-engine';

export interface PredictionPoint {
  day: number; // 0 = today, 1 = tomorrow, etc.
  label: string;
  predictedScore: number;
  zone: 'green' | 'amber' | 'red';
}

export interface TrendAlert {
  type: 'rising' | 'stable' | 'improving';
  severity: 'info' | 'warning' | 'critical';
  message: string;
  daysToRed?: number;
}

/**
 * Predict future CARE scores based on recent burden trends.
 * Uses the decay model: CARE_future = (CARE_current × 0.85^days) + avg_burden × Σ(0.85^i)
 */
export function predictCareScores(
  currentScore: number,
  recentBurdens: number[], // last N days of daily_burden
  daysAhead: number = 5
): PredictionPoint[] {
  const avgBurden = recentBurdens.length > 0
    ? recentBurdens.reduce((sum, b) => sum + b, 0) / recentBurdens.length
    : 0;

  // Calculate trend (is burden increasing or decreasing?)
  const recentHalf = recentBurdens.slice(-Math.ceil(recentBurdens.length / 2));
  const olderHalf = recentBurdens.slice(0, Math.floor(recentBurdens.length / 2));
  const recentAvg = recentHalf.length > 0 ? recentHalf.reduce((s, b) => s + b, 0) / recentHalf.length : 0;
  const olderAvg = olderHalf.length > 0 ? olderHalf.reduce((s, b) => s + b, 0) / olderHalf.length : 0;
  
  // Trend factor: if recent burden is higher, predict slightly higher future burdens
  const trendFactor = olderAvg > 0 ? recentAvg / olderAvg : 1;
  const projectedBurden = avgBurden * Math.min(trendFactor, 1.5); // cap at 1.5x

  const dayLabels = ['Today', 'Tomorrow', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7'];
  const points: PredictionPoint[] = [];

  let score = currentScore;
  for (let d = 0; d < daysAhead; d++) {
    if (d === 0) {
      points.push({
        day: d,
        label: dayLabels[d],
        predictedScore: Math.round(score * 10) / 10,
        zone: getRiskZone(score),
      });
    } else {
      score = Math.max(0, Math.min(100, (score * 0.85) + projectedBurden));
      points.push({
        day: d,
        label: dayLabels[d] || `Day ${d + 1}`,
        predictedScore: Math.round(score * 10) / 10,
        zone: getRiskZone(score),
      });
    }
  }

  return points;
}

/**
 * Generate trend alert based on predicted trajectory
 */
export function generateTrendAlert(
  currentScore: number,
  predictions: PredictionPoint[]
): TrendAlert | null {
  if (predictions.length < 3) return null;

  const currentZone = getRiskZone(currentScore);
  const futureScores = predictions.slice(1);
  
  // Check if trending toward red
  const daysToRed = futureScores.findIndex(p => p.zone === 'red');
  const daysToAmber = futureScores.findIndex(p => p.zone === 'amber');
  
  // Already in red
  if (currentZone === 'red') {
    const improving = futureScores[futureScores.length - 1].predictedScore < currentScore;
    if (improving) {
      return {
        type: 'improving',
        severity: 'warning',
        message: 'Your score is in the red zone but projected to improve if current patterns continue. Prioritize recovery.',
      };
    }
    return {
      type: 'rising',
      severity: 'critical',
      message: 'Your recovery burden is critically high and not projected to improve. Strongly consider rest days.',
    };
  }

  // Trending toward red within forecast window (currentZone is green or amber here)
  if (daysToRed !== -1) {
    return {
      type: 'rising',
      severity: 'critical',
      message: `At current pace, your score could enter the red zone in ${daysToRed + 1} day${daysToRed > 0 ? 's' : ''}. Consider reducing activity load.`,
      daysToRed: daysToRed + 1,
    };
  }

  // Trending toward amber (only if currently green)
  if (daysToAmber !== -1 && currentZone === 'green') {
    return {
      type: 'rising',
      severity: 'warning',
      message: `Your recovery burden is rising. You may enter the amber zone in ${daysToAmber + 1} day${daysToAmber > 0 ? 's' : ''}.`,
    };
  }

  // Score is improving
  const lastPrediction = futureScores[futureScores.length - 1];
  if (lastPrediction.predictedScore < currentScore * 0.9) {
    return {
      type: 'improving',
      severity: 'info',
      message: 'Your recovery burden is trending down. Keep up the good recovery habits!',
    };
  }

  // Stable
  return {
    type: 'stable',
    severity: 'info',
    message: 'Your recovery burden is stable. Maintain your current balance of activity and rest.',
  };
}
