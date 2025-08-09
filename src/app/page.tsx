"use client";

import React, { useState, useCallback, useEffect } from "react";
import { useApp } from "@/providers/app-provider";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";
import { generatePlanAction, regenerateDayAction } from "./actions";

import type {
  UserData,
  Strategy,
  Framework,
  ContentPlan,
  DayOfWeek,
  DailyPlan,
} from "@/lib/types";
import { DAYS_OF_WEEK, POST_TYPES } from "@/lib/types";

// --- Icon Components (using inline SVG) ---
const CopyIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
  </svg>
);

const CheckIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M20 6 9 17l-5-5"></path>
  </svg>
);

const RegenerateIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"></path>
    <path d="M21 3v5h-5"></path>
    <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"></path>
    <path d="M3 21v-5h5"></path>
  </svg>
);

// --- Main Application Component ---
const defaultStrategy: Strategy = {
  weeklyTheme: "",
  keyTalkingPoints: "",
};

const defaultFramework: Framework = DAYS_OF_WEEK.reduce((acc, day) => {
  acc[day] = { type: "none", subType: "none" };
  return acc;
}, {} as Framework);

export default function App() {
  const { user, loading: authLoading } = useApp();
  const { toast } = useToast();

  const [strategy, setStrategy] = useState<Strategy>(defaultStrategy);
  const [framework, setFramework] = useState<Framework>(defaultFramework);
  const [plan, setPlan] = useState<ContentPlan | null>(null);

  const [isDataLoading, setIsDataLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [regeneratingDay, setRegeneratingDay] = useState<DayOfWeek | null>(null);
  const [error, setError] = useState("");
  const [isCopied, setIsCopied] = useState(false);

  const loadUserData = useCallback(async () => {
    if (!user) return;
    setIsDataLoading(true);
    try {
      const userDocRef = doc(db, "users", user.uid);
      const docSnap = await getDoc(userDocRef);
      if (docSnap.exists()) {
        const data = docSnap.data() as UserData;
        setStrategy(data.strategy || defaultStrategy);
        setFramework(data.framework || defaultFramework);
        setPlan(data.plan || null);
      }
    } catch (error) {
      console.error("Error loading user data:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not load your saved data.",
      });
    } finally {
      setIsDataLoading(false);
    }
  }, [user, toast]);

  useEffect(() => {
    if (user) {
      loadUserData();
    } else if (!authLoading) {
      setIsDataLoading(false);
    }
  }, [user, authLoading, loadUserData]);

  const saveUserData = async (data: Partial<UserData>) => {
    if (!user) return;
    try {
      const userDocRef = doc(db, "users", user.uid);
      await setDoc(userDocRef, data, { merge: true });
    } catch (error) {
      console.error("Error saving user data:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not save your data.",
      });
    }
  };

  const handleSelectionChange = (
    day: DayOfWeek,
    field: "type" | "subType",
    value: string
  ) => {
    setFramework((prev) => {
      const newSelections = { ...prev };
      newSelections[day] = { ...newSelections[day], [field]: value };
      if (field === "type") {
        newSelections[day].subType = "none";
      }
      return newSelections;
    });
  };

  const isFrameworkComplete = useCallback(() => {
    return (
      strategy.weeklyTheme.trim() !== "" &&
      Object.values(framework).every((selection) => selection.type !== "none")
    );
  }, [framework, strategy.weeklyTheme]);

  const handleGeneratePlan = async () => {
    if (!isFrameworkComplete()) {
      setError(
        "Please fill in the weekly theme and select a post type for every day."
      );
      return;
    }
    setError("");
    setIsGenerating(true);
    setPlan(null);
    await saveUserData({ strategy, framework });

    const input = {
      weeklyTheme: strategy.weeklyTheme,
      keyTalkingPoints: strategy.keyTalkingPoints,
      dailyFramework: framework,
    };

    const result = await generatePlanAction(input);

    if (result.success && result.data) {
      setPlan(result.data as ContentPlan);
      await saveUserData({ plan: result.data as ContentPlan });
    } else {
      setError(result.error || "An unknown error occurred. Please try again.");
    }
    setIsGenerating(false);
  };

  const handleRegenerateDay = async (dayToRegen: DayOfWeek, index: number) => {
    if (!plan) return;
    setRegeneratingDay(dayToRegen);
    const result = await regenerateDayAction({
      weeklyTheme: strategy.weeklyTheme,
      keyTalkingPoints: strategy.keyTalkingPoints,
      dailyFramework: framework,
      dayToRegenerate: dayToRegen,
      currentPlan: plan,
    });

    if (result.success && result.data) {
      setPlan((currentPlan) => {
        if (!currentPlan) return null;
        const newPlan = [...currentPlan];
        newPlan[index] = { ...newPlan[index], prompt: result.data! };
        return newPlan;
      });
    } else {
      setError(`Failed to regenerate the prompt for ${dayToRegen}.`);
    }

    setRegeneratingDay(null);
  };

  const handleCopyToClipboard = () => {
    if (!plan || plan.length === 0) return;

    const fullPromptText =
      "Here is your 7-day post plan:\n\n" +
      plan.map((p) => `**${p.day}:**\n${p.prompt}`).join("\n\n");

    navigator.clipboard.writeText(fullPromptText).then(
      () => {
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
      },
      (err) => {
        console.error("Failed to copy text: ", err);
        setError("Failed to copy text to clipboard.");
      }
    );
  };

  if (authLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen font-sans text-slate-800">
      <div className="container mx-auto p-4 sm:p-6 md:p-8 max-w-4xl">
        <header className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900">
            Strategic Content Planner
          </h1>
          <p className="text-slate-600 mt-2 text-md sm:text-lg">
            Define your strategy, build your framework, and generate an
            interactive AI-powered content plan.
          </p>
        </header>

        <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg border border-slate-200 space-y-8">
          {/* Step 1: Strategy */}
          <div>
            <h2 className="text-xl font-semibold mb-2 text-slate-800">
              Step 1: Define Your Weekly Strategy
            </h2>
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="weeklyTheme"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Weekly Theme or Goal
                </label>
                <input
                  type="text"
                  id="weeklyTheme"
                  value={strategy.weeklyTheme}
                  onChange={(e) =>
                    setStrategy({ ...strategy, weeklyTheme: e.target.value })
                  }
                  placeholder='e.g., "Launch new summer collection"'
                  className="w-full p-3 bg-slate-100 border border-slate-200 rounded-lg shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                />
              </div>
              <div>
                <label
                  htmlFor="keyTalkingPoints"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Key Talking Points / Keywords
                </label>
                <textarea
                  id="keyTalkingPoints"
                  value={strategy.keyTalkingPoints}
                  onChange={(e) =>
                    setStrategy({
                      ...strategy,
                      keyTalkingPoints: e.target.value,
                    })
                  }
                  rows={3}
                  placeholder='e.g., "Focus on eco-friendly materials, mention free shipping, link to our blog post"'
                  className="w-full p-3 bg-slate-100 border border-slate-200 rounded-lg shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                />
              </div>
            </div>
          </div>

          {/* Step 2: Framework */}
          <div>
            <h2 className="text-xl font-semibold mb-2 text-slate-800">
              Step 2: Design Your Daily Content
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
              {isDataLoading
                ? Array.from({ length: 7 }).map((_, i) => (
                    <div key={i} className="space-y-2">
                      <div className="h-5 w-24 bg-slate-200 rounded animate-pulse" />
                      <div className="h-12 w-full bg-slate-100 rounded-lg animate-pulse" />
                    </div>
                  ))
                : DAYS_OF_WEEK.map((day) => {
                    const selectedType = POST_TYPES.find(
                      (p) => p.id === framework[day].type
                    );
                    return (
                      <div key={day} className="space-y-2">
                        <label className="block text-sm font-medium text-slate-700">
                          {day}
                        </label>
                        <select
                          id={day}
                          value={framework[day].type}
                          onChange={(e) =>
                            handleSelectionChange(day, "type", e.target.value)
                          }
                          className="w-full p-3 bg-slate-100 border border-slate-200 rounded-lg shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                        >
                          {POST_TYPES.map((pt) => (
                            <option
                              key={pt.id}
                              value={pt.id}
                              disabled={pt.id === "none"}
                            >
                              {pt.name}
                            </option>
                          ))}
                        </select>
                        {selectedType?.subTypes && (
                          <select
                            id={`${day}-subtype`}
                            value={framework[day].subType}
                            onChange={(e) =>
                              handleSelectionChange(
                                day,
                                "subType",
                                e.target.value
                              )
                            }
                            className="w-full p-3 bg-slate-100 border border-slate-200 rounded-lg shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                          >
                            <option value="none">
                              Select a specific angle...
                            </option>
                            {selectedType.subTypes.map((st) => (
                              <option key={st.id} value={st.id}>
                                {st.name}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    );
                  })}
            </div>
          </div>

          {/* Action Button */}
          <div className="pt-4 text-center">
            <button
              onClick={handleGeneratePlan}
              disabled={!isFrameworkComplete() || isGenerating}
              className="w-full sm:w-auto bg-indigo-600 text-white font-bold py-3 px-8 rounded-lg shadow-md hover:bg-indigo-700 disabled:bg-slate-400 disabled:cursor-not-allowed transition-all transform hover:scale-105 disabled:scale-100"
            >
              {isGenerating ? "Generating Full Plan..." : "Generate AI Plan"}
            </button>
            {error && (
              <p className="text-red-500 mt-4 text-sm">{error}</p>
            )}
          </div>
        </div>

        {/* Generated Plan Display */}
        {(isGenerating || (plan && plan.length > 0)) && (
          <div className="mt-8 bg-white p-6 sm:p-8 rounded-2xl shadow-lg border border-slate-200">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h2 className="text-xl font-semibold text-slate-800">
                  Step 3: Use Your Generated Plan
                </h2>
                <p className="text-slate-500 mt-1">
                  Copy the full plan or regenerate ideas for specific days.
                </p>
              </div>
              {plan && (
                <button
                  onClick={handleCopyToClipboard}
                  className="bg-slate-700 text-white p-2 rounded-lg hover:bg-slate-900 transition-colors flex items-center gap-2 text-sm"
                >
                  {isCopied ? <CheckIcon /> : <CopyIcon />}
                  <span>{isCopied ? "Copied!" : "Copy Full Plan"}</span>
                </button>
              )}
            </div>

            {isGenerating ? (
              <div className="w-full bg-slate-100 rounded-lg p-6 min-h-[200px] flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                  <p className="text-slate-600">
                    The AI is crafting your strategic plan...
                  </p>
                </div>
              </div>
            ) : (
              plan && (
                <div className="space-y-4">
                  {plan.map((p, index) => (
                    <div
                      key={p.day}
                      className="bg-slate-50 border border-slate-200 p-4 rounded-lg"
                    >
                      <div className="flex justify-between items-start">
                        <h3 className="font-bold text-slate-800">{p.day}</h3>
                        <button
                          onClick={() => handleRegenerateDay(p.day, index)}
                          disabled={!!regeneratingDay}
                          className="flex items-center gap-1.5 text-xs text-slate-600 hover:text-indigo-600 disabled:text-slate-400 disabled:cursor-wait transition-colors"
                        >
                          <RegenerateIcon />
                          {regeneratingDay === p.day
                            ? "Regenerating..."
                            : "Regenerate"}
                        </button>
                      </div>
                      {regeneratingDay === p.day ? (
                        <div className="text-sm text-slate-500 mt-2">
                          Getting a fresh idea...
                        </div>
                      ) : (
                        <p className="text-sm text-slate-700 mt-2 whitespace-pre-wrap">
                          {p.prompt}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
}