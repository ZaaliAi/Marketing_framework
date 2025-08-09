
export interface SubType {
  id: string;
  name: string;
  description?: string; // Added description
}

export interface PostType {
  id: string;
  name: string;
  description?: string; // Added description
  subTypes?: SubType[];
}

export const POST_TYPES: PostType[] = [
  { id: 'none', name: 'Select a post type...' },
  { id: 'engagement', name: 'Engagement Post', description: 'Posts designed to encourage interaction and conversation with your audience.', subTypes: [
    { id: 'poll', name: 'Run a Poll or Quiz', description: 'Ask your audience a question with predefined options or test their knowledge.' },
    { id: 'question', name: 'Ask an Open-Ended Question', description: 'Prompt your audience to share their thoughts or experiences on a topic.' },
    { id: 'this_or_that', name: 'This or That', description: 'Present two options and ask your audience to choose their preference.' },
  ]},
  { id: 'awareness', name: 'Brand Awareness Post', description: 'Content focused on increasing recognition and familiarity with your brand.', subTypes: [
    { id: 'behind_the_scenes', name: 'Behind the Scenes', description: 'Showcase the inner workings of your business, team, or product development.' },
    { id: 'mission_values', name: 'Share Mission/Values', description: 'Communicate your brand\'s core beliefs and what drives your business.' },
    { id: 'team_spotlight', name: 'Team Spotlight', description: 'Introduce members of your team and highlight their contributions.' },
  ]},
  { id: 'education', name: 'Educational / Value Post', description: 'Provide valuable information, tips, or insights to your audience.', subTypes: [
    { id: 'tips_tricks', name: 'Tips & Tricks Carousel', description: 'Share a series of quick, actionable tips or hacks in a carousel format.' },
    { id: 'myth_busting', name: 'Myth Busting', description: 'Debunk common misconceptions or myths related to your industry or product.' },
    { id: 'how_to_guide', name: 'Quick How-To Guide', description: 'Provide a concise step-by-step guide on how to do something relevant to your audience.' },
  ]},
  { id: 'promotion', name: 'Promotional / Sales Post', description: 'Content aimed at driving sales, leads, or specific actions.', subTypes: [
    { id: 'product_benefit', name: 'Showcase a Product Benefit', description: 'Highlight a specific advantage or feature of your product/service.' },
    { id: 'flash_sale', name: 'Announce a Flash Sale', description: 'Promote a limited-time discount or special offer.' },
    { id: 'testimonial_highlight', name: 'Highlight a Testimonial', description: 'Share positive feedback or reviews from satisfied customers.' },
  ]},
  { id: 'storytelling', name: 'Storytelling / Relatable Post', description: 'Share narratives that connect with your audience on an emotional level.' },
  { id: 'ugc', name: 'User-Generated Content (UGC) & Social Proof', description: 'Feature content created by your customers or highlight their experiences.' },
  { id: 'trending', name: 'Trending / Real-Time Content', description: 'Create content around current events, popular topics, or viral trends.' },
  { id: 'community', name: 'Community & Relationship Building', description: 'Foster a sense of belonging and interaction within your audience.' },
];


export const POST_LABELS = ['Post 1', 'Post 2', 'Post 3', 'Post 4', 'Post 5', 'Post 6', 'Post 7'] as const;
export type PostLabel = (typeof POST_LABELS)[number];

export interface DailySelection {
  type: string;
  subType: string;
}

export type Framework = Record<PostLabel, DailySelection>;

export interface Strategy {
  weeklyTheme: string;
  keyTalkingPoints: string;
}

export interface DailyPlan {
  label: PostLabel;
  prompt: string;
}

export type ContentPlan = DailyPlan[];
