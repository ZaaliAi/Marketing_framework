"use client";

import React, { useState, useEffect, useCallback } from "react";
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
  PostType,
  SubType,
} from "@/lib/types";
import {
  DAYS_OF_WEEK,
  POST_TYPES,
  SUB_TYPES,
  ICONS,
} from "@/lib/types";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Copy,
  Loader2,
  Megaphone,
  RefreshCw,
  Sparkles,
} from "lucide-react";

const defaultFramework: Framework = DAYS_OF_WEEK.reduce((acc, day, i) => {
  acc[day] = {
    postType: POST_TYPES[i % POST_TYPES.length],
    subType: SUB_TYPES[i % SUB_TYPES.length],
  };
  return acc;
}, {} as Framework);

const defaultStrategy: Strategy = {
  weeklyTheme: "",
  keyTalkingPoints: "",
};

export default function MarketingFrameworkPage() {
  const { user, loading: authLoading } = useApp();
  const { toast } = useToast();

  const [strategy, setStrategy] = useState<Strategy>(defaultStrategy);
  const [framework, setFramework] = useState<Framework>(defaultFramework);
  const [plan, setPlan] = useState<ContentPlan | null>(null);

  const [isDataLoading, setIsDataLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [regeneratingDay, setRegeneratingDay] = useState<DayOfWeek | null>(null);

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

  const handleStrategyChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setStrategy((prev) => ({ ...prev, [name]: value }));
  };

  const handleFrameworkChange = (
    day: DayOfWeek,
    field: "postType" | "subType",
    value: PostType | SubType
  ) => {
    setFramework((prev) => ({
      ...prev,
      [day]: { ...prev[day], [field]: value },
    }));
  };

  const handleGeneratePlan = async () => {
    if (!strategy.weeklyTheme || !strategy.keyTalkingPoints) {
      toast({
        variant: "destructive",
        title: "Missing Information",
        description: "Please define your weekly theme and key talking points.",
      });
      return;
    }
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
      toast({
        title: "Success!",
        description: "Your new content plan has been generated.",
      });
    } else {
      toast({
        variant: "destructive",
        title: "Generation Failed",
        description:
          result.error || "An unknown error occurred.",
      });
    }
    setIsGenerating(false);
  };

  const handleRegenerateDay = async (day: DayOfWeek) => {
    if (!plan) return;
    setRegeneratingDay(day);

    const input = {
      weeklyTheme: strategy.weeklyTheme,
      keyTalkingPoints: strategy.keyTalkingPoints,
      dayOfWeek: day,
      postType: framework[day].postType,
      postSubtype: framework[day].subType,
      existingContent: plan[day].contentIdea,
    };

    const result = await regenerateDayAction(input);

    if (result.success && result.data) {
      const newPlan = {
        ...plan,
        [day]: { contentIdea: result.data.regeneratedContent },
      };
      setPlan(newPlan);
      await saveUserData({ plan: newPlan });
      toast({
        title: "Content Regenerated",
        description: `New content for ${day} is ready.`,
      });
    } else {
      toast({
        variant: "destructive",
        title: "Regeneration Failed",
        description:
          result.error || "An unknown error occurred.",
      });
    }
    setRegeneratingDay(null);
  };

  const handleCopyPlan = () => {
    if (!plan) return;
    const planText = DAYS_OF_WEEK.map(
      (day) =>
        `## ${day}: ${framework[day].postType} - ${framework[day].subType}\n\n${plan[day].contentIdea}`
    ).join("\n\n---\n\n");

    navigator.clipboard.writeText(planText);
    toast({
      title: "Copied to Clipboard!",
      description: "Your 7-day content plan is ready to be pasted.",
    });
  };

  if (authLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <main className="container mx-auto px-4 py-8 md:py-12">
      <header className="text-center mb-12">
        <div className="inline-flex items-center gap-4 mb-4">
          <Megaphone className="h-10 w-10 text-primary" />
          <h1 className="font-headline text-4xl md:text-5xl font-bold tracking-tighter">
            Marketing Framework
          </h1>
        </div>
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
          Define your strategy, and let our AI craft a tailored 7-day content
          plan to engage your audience.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 lg:gap-12">
        <aside className="space-y-8 mb-12 lg:mb-0">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="font-headline text-2xl flex items-center gap-2">
                1. Define Your Strategy
              </CardTitle>
              <CardDescription>
                Set the theme and keywords for the week.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="weeklyTheme">Weekly Theme / Goal</Label>
                <Input
                  id="weeklyTheme"
                  name="weeklyTheme"
                  placeholder="e.g., 'Launch of our new eco-friendly product line'"
                  value={strategy.weeklyTheme}
                  onChange={handleStrategyChange}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="keyTalkingPoints">
                  Key Talking Points / Keywords
                </Label>
                <Textarea
                  id="keyTalkingPoints"
                  name="keyTalkingPoints"
                  placeholder="e.g., 'sustainability, recycled materials, minimalist design, conscious consumerism'"
                  className="min-h-[100px]"
                  value={strategy.keyTalkingPoints}
                  onChange={handleStrategyChange}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="font-headline text-2xl">
                2. Set Your Daily Framework
              </CardTitle>
              <CardDescription>
                Choose the type of content for each day.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {isDataLoading ? (
                Array.from({ length: 7 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-4">
                    <Skeleton className="h-8 w-24" />
                    <Skeleton className="h-10 flex-1" />
                    <Skeleton className="h-10 flex-1" />
                  </div>
                ))
              ) : (
                DAYS_OF_WEEK.map((day) => (
                  <div
                    key={day}
                    className="grid grid-cols-3 items-center gap-2 md:gap-4"
                  >
                    <Label className="font-semibold">{day}</Label>
                    <Select
                      value={framework[day].postType}
                      onValueChange={(value: PostType) =>
                        handleFrameworkChange(day, "postType", value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Post Type" />
                      </SelectTrigger>
                      <SelectContent>
                        {POST_TYPES.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Select
                      value={framework[day].subType}
                      onValueChange={(value: SubType) =>
                        handleFrameworkChange(day, "subType", value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sub-Type" />
                      </SelectTrigger>
                      <SelectContent>
                        {SUB_TYPES.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Button
            size="lg"
            className="w-full font-bold text-lg bg-accent hover:bg-accent/90"
            onClick={handleGeneratePlan}
            disabled={isGenerating}
          >
            {isGenerating ? (
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            ) : (
              <Sparkles className="mr-2 h-5 w-5" />
            )}
            Generate Content Plan
          </Button>
        </aside>

        <section>
          <div className="sticky top-8">
            <Card className="shadow-lg min-h-[500px]">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="font-headline text-2xl">
                    3. Your 7-Day Content Plan
                  </CardTitle>
                  <CardDescription>
                    AI-generated content based on your strategy.
                  </CardDescription>
                </div>
                {plan && (
                  <Button variant="outline" size="sm" onClick={handleCopyPlan}>
                    <Copy className="mr-2 h-4 w-4" />
                    Copy Plan
                  </Button>
                )}
              </CardHeader>
              <CardContent>
                {isGenerating || (isDataLoading && !plan) ? (
                  <div className="space-y-4">
                    {Array.from({ length: 7 }).map((_, i) => (
                      <div key={i} className="space-y-2 rounded-lg border p-4">
                        <div className="flex justify-between items-center">
                          <Skeleton className="h-5 w-1/4" />
                          <Skeleton className="h-5 w-1/3" />
                        </div>
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-5/6" />
                      </div>
                    ))}
                  </div>
                ) : plan ? (
                  <div className="space-y-4">
                    {DAYS_OF_WEEK.map((day) => {
                      const Icon = ICONS[framework[day].postType];
                      const isRegen = regeneratingDay === day;
                      return (
                        <div
                          key={day}
                          className="space-y-3 rounded-lg border p-4 transition-all"
                        >
                          <div className="flex justify-between items-center">
                            <h3 className="font-bold text-md font-headline">
                              {day}
                            </h3>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Icon className="h-4 w-4" />
                              <span>
                                {framework[day].postType}:{" "}
                                {framework[day].subType}
                              </span>
                            </div>
                          </div>
                          <p className="text-foreground/90 whitespace-pre-wrap">
                            {plan[day].contentIdea}
                          </p>
                          <div className="flex justify-end">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRegenerateDay(day)}
                              disabled={isRegen}
                            >
                              {isRegen ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              ) : (
                                <RefreshCw className="mr-2 h-4 w-4" />
                              )}
                              Regenerate
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center text-center h-[400px]">
                    <Sparkles className="h-16 w-16 text-muted-foreground/30 mb-4" />
                    <h3 className="font-headline text-xl font-semibold">
                      Your plan awaits
                    </h3>
                    <p className="text-muted-foreground">
                      Fill in your strategy and click
                      <br /> "Generate Content Plan" to start.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </section>
      </div>
    </main>
  );
}
