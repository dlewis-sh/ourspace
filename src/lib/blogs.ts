export const BLOG_CATEGORIES = [
  "Life Updates",
  "Recipes",
  "Travel",
  "Music",
  "Movies & TV",
  "Throwbacks",
  "Tech & DIY",
  "Other",
] as const;

export type BlogCategory = (typeof BLOG_CATEGORIES)[number];
