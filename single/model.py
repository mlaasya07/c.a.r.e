"""
C.A.R.E - Cumulative Activity Recovery Estimator
Data Science Notebook / Standalone Analysis Tool

This Python module mirrors the TypeScript CARE engine for local data analysis.
Use this in Jupyter notebooks for exploring recovery patterns and generating insights.

Installation:
    pip install pandas numpy matplotlib seaborn scikit-learn

Usage:
    from model import CareEngine, load_csv, analyze_recovery
    
    # Load your exported CSV
    df = load_csv('care_export.csv')
    
    # Analyze patterns
    insights = analyze_recovery(df)
"""

import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from typing import Dict, List, Tuple, Optional
from dataclasses import dataclass
from enum import Enum

# ============================================================================
# CARE ENGINE - Core Formulas
# ============================================================================

class RiskZone(Enum):
    GREEN = "green"    # 0-30: Healthy
    AMBER = "amber"    # 31-60: Rising strain
    RED = "red"        # 61-100: High recovery burden


@dataclass
class DailyInput:
    """Daily recovery input data"""
    activity_load: float  # 0-10
    sleep_score: float    # 0-10
    fatigue_level: float  # 1-5
    stress_level: float   # 1-5
    activity_type: str = "general"


@dataclass
class CareResult:
    """Result of CARE calculation"""
    daily_burden: float
    care_score: float
    risk_zone: RiskZone


class CareEngine:
    """
    C.A.R.E Engine - Cumulative Activity Recovery Estimator
    
    Calculates recovery burden using a time-decay model that makes
    cumulative recovery neglect visible before it becomes damage.
    """
    
    # Weights for daily burden calculation
    ACTIVITY_WEIGHT = 0.5
    FATIGUE_WEIGHT = 0.3
    STRESS_WEIGHT = 0.2
    SLEEP_WEIGHT = 0.6
    
    # Time decay factor (15% recovery per day)
    DECAY_FACTOR = 0.85
    
    # Risk zone thresholds
    GREEN_MAX = 30
    AMBER_MAX = 60
    
    @staticmethod
    def calculate_daily_burden(input_data: DailyInput) -> float:
        """
        Calculate daily burden from inputs.
        
        Formula: (0.5 × activity_load) + (0.3 × fatigue_level) + 
                 (0.2 × stress_level) - (0.6 × sleep_score)
        
        Returns: Burden value clamped between 0 and 10
        """
        burden = (
            CareEngine.ACTIVITY_WEIGHT * input_data.activity_load +
            CareEngine.FATIGUE_WEIGHT * input_data.fatigue_level +
            CareEngine.STRESS_WEIGHT * input_data.stress_level -
            CareEngine.SLEEP_WEIGHT * input_data.sleep_score
        )
        return max(0, min(10, burden))
    
    @staticmethod
    def calculate_care_score(previous_score: float, daily_burden: float) -> float:
        """
        Calculate new CARE score using time decay model.
        
        Formula: CARE_today = (CARE_yesterday × 0.85) + daily_burden
        
        Returns: CARE score clamped between 0 and 100
        """
        new_score = (previous_score * CareEngine.DECAY_FACTOR) + daily_burden
        return max(0, min(100, new_score))
    
    @staticmethod
    def get_risk_zone(care_score: float) -> RiskZone:
        """
        Classify risk zone based on CARE score.
        
        0-30: Green (Healthy)
        31-60: Amber (Rising strain)  
        61-100: Red (High recovery burden)
        """
        if care_score <= CareEngine.GREEN_MAX:
            return RiskZone.GREEN
        elif care_score <= CareEngine.AMBER_MAX:
            return RiskZone.AMBER
        return RiskZone.RED
    
    @staticmethod
    def compute(input_data: DailyInput, previous_score: float = 0) -> CareResult:
        """Complete CARE calculation"""
        daily_burden = CareEngine.calculate_daily_burden(input_data)
        care_score = CareEngine.calculate_care_score(previous_score, daily_burden)
        risk_zone = CareEngine.get_risk_zone(care_score)
        
        return CareResult(
            daily_burden=daily_burden,
            care_score=care_score,
            risk_zone=risk_zone
        )


# ============================================================================
# DATA LOADING & PROCESSING
# ============================================================================

def load_csv(filepath: str) -> pd.DataFrame:
    """
    Load C.A.R.E export CSV file.
    
    Expected columns:
    - date, activity_load, sleep_score, fatigue_level, stress_level,
      activity_type, daily_burden, care_score
    """
    df = pd.read_csv(filepath, parse_dates=['date'])
    df = df.sort_values('date').reset_index(drop=True)
    
    # Ensure numeric types
    numeric_cols = ['activity_load', 'sleep_score', 'fatigue_level', 
                    'stress_level', 'daily_burden', 'care_score']
    for col in numeric_cols:
        if col in df.columns:
            df[col] = pd.to_numeric(df[col], errors='coerce')
    
    return df


def recalculate_care_scores(df: pd.DataFrame) -> pd.DataFrame:
    """
    Recalculate all CARE scores from raw inputs.
    Useful for validating data or applying formula changes.
    """
    df = df.copy().sort_values('date').reset_index(drop=True)
    
    previous_score = 0
    recalculated_burdens = []
    recalculated_scores = []
    
    for _, row in df.iterrows():
        input_data = DailyInput(
            activity_load=row['activity_load'],
            sleep_score=row['sleep_score'],
            fatigue_level=row['fatigue_level'],
            stress_level=row['stress_level'],
            activity_type=row.get('activity_type', 'general')
        )
        
        result = CareEngine.compute(input_data, previous_score)
        recalculated_burdens.append(result.daily_burden)
        recalculated_scores.append(result.care_score)
        previous_score = result.care_score
    
    df['daily_burden_calc'] = recalculated_burdens
    df['care_score_calc'] = recalculated_scores
    
    return df


# ============================================================================
# ANALYSIS & INSIGHTS
# ============================================================================

def analyze_recovery(df: pd.DataFrame) -> Dict:
    """
    Comprehensive recovery analysis.
    
    Returns dictionary with:
    - summary: Overall statistics
    - trends: Weekly/monthly trends
    - correlations: Factor correlations
    - risk_distribution: Time in each zone
    - recommendations: AI-ready insights
    """
    if df.empty:
        return {"error": "No data to analyze"}
    
    analysis = {
        "summary": _calculate_summary(df),
        "trends": _calculate_trends(df),
        "correlations": _calculate_correlations(df),
        "risk_distribution": _calculate_risk_distribution(df),
        "activity_analysis": _analyze_activities(df),
        "recommendations": _generate_recommendations(df)
    }
    
    return analysis


def _calculate_summary(df: pd.DataFrame) -> Dict:
    """Calculate summary statistics"""
    return {
        "total_days": len(df),
        "date_range": {
            "start": df['date'].min().strftime('%Y-%m-%d'),
            "end": df['date'].max().strftime('%Y-%m-%d')
        },
        "averages": {
            "care_score": round(df['care_score'].mean(), 2),
            "daily_burden": round(df['daily_burden'].mean(), 2),
            "activity_load": round(df['activity_load'].mean(), 2),
            "sleep_score": round(df['sleep_score'].mean(), 2),
            "fatigue_level": round(df['fatigue_level'].mean(), 2),
            "stress_level": round(df['stress_level'].mean(), 2)
        },
        "current_score": round(df['care_score'].iloc[-1], 2),
        "current_zone": CareEngine.get_risk_zone(df['care_score'].iloc[-1]).value,
        "peak_score": round(df['care_score'].max(), 2),
        "lowest_score": round(df['care_score'].min(), 2)
    }


def _calculate_trends(df: pd.DataFrame) -> Dict:
    """Calculate weekly trends"""
    df = df.copy()
    df['week'] = df['date'].dt.isocalendar().week
    df['year'] = df['date'].dt.year
    
    weekly = df.groupby(['year', 'week']).agg({
        'care_score': 'mean',
        'daily_burden': 'mean',
        'activity_load': 'mean',
        'sleep_score': 'mean'
    }).round(2)
    
    # Calculate week-over-week change
    if len(weekly) >= 2:
        latest_week = weekly.iloc[-1]
        prev_week = weekly.iloc[-2]
        trend = {
            "care_score_change": round(latest_week['care_score'] - prev_week['care_score'], 2),
            "direction": "increasing" if latest_week['care_score'] > prev_week['care_score'] else "decreasing"
        }
    else:
        trend = {"care_score_change": 0, "direction": "stable"}
    
    return {
        "weekly_averages": weekly.to_dict(),
        "week_over_week": trend
    }


def _calculate_correlations(df: pd.DataFrame) -> Dict:
    """Calculate correlations between factors and CARE score"""
    factors = ['activity_load', 'sleep_score', 'fatigue_level', 'stress_level']
    correlations = {}
    
    for factor in factors:
        if factor in df.columns:
            corr = df[factor].corr(df['care_score'])
            correlations[factor] = round(corr, 3)
    
    return correlations


def _calculate_risk_distribution(df: pd.DataFrame) -> Dict:
    """Calculate time spent in each risk zone"""
    total = len(df)
    
    green = len(df[df['care_score'] <= 30])
    amber = len(df[(df['care_score'] > 30) & (df['care_score'] <= 60)])
    red = len(df[df['care_score'] > 60])
    
    return {
        "green": {"days": green, "percentage": round(green/total*100, 1)},
        "amber": {"days": amber, "percentage": round(amber/total*100, 1)},
        "red": {"days": red, "percentage": round(red/total*100, 1)}
    }


def _analyze_activities(df: pd.DataFrame) -> Dict:
    """Analyze recovery burden by activity type"""
    if 'activity_type' not in df.columns:
        return {}
    
    activity_stats = df.groupby('activity_type').agg({
        'daily_burden': ['mean', 'count'],
        'care_score': 'mean'
    }).round(2)
    
    # Find most and least impactful activities
    burden_by_activity = df.groupby('activity_type')['daily_burden'].mean()
    
    return {
        "by_activity": activity_stats.to_dict(),
        "highest_burden": burden_by_activity.idxmax() if not burden_by_activity.empty else None,
        "lowest_burden": burden_by_activity.idxmin() if not burden_by_activity.empty else None
    }


def _generate_recommendations(df: pd.DataFrame) -> List[str]:
    """Generate personalized recommendations based on data patterns"""
    recommendations = []
    
    summary = _calculate_summary(df)
    current_score = summary["current_score"]
    avg_sleep = summary["averages"]["sleep_score"]
    avg_stress = summary["averages"]["stress_level"]
    
    # Zone-based recommendations
    if current_score > 60:
        recommendations.append("⚠️ HIGH PRIORITY: Your recovery burden is elevated. Consider taking 1-2 rest days.")
        recommendations.append("Reduce training intensity by 30-40% this week.")
    elif current_score > 30:
        recommendations.append("Your strain is rising. Monitor closely and prioritize recovery.")
    else:
        recommendations.append("✅ Your recovery status is healthy. Maintain current habits.")
    
    # Sleep-based recommendations
    if avg_sleep < 6:
        recommendations.append("🛏️ Sleep quality is low (avg {:.1f}/10). Aim for 7-8 hours.".format(avg_sleep))
    elif avg_sleep >= 8:
        recommendations.append("💤 Excellent sleep habits! This is supporting your recovery.")
    
    # Stress-based recommendations
    if avg_stress > 3.5:
        recommendations.append("🧘 Stress levels are elevated. Consider mindfulness or breathing exercises.")
    
    # Trend-based recommendations
    recent = df.tail(7)
    older = df.tail(14).head(7) if len(df) >= 14 else df.head(7)
    
    if len(recent) > 0 and len(older) > 0:
        recent_avg = recent['care_score'].mean()
        older_avg = older['care_score'].mean()
        
        if recent_avg > older_avg + 5:
            recommendations.append("📈 Your CARE score is trending upward. Plan for extra recovery soon.")
        elif recent_avg < older_avg - 5:
            recommendations.append("📉 Your CARE score is improving! Keep up the good recovery practices.")
    
    return recommendations


# ============================================================================
# VISUALIZATION HELPERS (for Jupyter notebooks)
# ============================================================================

def plot_care_trend(df: pd.DataFrame, figsize: Tuple[int, int] = (12, 6)):
    """
    Plot CARE score trend with risk zones.
    
    Requires: matplotlib, seaborn
    
    Usage:
        import matplotlib.pyplot as plt
        plot_care_trend(df)
        plt.show()
    """
    try:
        import matplotlib.pyplot as plt
        import matplotlib.dates as mdates
    except ImportError:
        print("Please install matplotlib: pip install matplotlib")
        return
    
    fig, ax = plt.subplots(figsize=figsize)
    
    # Plot risk zone backgrounds
    ax.axhspan(0, 30, alpha=0.2, color='green', label='Green Zone (Healthy)')
    ax.axhspan(30, 60, alpha=0.2, color='orange', label='Amber Zone (Rising Strain)')
    ax.axhspan(60, 100, alpha=0.2, color='red', label='Red Zone (High Burden)')
    
    # Plot CARE score line
    ax.plot(df['date'], df['care_score'], 'b-', linewidth=2, label='CARE Score')
    ax.fill_between(df['date'], df['care_score'], alpha=0.3)
    
    # Formatting
    ax.set_xlabel('Date')
    ax.set_ylabel('CARE Score')
    ax.set_title('C.A.R.E - Cumulative Activity Recovery Estimator')
    ax.set_ylim(0, 100)
    ax.legend(loc='upper right')
    ax.xaxis.set_major_formatter(mdates.DateFormatter('%b %d'))
    plt.xticks(rotation=45)
    plt.tight_layout()
    
    return fig, ax


def plot_factor_correlations(df: pd.DataFrame, figsize: Tuple[int, int] = (10, 8)):
    """
    Plot correlation heatmap of recovery factors.
    
    Requires: matplotlib, seaborn
    """
    try:
        import matplotlib.pyplot as plt
        import seaborn as sns
    except ImportError:
        print("Please install seaborn: pip install seaborn")
        return
    
    factors = ['activity_load', 'sleep_score', 'fatigue_level', 
               'stress_level', 'daily_burden', 'care_score']
    
    corr_matrix = df[factors].corr()
    
    fig, ax = plt.subplots(figsize=figsize)
    sns.heatmap(corr_matrix, annot=True, cmap='RdYlGn_r', center=0,
                square=True, ax=ax, vmin=-1, vmax=1)
    ax.set_title('C.A.R.E Factor Correlations')
    plt.tight_layout()
    
    return fig, ax


def plot_weekly_summary(df: pd.DataFrame, figsize: Tuple[int, int] = (12, 8)):
    """
    Plot weekly summary with multiple metrics.
    
    Requires: matplotlib
    """
    try:
        import matplotlib.pyplot as plt
    except ImportError:
        print("Please install matplotlib: pip install matplotlib")
        return
    
    df = df.copy()
    df['week'] = df['date'].dt.isocalendar().week.astype(str) + '-' + df['date'].dt.year.astype(str)
    
    weekly = df.groupby('week').agg({
        'care_score': 'mean',
        'activity_load': 'mean',
        'sleep_score': 'mean'
    })
    
    fig, axes = plt.subplots(3, 1, figsize=figsize, sharex=True)
    
    axes[0].bar(weekly.index, weekly['care_score'], color='steelblue')
    axes[0].axhline(y=30, color='green', linestyle='--', alpha=0.7)
    axes[0].axhline(y=60, color='red', linestyle='--', alpha=0.7)
    axes[0].set_ylabel('CARE Score')
    axes[0].set_title('Weekly C.A.R.E Summary')
    
    axes[1].bar(weekly.index, weekly['activity_load'], color='coral')
    axes[1].set_ylabel('Activity Load')
    
    axes[2].bar(weekly.index, weekly['sleep_score'], color='mediumpurple')
    axes[2].set_ylabel('Sleep Score')
    axes[2].set_xlabel('Week')
    
    plt.xticks(rotation=45)
    plt.tight_layout()
    
    return fig, axes


# ============================================================================
# EXAMPLE USAGE
# ============================================================================

if __name__ == "__main__":
    # Example: Generate sample data
    print("C.A.R.E - Cumulative Activity Recovery Estimator")
    print("=" * 50)
    
    # Simulate 30 days of data
    np.random.seed(42)
    dates = pd.date_range(end=datetime.now(), periods=30, freq='D')
    
    sample_data = []
    previous_score = 0
    
    for date in dates:
        input_data = DailyInput(
            activity_load=np.random.randint(3, 9),
            sleep_score=np.random.randint(5, 10),
            fatigue_level=np.random.randint(1, 5),
            stress_level=np.random.randint(1, 4),
            activity_type=np.random.choice(['strength', 'cardio', 'rest', 'yoga'])
        )
        
        result = CareEngine.compute(input_data, previous_score)
        
        sample_data.append({
            'date': date,
            'activity_load': input_data.activity_load,
            'sleep_score': input_data.sleep_score,
            'fatigue_level': input_data.fatigue_level,
            'stress_level': input_data.stress_level,
            'activity_type': input_data.activity_type,
            'daily_burden': result.daily_burden,
            'care_score': result.care_score
        })
        
        previous_score = result.care_score
    
    df = pd.DataFrame(sample_data)
    
    # Run analysis
    insights = analyze_recovery(df)
    
    print("\n📊 SUMMARY")
    print("-" * 30)
    print(f"Total days tracked: {insights['summary']['total_days']}")
    print(f"Current CARE Score: {insights['summary']['current_score']}")
    print(f"Current Zone: {insights['summary']['current_zone'].upper()}")
    print(f"Average Sleep: {insights['summary']['averages']['sleep_score']}/10")
    
    print("\n⚡ RISK DISTRIBUTION")
    print("-" * 30)
    for zone, data in insights['risk_distribution'].items():
        print(f"  {zone.upper()}: {data['days']} days ({data['percentage']}%)")
    
    print("\n💡 RECOMMENDATIONS")
    print("-" * 30)
    for rec in insights['recommendations']:
        print(f"  {rec}")
    
    print("\n✅ Analysis complete! Use plot_care_trend(df) in Jupyter to visualize.")
