// CARE Engine - Cumulative Activity Recovery Estimator
// Core logic for computing recovery burden and CARE scores

export interface DailyInput {
  activity_load: number; // 0-10
  sleep_score: number; // 0-10
  fatigue_level: number; // 1-5
  stress_level: number; // 1-5
}

export interface CareResult {
  daily_burden: number;
  care_score: number;
  risk_zone: 'green' | 'amber' | 'red';
}

/**
 * Calculate daily burden from inputs
 * Formula: (0.5 × activity_load) + (0.3 × fatigue_level) + (0.2 × stress_level) - (0.6 × sleep_score)
 * Clamped between 0 and 10
 */
export function calculateDailyBurden(input: DailyInput): number {
  const burden = 
    (0.5 * input.activity_load) +
    (0.3 * input.fatigue_level) +
    (0.2 * input.stress_level) -
    (0.6 * input.sleep_score);
  
  return Math.max(0, Math.min(10, burden));
}

/**
 * Calculate new CARE score using time decay model
 * Formula: CARE_today = (CARE_yesterday × 0.85) + daily_burden
 * Clamped between 0 and 100
 */
export function calculateCareScore(previousCareScore: number, dailyBurden: number): number {
  const newScore = (previousCareScore * 0.85) + dailyBurden;
  return Math.max(0, Math.min(100, newScore));
}

/**
 * Classify risk zone based on CARE score
 * 0-30: Green (Healthy)
 * 31-60: Amber (Rising strain)
 * 61-100: Red (High recovery burden)
 */
export function getRiskZone(careScore: number): 'green' | 'amber' | 'red' {
  if (careScore <= 30) return 'green';
  if (careScore <= 60) return 'amber';
  return 'red';
}

/**
 * Get risk zone label for display
 */
export function getRiskZoneLabel(zone: 'green' | 'amber' | 'red'): string {
  switch (zone) {
    case 'green': return 'Healthy';
    case 'amber': return 'Rising Strain';
    case 'red': return 'High Burden';
  }
}

/**
 * Get risk zone description
 */
export function getRiskZoneDescription(zone: 'green' | 'amber' | 'red'): string {
  switch (zone) {
    case 'green': 
      return 'Your recovery burden is low. Continue maintaining good recovery habits.';
    case 'amber': 
      return 'Your recovery burden is rising. Consider prioritizing rest and reducing strain.';
    case 'red': 
      return 'Your recovery burden is high. Strongly recommend reducing activity and focusing on recovery.';
  }
}

/**
 * Complete CARE calculation
 */
export function computeCare(input: DailyInput, previousCareScore: number = 0): CareResult {
  const daily_burden = calculateDailyBurden(input);
  const care_score = calculateCareScore(previousCareScore, daily_burden);
  const risk_zone = getRiskZone(care_score);
  
  return { daily_burden, care_score, risk_zone };
}