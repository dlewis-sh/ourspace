export const siteConfig = {
  name: process.env.SITE_NAME?.trim() || "OurSpace",
  suffix: process.env.SITE_SUFFIX !== undefined ? process.env.SITE_SUFFIX.trim() : ".fam",
  tagline:
    process.env.SITE_TAGLINE?.trim() || "a place for friends & family — zero algorithms",
  publicBadge: process.env.SITE_BADGE?.trim() || "Private · Invite Only",
};
