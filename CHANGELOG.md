# c.a.r.e Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.4.0] - 2026-02-07

### Added
- `src/lib/care-predictor.ts` - Risk prediction engine with 5-day CARE score forecasting
- `src/components/RiskPrediction.tsx` - Forecast chart with trend alerts and zone indicators
- `docs/ABOUT.md` - Comprehensive explanation of c.a.r.e system
- `docs/FORMULAS.md` - Detailed formula and scoring reference documentation

### Changed
- `src/pages/Integrations.tsx` - All health app integrations marked as "coming soon"
- `src/pages/Dashboard.tsx` - Added RiskPrediction component to dashboard grid
- `CHANGELOG.md` - Updated with v1.4.0 changes

---

## [1.3.0] - 2026-02-04

### Added
- `src/pages/Settings.tsx` - Settings page for profile, preferences, and integrations management
- `src/pages/Leaderboard.tsx` - Public leaderboard with ranking system
- `src/hooks/useLeaderboard.tsx` - Hook to manage leaderboard updates
- `CHANGELOG.md` - This changelog file

### Changed
- `src/App.tsx` - Added routes for `/settings` and `/leaderboard`
- `src/pages/Dashboard.tsx` - Updated branding to lowercase "c.a.r.e", added Settings and Leaderboard navigation
- `src/pages/Login.tsx` - Updated branding to lowercase "c.a.r.e"
- `src/pages/Signup.tsx` - Updated branding to lowercase "c.a.r.e"
- `src/pages/Integrations.tsx` - Updated branding to lowercase "c.a.r.e"
- `index.html` - Updated page title and meta to lowercase "c.a.r.e"

### Database
- Created `public.leaderboard` table with columns: id, user_id, display_name, care_score, streak_days, bonus_points, total_points (generated), last_entry_date, updated_at, created_at
- Added RLS policies for leaderboard (public read, user-specific write)
- Added indexes for performance on total_points and updated_at

---

## [1.2.0] - 2026-02-04

### Added
- `src/pages/Integrations.tsx` - Health app integrations management page
- `src/lib/activity-types.ts` - Activity type definitions
- `src/components/RecoveryTips.tsx` - Context-aware recovery tips component
- `src/components/WeeklySummary.tsx` - Weekly statistics and trends component
- `src/components/AIInsights.tsx` - Personalized recovery insights component
- `src/components/CSVDataManager.tsx` - CSV import/export functionality
- `supabase/functions/generate-insights/index.ts` - Edge function for generating insights
- `capacitor.config.ts` - Capacitor configuration for native mobile builds
- `instructions.txt` - Deployment and setup documentation
- `single/model.py` - Python data analysis script
- `single/requirements.txt` - Python dependencies
- `single/example_notebook.ipynb` - Jupyter notebook for data analysis

### Changed
- `src/components/DailyInputForm.tsx` - Added activity type selector
- `src/components/CareTrendChart.tsx` - Enhanced with continuous area chart and activity tooltips
- `src/hooks/useCareData.tsx` - Added activity_type support
- `src/pages/Dashboard.tsx` - Integrated new components

### Database
- Added `activity_type` column to `daily_recovery` table

---

## [1.1.0] - 2026-02-02

### Added
- `src/components/ProfileDropdown.tsx` - User profile dropdown with theme toggle
- `src/hooks/useProfile.tsx` - Profile data management hook
- `src/components/ThemeProvider.tsx` - Theme provider with dark/light/system modes

### Changed
- `src/pages/Dashboard.tsx` - Added profile dropdown to header

### Database
- Created `public.profiles` table for user profile data
- Added RLS policies for profiles table
- Created trigger `handle_new_user` for automatic profile creation

---

## [1.0.0] - 2026-02-01

### Added
- Initial release of c.a.r.e (Cumulative Activity Recovery Estimator)
- `src/pages/Dashboard.tsx` - Main dashboard with recovery tracking
- `src/pages/Login.tsx` - User authentication login page
- `src/pages/Signup.tsx` - User registration page
- `src/pages/Index.tsx` - Entry point with auth routing
- `src/components/CareScoreCard.tsx` - Visual c.a.r.e score display with risk zones
- `src/components/CareTrendChart.tsx` - Recovery trend visualization
- `src/components/DailyInputForm.tsx` - Daily recovery data entry form
- `src/hooks/useCareData.tsx` - Core data management hook
- `src/hooks/useAuth.tsx` - Authentication context and hooks
- `src/lib/care-engine.ts` - Core calculation engine (daily burden, cumulative score)
- `src/integrations/supabase/client.ts` - Supabase client configuration

### Database
- Created `public.daily_recovery` table for storing daily entries
- Added RLS policies for user data isolation
- Configured Supabase Auth with email/password

---

## Version History

| Version | Date       | Summary                                    |
|---------|------------|--------------------------------------------|
| 1.4.0   | 2026-02-07 | Risk prediction, docs, integrations update |
| 1.3.0   | 2026-02-04 | Settings, Leaderboard, lowercase branding  |
| 1.2.0   | 2026-02-04 | Integrations, insights, CSV, mobile setup  |
| 1.1.0   | 2026-02-02 | Profile management, theme toggle           |
| 1.0.0   | 2026-02-01 | Initial release with core functionality    |
