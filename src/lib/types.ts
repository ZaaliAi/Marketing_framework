import { FileText, Image, Video } from "lucide-react";
import type { ElementType } from "react";

export const DAYS_OF_WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;
export type DayOfWeek = typeof DAYS_OF_WEEK[number];

export const POST_TYPES = ["Image", "Text", "Video"] as const;
export type PostType = typeof POST_TYPES[number];

export const SUB_TYPES = ["Quote", "Question", "Tutorial", "Announcement", "Behind-the-Scenes"] as const;
export type SubType = typeof SUB_TYPES[number];

export const ICONS: Record<PostType, ElementType> = {
    Image: Image,
    Text: FileText,
    Video: Video,
};

export interface DailyFramework {
  postType: PostType;
  subType: SubType;
}

export type Framework = Record<DayOfWeek, DailyFramework>;

export interface Strategy {
  weeklyTheme: string;
  keyTalkingPoints: string;
}

export interface DailyContent {
    contentIdea: string;
}

export type ContentPlan = Record<DayOfWeek, DailyContent>;

export interface UserData {
  strategy: Strategy;
  framework: Framework;
  plan?: ContentPlan | null;
}
