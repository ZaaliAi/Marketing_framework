
"use client";

import React, { useState, useCallback } from "react";
import { useToast } from "@/components/ui/use-toast";
import { generatePlanAction, regenerateDayAction } from "./actions";

import type {
  Strategy,
  Framework,
  ContentPlan,
  PostLabel,
} from "@/lib/types";
import { POST_LABELS, POST_TYPES } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Check, Copy, RefreshCw } from "lucide-react";

// --- Main Application Component ---
const defaultStrategy: Strategy = {
  weeklyTheme: "",
  keyTalkingPoints: "",
};

const defaultFramework: Framework = POST_LABELS.reduce((acc, label) => {
  acc[label] = { type: "none", subType: "none" };
  return acc;
}, {} as Framework);

export default function App() {
  const { toast } = useToast();

  const [strategy, setStrategy] = useState<Strategy>(defaultStrategy);
  const [framework, setFramework] = useState<Framework>(defaultFramework);
  const [plan, setPlan] = useState<ContentPlan | null>(null);

  const [isGenerating, setIsGenerating] = useState(false);
  const [regeneratingDay, setRegeneratingDay] = useState<PostLabel | null>(
    null
  );
  const [error, setError] = useState("");
  const [isCopied, setIsCopied] = useState(false);

  const handleSelectionChange = (
    label: PostLabel,
    field: "type" | "subType",
    value: string
  ) => {
    setFramework((prev) => {
      const newSelections = { ...prev };
      const daySelection = { ...newSelections[label], [field]: value };
      if (field === "type") {
        daySelection.subType = "none";
      }
      newSelections[label] = daySelection;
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

    const input = {
      weeklyTheme: String(strategy.weeklyTheme || ''), // Ensure it's a string
      keyTalkingPoints: String(strategy.keyTalkingPoints || ''),
      dailyFramework: framework,
    };
    console.log("Input sent from client to generatePlanAction:", input); // Add this line

    const result = await generatePlanAction(input);

    if (result.success && result.data) {
      setPlan(result.data as ContentPlan);
    } else if (!result.success) {
      setError(result.error || "An unknown error occurred. Please try again.");
      toast({
        variant: "destructive",
        title: "Generation Failed",
        description: result.error,
      });
    }
    setIsGenerating(false);
  };

  const handleRegenerateDay = async (labelToRegen: PostLabel) => {
    if (!plan) return;
    setRegeneratingDay(labelToRegen);
    const result = await regenerateDayAction({
      weeklyTheme: strategy.weeklyTheme,
      keyTalkingPoints: strategy.keyTalkingPoints,
      dailyFramework: framework,
      labelToRegenerate: labelToRegen,
      currentPlan: plan,
    });

    if (result.success && result.data) {
      setPlan((currentPlan) => {
        if (!currentPlan) return null;
        const newPlan = currentPlan.map((p) =>
          p.label === labelToRegen ? { ...p, prompt: result.data! } : p
        );
        return newPlan;
      });
    } else if (!result.success) {
      toast({
        variant: "destructive",
        title: "Error",
        description:
          result.error || `Failed to regenerate content for ${labelToRegen}.`,
      });
    }

    setRegeneratingDay(null);
  };

  const handleCopyToClipboard = () => {
    if (!plan || plan.length === 0) return;

    const fullPromptText =
      "Here is your 7-post plan:\n\n" +
      plan.map((p) => `**${p.label}:**\n${p.prompt}`).join("\n\n");

    navigator.clipboard.writeText(fullPromptText).then(
      () => {
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
      },
      (err) => {
        console.error("Failed to copy text: ", err);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to copy text to clipboard.",
        });
      }
    );
  };

  return (
    <div className="bg-background min-h-screen font-body text-foreground">
      <div className="container mx-auto p-4 sm:p-6 md:p-8 max-w-4xl">
        <header className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-headline font-bold text-foreground">
            Marketing Framework
          </h1>
          <p className="text-muted-foreground mt-2 text-lg sm:text-xl">
            Define your strategy, build your framework, and generate an
            AI-powered content plan.
          </p>
        </header>

        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline text-2xl">
                Step 1: Define Your Weekly Strategy
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label
                  htmlFor="weeklyTheme"
                  className="block text-sm font-medium mb-1.5"
                >
                  Weekly Theme or Goal
                </label>
                <Input
                  id="weeklyTheme"
                  value={strategy.weeklyTheme}
                  onChange={(e) =>
                    setStrategy({ ...strategy, weeklyTheme: e.target.value })
                  }
                  placeholder='e.g., "Launch new summer collection"'
                />
              </div>
              <div>
                <label
                  htmlFor="keyTalkingPoints"
                  className="block text-sm font-medium mb-1.5"
                >
                  Key Talking Points / Keywords - Optional
                </label>
                <Textarea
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
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-headline text-2xl">
                Step 2: Design Your Daily Content Framework
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                {POST_LABELS.map((label) => {
                  const selectedType = POST_TYPES.find(
                    (p) => p.id === framework[label].type
                  );
                  return (
                    <div key={label} className="space-y-3">
                      <label className="block text-sm font-medium">{label}</label>
                      <Select
                        value={framework[label].type}
                        onValueChange={(value) =>
                          handleSelectionChange(label, "type", value)
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select a post type..." />
                        </SelectTrigger>
                        <SelectContent>
                          {POST_TYPES.map((pt) => (
                            <SelectItem
                              key={pt.id}
                              value={pt.id}
                              disabled={pt.id === "none"}
                            >
                              {pt.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {selectedType?.subTypes && (
                        <Select
                          value={framework[label].subType}
                          onValueChange={(value) =>
                            handleSelectionChange(label, "subType", value)
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select a specific angle..." />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">
                              Select a specific angle...
                            </SelectItem>
                            {selectedType.subTypes.map((st) => (
                              <SelectItem key={st.id} value={st.id}>
                                {st.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <div className="pt-4 text-center">
            <Button
              onClick={handleGeneratePlan}
              disabled={!isFrameworkComplete() || isGenerating}
              size="lg"
            >
              {isGenerating ? "Generating Full Plan..." : "Generate AI Plan"}
            </Button>
            {error && <p className="text-destructive mt-4 text-sm">{error}</p>}
          </div>

          {(isGenerating || (plan && plan.length > 0)) && (
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle className="font-headline text-2xl">
                    Step 3: Your Generated Plan
                  </CardTitle>
                  {plan && (
                    <Button
                      onClick={handleCopyToClipboard}
                      variant="outline"
                      size="sm"
                    >
                      {isCopied ? <Check /> : <Copy />}
                      {isCopied ? "Copied!" : "Copy Full Plan"}
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {isGenerating ? (
                  <div className="w-full bg-muted/50 rounded-lg p-6 min-h-[200px] flex items-center justify-center">
                    <div className="flex flex-col items-center gap-4">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                      <p className="text-muted-foreground">
                        The AI is crafting your strategic plan...
                      </p>
                    </div>
                  </div>
                ) : (
                  plan && (
                    <div className="space-y-4">
                      {plan.map((p) => (
                        <div
                          key={p.label}
                          className="bg-muted/50 border rounded-lg p-4"
                        >
                          <div className="flex justify-between items-start">
                            <h3 className="font-bold text-lg">{p.label}</h3>
                            <Button
                              onClick={() => handleRegenerateDay(p.label)}
                              disabled={!!regeneratingDay}
                              variant="ghost"
                              size="sm"
                              className="gap-1.5"
                            >
                              <RefreshCw
                                className={
                                  regeneratingDay === p.label
                                    ? "animate-spin"
                                    : ""
                                }
                              />
                              {regeneratingDay === p.label
                                ? "Regenerating..."
                                : "Regenerate"}
                            </Button>
                          </div>
                          {regeneratingDay === p.label ? (
                            <div className="text-sm text-muted-foreground mt-2">
                              Getting a fresh idea...
                            </div>
                          ) : (
                            <p className="text-sm text-foreground/80 mt-2 whitespace-pre-wrap font-body">
                              {p.prompt}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
