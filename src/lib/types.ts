import type { SVGProps } from "react";

export type Icon = (props: SVGProps<SVGSVGElement>) => JSX.Element;

export interface SubType {
  id: string;
  name: string;
}

export interface PostType {
  id: string;
  name: string;
  subTypes?: SubType[];
}

export const POST_TYPES: PostType[] = [
  { id: 'none', name: 'Select a post type...' },
  { id: 'engagement', name: 'Engagement Post', subTypes: [
    { id: 'poll', name: 'Run a Poll or Quiz' },
    { id: 'question', name: 'Ask an Open-Ended Question' },
    { id: 'this_or_that', name: 'This or That' },
  ]},
  { id: 'awareness', name: 'Brand Awareness Post', subTypes: [
    { id: 'behind_the_scenes', name: 'Behind the Scenes' },
    { id: 'mission_values', name: 'Share Mission/Values' },
    { id: 'team_spotlight', name: 'Team Spotlight' },
  ]},
  { id: 'education', name: 'Educational / Value Post', subTypes: [
    { id: 'tips_tricks', name: 'Tips & Tricks Carousel' },
    { id: 'myth_busting', name: 'Myth Busting' },
    { id: 'how_to_guide', name: 'Quick How-To Guide' },
  ]},
  { id: 'promotion', name: 'Promotional / Sales Post', subTypes: [
    { id: 'product_benefit', name: 'Showcase a Product Benefit' },
    { id: 'flash_sale', name: 'Announce a Flash Sale' },
    { id: 'testimonial_highlight', name: 'Highlight a Testimonial' },
  ]},
  { id: 'storytelling', name: 'Storytelling / Relatable Post' },
  { id: 'ugc', name: 'User-Generated Content (UGC) & Social Proof' },
  { id: 'trending', name: 'Trending / Real-Time Content' },
  { id: 'community', name: 'Community & Relationship Building' },
];

export const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;
export type DayOfWeek = (typeof DAYS_OF_WEEK)[number];

export interface DailySelection {
  type: string;
  subType: string;
}

export type Framework = Record<DayOfWeek, DailySelection>;

export interface Strategy {
  weeklyTheme: string;
  keyTalkingPoints: string;
}

export interface DailyPlan {
  day: DayOfWeek;
  prompt: string;
}

export type ContentPlan = DailyPlan[];

export interface UserData {
  strategy: Strategy;
  framework: Framework;
  plan?: ContentPlan | null;
}