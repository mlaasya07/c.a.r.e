import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface DailyEntry {
  date: string;
  care_score: number;
  daily_burden: number;
  activity_load: number;
  sleep_score: number;
  fatigue_level: number;
  stress_level: number;
  activity_type?: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { entries, currentScore } = await req.json() as {
      entries: DailyEntry[];
      currentScore: number;
    };

    const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");
    if (!GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is not configured");
    }

    const recentEntries = entries.slice(-14);

    const avgSleep =
      recentEntries.reduce((sum, e) => sum + e.sleep_score, 0) /
      recentEntries.length;

    const avgBurden =
      recentEntries.reduce((sum, e) => sum + e.daily_burden, 0) /
      recentEntries.length;

    const avgActivity =
      recentEntries.reduce((sum, e) => sum + e.activity_load, 0) /
      recentEntries.length;

    const firstHalf = recentEntries.slice(
      0,
      Math.floor(recentEntries.length / 2)
    );

    const secondHalf = recentEntries.slice(
      Math.floor(recentEntries.length / 2)
    );

    const firstHalfAvg =
      firstHalf.reduce((sum, e) => sum + e.care_score, 0) /
      (firstHalf.length || 1);

    const secondHalfAvg =
      secondHalf.reduce((sum, e) => sum + e.care_score, 0) /
      (secondHalf.length || 1);

    const trend = secondHalfAvg - firstHalfAvg;

    const activityCounts: Record<string, number> = {};
    recentEntries.forEach((e) => {
      const type = e.activity_type || "general";
      activityCounts[type] = (activityCounts[type] || 0) + 1;
    });

    const systemPrompt = `You are a sports science and recovery expert assistant for the CARE app.

CARE Score Zones:
- Green (0-30): Healthy recovery burden
- Amber (31-60): Rising strain
- Red (61-100): High burden

Be specific, empathetic, and actionable. Use markdown with bold highlights.`;

    const userPrompt = `
Current CARE Score: ${currentScore.toFixed(1)}
Average Sleep: ${avgSleep.toFixed(1)}/10
Average Daily Burden: ${avgBurden.toFixed(1)}
Average Activity Load: ${avgActivity.toFixed(1)}/10
Trend: ${trend > 0 ? "Increasing" : trend < 0 ? "Decreasing" : "Stable"} (${trend.toFixed(1)})

Activity breakdown:
${Object.entries(activityCounts)
  .map(([k, v]) => `${k}: ${v} days`)
  .join(", ")}

Provide recovery insights and 2–3 recommendations.
`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: `${systemPrompt}\n\n${userPrompt}`,
                },
              ],
            },
          ],
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Gemini error:", errorText);
      throw new Error("Gemini API request failed");
    }

    const data = await response.json();

    const insight =
      data.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Unable to generate insights.";

    return new Response(JSON.stringify({ insight }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({ error: (error as Error).message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
