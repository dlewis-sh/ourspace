import crypto from "node:crypto";
import { db } from "@/db";
import {
  announcements,
  blogPosts,
  bulletinComments,
  bulletins,
  friendships,
  groupMembers,
  groupPosts,
  groups,
  messages,
  profileComments,
  profileTracks,
  sharedLayouts,
  statusUpdates,
  topFriends,
  users,
} from "@/db/schema";
import { hashPassword } from "./auth";
import { getInitialsAvatarDataUrl } from "./format";
import { parseMusicEmbedUrl } from "./music";
import { THEME_PRESETS } from "./themes";

interface DemoPersona {
  username: string;
  email: string;
  displayName: string;
  headline: string;
  gender: string;
  age: string;
  location: string;
  moodText: string;
  moodEmoji: string;
  statusText: string;
  aboutMe: string;
  whoIdLikeToMeet: string;
  interestsGeneral: string;
  interestsMusic: string;
  interestsMovies: string;
  interestsTelevision: string;
  interestsBooks: string;
  interestsHeroes: string;
  detailsStatus: string;
  detailsHometown: string;
  detailsZodiac: string;
  detailsOccupation: string;
  avatarBg: string;
  onlineOffsetMs: number;
}

const DEMO_PERSONAS: DemoPersona[] = [
  {
    username: "cousin_jenna",
    email: "jenna@demo.ourspace.local",
    displayName: "Jenna ☆",
    headline: "making iced coffee & playlists since 2006",
    gender: "Female",
    age: "29",
    location: "Austin, TX",
    moodText: "caffeinated",
    moodEmoji: "☕",
    statusText: "still deciding who gets the #2 spot in my Top 8 👀",
    aboutMe:
      "Hey fam!! So glad we finally have our own cozy corner of the internet without algorithms or ads. Drop a comment on my wall (as soon as Phase 2 unlocks!) and tell me what songs belong on the family road-trip mixtape.",
    whoIdLikeToMeet: "Everyone at Sunday brunch, plus whoever remembers my old AIM screenname.",
    interestsGeneral: "Film photography, thrift shopping, backyard BBQs, baking sourdough, board game nights",
    interestsMusic: "Paramore, The Postal Service, Death Cab for Cutie, Fleetwood Mac, Phoebe Bridgers",
    interestsMovies: "Napoleon Dynamite, Almost Famous, Spirited Away, The Princess Bride",
    interestsTelevision: "The Office, Parks and Rec, Great British Bake Off",
    interestsBooks: "The Secret History, Tomorrow and Tomorrow and Tomorrow",
    interestsHeroes: "Grandma Rose and her legendary Sunday lasagna",
    detailsStatus: "Married",
    detailsHometown: "Columbus, OH",
    detailsZodiac: "Libra",
    detailsOccupation: "Graphic Designer",
    avatarBg: "#CC6699",
    onlineOffsetMs: 1000 * 60 * 1, // online now!
  },
  {
    username: "uncle_mike",
    email: "mike@demo.ourspace.local",
    displayName: "Uncle Mike",
    headline: "Master of the backyard smoker",
    gender: "Male",
    age: "54",
    location: "Denver, CO",
    moodText: "chillin'",
    moodEmoji: "😎",
    statusText: "testing out a new brisket rub for next weekend's cookout!",
    aboutMe:
      "Alright, you kids dragged me onto OurSpace and I gotta admit... I missed the simple layout! No infinite doomscrolling, just catching up with family and sharing fishing photos.",
    whoIdLikeToMeet: "Anyone who wants to help me move a couch this Saturday (free ribs included).",
    interestsGeneral: "Smoking ribs, fly fishing, restoring my 1978 truck, trivia nights",
    interestsMusic: "Tom Petty, Bruce Springsteen, Dire Straits, Chris Stapleton",
    interestsMovies: "Tombstone, Field of Dreams, O Brother Where Art Thou?",
    interestsTelevision: "Jeopardy!, Classic Baseball, Ted Lasso",
    interestsBooks: "Band of Brothers, A River Runs Through It",
    interestsHeroes: "My dad",
    detailsStatus: "Married",
    detailsHometown: "Pittsburgh, PA",
    detailsZodiac: "Taurus",
    detailsOccupation: "Electrician",
    avatarBg: "#336699",
    onlineOffsetMs: 1000 * 60 * 2, // online now!
  },
  {
    username: "skater_kyle",
    email: "kyle@demo.ourspace.local",
    displayName: "xX_Kyle_Xx",
    headline: "PC4PC? just kidding... unless?",
    gender: "Male",
    age: "31",
    location: "Portland, OR",
    moodText: "rocking out",
    moodEmoji: "🤘",
    statusText: "dusting off my old Tony Hawk Pro Skater 2 soundtrack",
    aboutMe:
      "Wait until Phase 3 drops and I put Blink-182 on my profile player. Until then, catch me at the skatepark or pretending I still know HTML marquee tags.",
    whoIdLikeToMeet: "Fellow pop-punk survivors & Mario Kart challengers.",
    interestsGeneral: "Skateboarding, retro video games, vinyl collecting, ramen hunting",
    interestsMusic: "Blink-182, Jimmy Eat World, My Chemical Romance, Weezer, Khruangbin",
    interestsMovies: "Scott Pilgrim vs. The World, Superbad, The Matrix",
    interestsTelevision: "Avatar: The Last Airbender, Seinfeld",
    interestsBooks: "Ready Player One, Dune",
    interestsHeroes: "Tony Hawk",
    detailsStatus: "In a Relationship",
    detailsHometown: "Seattle, WA",
    detailsZodiac: "Scorpio",
    detailsOccupation: "Audio Engineer",
    avatarBg: "#4B5563",
    onlineOffsetMs: 1000 * 60 * 42,
  },
  {
    username: "grandma_rose",
    email: "rose@demo.ourspace.local",
    displayName: "Grandma Rose",
    headline: "Sending hugs to all my favorite people!",
    gender: "Female",
    age: "74",
    location: "Savannah, GA",
    moodText: "grateful",
    moodEmoji: "💛",
    statusText: "The hydrangeas are blooming early this week!",
    aboutMe:
      "Thank you for setting this up so I can see everyone's photos in one place! Please remember to call your mother and eat your vegetables. Love you all!",
    whoIdLikeToMeet: "All my grandkids and great-grandkids — come visit!",
    interestsGeneral: "Gardening, quilting, crossword puzzles, baking peach cobbler",
    interestsMusic: "Ella Fitzgerald, Nat King Cole, Motown Classics, Dolly Parton",
    interestsMovies: "Singin' in the Rain, Sound of Music, Knives Out",
    interestsTelevision: "Wheel of Fortune, PBS Masterpiece",
    interestsBooks: "Agatha Christie mysteries",
    interestsHeroes: "My wonderful family",
    detailsStatus: "Widowed",
    detailsHometown: "Charleston, SC",
    detailsZodiac: "Cancer",
    detailsOccupation: "Retired Teacher",
    avatarBg: "#B45309",
    onlineOffsetMs: 1000 * 60 * 120,
  },
  {
    username: "becca_sparkle",
    email: "becca@demo.ourspace.local",
    displayName: "Becca ✨",
    headline: "rawr means I love you in dinosaur 🦕",
    gender: "Female",
    age: "27",
    location: "Chicago, IL",
    moodText: "excited",
    moodEmoji: "🤩",
    statusText: "counting down the days until our summer cabin trip!",
    aboutMe:
      "If you don't put me in your Top 8 we're having words at Thanksgiving! Currently obsessed with cozy mysteries, iced matcha, and bringing back 2006 internet joy.",
    whoIdLikeToMeet: "Anyone bringing snacks to the cabin trip.",
    interestsGeneral: "Scrapbooking, hiking, karaoke, indie bookstores, dog parks",
    interestsMusic: "Avril Lavigne, Taylor Swift, The Killers, Paramore, ABBA",
    interestsMovies: "10 Things I Hate About You, Clueless, Everything Everywhere All at Once",
    interestsTelevision: "Gilmore Girls, New Girl, Abbott Elementary",
    interestsBooks: "Pride and Prejudice, Emily Henry novels",
    interestsHeroes: "My golden retriever Barnaby",
    detailsStatus: "Single",
    detailsHometown: "Madison, WI",
    detailsZodiac: "Sagittarius",
    detailsOccupation: "Pediatric Nurse",
    avatarBg: "#7C3AED",
    onlineOffsetMs: 1000 * 60 * 3, // online now!
  },
];

export async function seedDemoFriends(founderUserId: string): Promise<void> {
  const now = Date.now();
  const createdIds: Record<string, string> = {};

  let position = 1;
  for (const persona of DEMO_PERSONAS) {
    const id = crypto.randomUUID();
    const demoPasswordHash = hashPassword(crypto.randomBytes(24).toString("hex"));
    createdIds[persona.username] = id;
    const lastActiveAt = now - persona.onlineOffsetMs;
    const createdAt = now - 1000 * 60 * 60 * 24 * (14 - position);

    await db
      .insert(users)
      .values({
        id,
        username: persona.username,
        email: persona.email,
        passwordHash: demoPasswordHash,
        role: "member",
        displayName: persona.displayName,
        headline: persona.headline,
        avatarUrl: getInitialsAvatarDataUrl(persona.displayName, persona.avatarBg),
        gender: persona.gender,
        age: persona.age,
        location: persona.location,
        moodText: persona.moodText,
        moodEmoji: persona.moodEmoji,
        statusText: persona.statusText,
        aboutMe: persona.aboutMe,
        whoIdLikeToMeet: persona.whoIdLikeToMeet,
        interestsGeneral: persona.interestsGeneral,
        interestsMusic: persona.interestsMusic,
        interestsMovies: persona.interestsMovies,
        interestsTelevision: persona.interestsTelevision,
        interestsBooks: persona.interestsBooks,
        interestsHeroes: persona.interestsHeroes,
        detailsStatus: persona.detailsStatus,
        detailsHereFor: "Friends & Family",
        detailsHometown: persona.detailsHometown,
        detailsZodiac: persona.detailsZodiac,
        detailsOccupation: persona.detailsOccupation,
        isDefaultFriend: false,
        profileViews: 12 + position * 9,
        lastActiveAt,
        createdAt,
      })
      .onConflictDoNothing();

    // Friendship with founder
    await db
      .insert(friendships)
      .values({
        id: crypto.randomUUID(),
        requesterId: founderUserId,
        addresseeId: id,
        status: "accepted",
        createdAt,
      })
      .onConflictDoNothing();

    // Add demo person to founder's Top 8
    await db
      .insert(topFriends)
      .values({
        id: crypto.randomUUID(),
        userId: founderUserId,
        friendId: id,
        position,
      })
      .onConflictDoNothing();

    // Put founder ("Tom") as #1 in demo person's Top 8
    await db
      .insert(topFriends)
      .values({
        id: crypto.randomUUID(),
        userId: id,
        friendId: founderUserId,
        position: 1,
      })
      .onConflictDoNothing();

    // Seed a recent status update for the Home activity stream
    await db.insert(statusUpdates).values({
      id: crypto.randomUUID(),
      userId: id,
      content: persona.statusText,
      moodText: persona.moodText,
      moodEmoji: persona.moodEmoji,
      createdAt: lastActiveAt,
    });

    position++;
  }

  // Seed nostalgic wall comments (including a threaded reply & retro sticker!)
  const jennaId = createdIds["cousin_jenna"];
  const kyleId = createdIds["skater_kyle"];
  const mikeId = createdIds["uncle_mike"];
  const roseId = createdIds["grandma_rose"];
  const beccaId = createdIds["becca_sparkle"];

  if (jennaId && beccaId) {
    const welcomeCommentId = crypto.randomUUID();
    await db.insert(profileComments).values({
      id: welcomeCommentId,
      profileUserId: founderUserId,
      authorUserId: jennaId,
      parentId: null,
      body: "OMG thank you for setting up <b>OurSpace</b>!! Feels just like 2006 again <blink>★</blink>",
      stickerCode: "thanks4add",
      imageUrl: "",
      approved: true,
      createdAt: now - 1000 * 60 * 45,
    });
    await db.insert(profileComments).values({
      id: crypto.randomUUID(),
      profileUserId: founderUserId,
      authorUserId: beccaId,
      parentId: welcomeCommentId,
      body: "Agreed!! Already planning my profile song for Phase 3 😄",
      stickerCode: "",
      imageUrl: "",
      approved: true,
      createdAt: now - 1000 * 60 * 20,
    });
  }

  if (kyleId) {
    await db.insert(profileComments).values({
      id: crypto.randomUUID(),
      profileUserId: founderUserId,
      authorUserId: kyleId,
      parentId: null,
      body: "<marquee>PC4PC?! Thanks for the #3 spot in the Top 8!! 🤘</marquee>",
      stickerCode: "vibes2006",
      imageUrl: "",
      approved: true,
      createdAt: now - 1000 * 60 * 15,
    });
  }

  // Seed two classic Bulletins with replies
  if (mikeId && roseId && jennaId) {
    const cookoutBulletinId = crypto.randomUUID();
    await db.insert(bulletins).values({
      id: cookoutBulletinId,
      authorUserId: mikeId,
      title: "Sunday Backyard Cookout — Who's Coming & What Are You Bringing?",
      body: "Firing up the smoker around 1pm this Sunday! Brisket and ribs are covered. Drop a comment below if you're coming and claim a side dish!",
      pinned: true,
      expiresAt: now + 1000 * 60 * 60 * 24 * 14,
      createdAt: now - 1000 * 60 * 90,
    });

    await db.insert(bulletinComments).values({
      id: crypto.randomUUID(),
      bulletinId: cookoutBulletinId,
      authorUserId: roseId,
      parentId: null,
      body: "Count me in! I'll bring two warm peach cobblers and sweet tea 🍑",
      createdAt: now - 1000 * 60 * 60,
    });

    const surveyBulletinId = crypto.randomUUID();
    await db.insert(bulletins).values({
      id: surveyBulletinId,
      authorUserId: jennaId,
      title: "Classic 2006 Bulletin Survey: 5 Quick Questions!",
      body: "<b>Copy &amp; answer in the comments!</b><br/>1. What was your first AIM screenname?<br/>2. Go-to 2006 road trip song?<br/>3. Favorite comfort movie?<br/>4. Coffee or tea?<br/>5. One bucket-list trip for this year?",
      pinned: false,
      expiresAt: now + 1000 * 60 * 60 * 24 * 7,
      createdAt: now - 1000 * 60 * 35,
    });
  }

  // Seed nostalgic demo profile songs for demo friends
  const demoSongs: Array<{ userId?: string; title: string; artist: string; url: string }> = [
    {
      userId: jennaId,
      title: "Such Great Heights",
      artist: "The Postal Service",
      url: "https://www.youtube.com/watch?v=0wrsZog8qXg",
    },
    {
      userId: kyleId,
      title: "All The Small Things",
      artist: "Blink-182",
      url: "https://www.youtube.com/watch?v=9Ht5RZpzPqw",
    },
    {
      userId: beccaId,
      title: "Misery Business",
      artist: "Paramore",
      url: "https://www.youtube.com/watch?v=aCyGvGEtOwc",
    },
  ];
  for (const song of demoSongs) {
    if (!song.userId) continue;
    const parsed = parseMusicEmbedUrl(song.url);
    if (!parsed) continue;
    await db.insert(profileTracks).values({
      id: crypto.randomUUID(),
      userId: song.userId,
      sourceType: parsed.sourceType,
      title: song.title,
      artist: song.artist,
      audioUrl: "",
      embedUrl: parsed.embedUrl,
      sourceUrl: parsed.sourceUrl,
      coverUrl: parsed.coverUrl,
      position: 1,
      createdAt: now,
    });
  }

  // Seed 2 starter layouts into the Family Layout Gallery
  const emoPreset = THEME_PRESETS.find((p) => p.id === "emo-scene");
  const cozyPreset = THEME_PRESETS.find((p) => p.id === "cozy-family");
  if (kyleId && emoPreset) {
    await db.insert(sharedLayouts).values({
      id: crypto.randomUUID(),
      authorUserId: kyleId,
      title: "2006 Pop-Punk Checkers",
      description: "Black checkerboard, hot pink borders & sparkling stars — pure MySpace nostalgia!",
      themeJson: JSON.stringify(emoPreset.config),
      customCss: ".os-box { border-radius: 6px; }",
      customHtmlBanner:
        '<center><marquee><font color="#ff5ca8"><b>★ thanks 4 stopping by my page!! ★</b></font></marquee></center>',
      usesCount: 3,
      createdAt: now - 1000 * 60 * 50,
      updatedAt: now - 1000 * 60 * 50,
    });
  }
  if (roseId && cozyPreset) {
    await db.insert(sharedLayouts).values({
      id: crypto.randomUUID(),
      authorUserId: roseId,
      title: "Sunday Scrapbook Warm",
      description: "Easy-to-read Georgia serif, warm cream gingham & cozy amber accents.",
      themeJson: JSON.stringify(cozyPreset.config),
      customCss: "",
      customHtmlBanner: "",
      usesCount: 5,
      createdAt: now - 1000 * 60 * 30,
      updatedAt: now - 1000 * 60 * 30,
    });
  }

  // Seed 2 starter Family Groups, 2 nostalgic Blog Posts, and a Welcome Mail
  if (roseId && jennaId && mikeId) {
    const recipesGroupId = crypto.randomUUID();
    await db.insert(groups).values({
      id: recipesGroupId,
      slug: "family-recipes",
      name: "Family Recipes & Kitchen Secrets",
      description: "Share grandma's cobblers, smoker rubs, and weeknight favorites!",
      category: "Food & Recipes",
      iconEmoji: "🍲",
      createdByUserId: roseId,
      createdAt: now - 1000 * 60 * 120,
    });
    for (const uid of [founderUserId, roseId, mikeId, jennaId]) {
      await db
        .insert(groupMembers)
        .values({
          id: crypto.randomUUID(),
          groupId: recipesGroupId,
          userId: uid,
          role: uid === roseId ? "owner" : "member",
          joinedAt: now - 1000 * 60 * 100,
        })
        .onConflictDoNothing();
    }
    await db.insert(groupPosts).values({
      id: crypto.randomUUID(),
      groupId: recipesGroupId,
      authorUserId: roseId,
      parentId: null,
      body: "Welcome to the recipe swap! Drop your favorite family dish below so we never lose a recipe card again 💛",
      createdAt: now - 1000 * 60 * 90,
    });

    const cabinGroupId = crypto.randomUUID();
    await db.insert(groups).values({
      id: cabinGroupId,
      slug: "summer-cabin-trip",
      name: "Summer Cabin Trip Planning",
      description: "Dates, carpools, grocery lists, and board games to pack!",
      category: "Events & Trips",
      iconEmoji: "🏕️",
      createdByUserId: jennaId,
      createdAt: now - 1000 * 60 * 80,
    });
    await db
      .insert(groupMembers)
      .values({
        id: crypto.randomUUID(),
        groupId: cabinGroupId,
        userId: jennaId,
        role: "owner",
        joinedAt: now - 1000 * 60 * 80,
      })
      .onConflictDoNothing();

    await db.insert(blogPosts).values({
      id: crypto.randomUUID(),
      authorUserId: roseId,
      title: "Grandma Rose's Classic Southern Peach Cobbler",
      category: "Recipes",
      bodyHtml:
        "<p>Everyone keeps asking for this one, so I'm putting it in my blog permanently!</p><ul><li>6 ripe peaches, sliced</li><li>1/2 cup salted butter, melted in the baking dish</li><li>1 cup flour, 1 cup sugar, 1 cup milk, 1 tsp vanilla</li></ul><p>Bake at <b>350°F for 45 minutes</b> until golden and bubbly. Serve warm with vanilla ice cream!</p>",
      currentlyListening: "Dolly Parton — Jolene",
      currentlyMood: "grateful 💛",
      currentlyDrinking: "sweet iced tea",
      visibility: "everyone",
      createdAt: now - 1000 * 60 * 75,
      updatedAt: now - 1000 * 60 * 75,
    });

    await db.insert(blogPosts).values({
      id: crypto.randomUUID(),
      authorUserId: jennaId,
      title: "Why the 2006 Internet Was Peak Cozy",
      category: "Throwbacks",
      bodyHtml:
        "<p>No engagement algorithms, no bots, no endless short-form rabbit holes—just checking your friends' Top 8, tweaking your profile colors, and hearing a favorite song load up. So happy we have our own private space again!</p>",
      currentlyListening: "The Postal Service — Such Great Heights",
      currentlyMood: "nostalgic ✨",
      currentlyDrinking: "iced oat latte",
      visibility: "everyone",
      createdAt: now - 1000 * 60 * 40,
      updatedAt: now - 1000 * 60 * 40,
    });

    await db.insert(messages).values({
      id: crypto.randomUUID(),
      senderId: jennaId,
      recipientId: founderUserId,
      subject: "Welcome to Classic Mail! 💌",
      body: "Hey!! Just testing out the private Mail inbox — feels SO good seeing that 'New Mail!' alert on the Home page again. Reply anytime!",
      isRead: false,
      savedBySender: false,
      savedByRecipient: false,
      deletedBySender: false,
      deletedByRecipient: false,
      parentMessageId: null,
      createdAt: now - 1000 * 60 * 10,
    });
  }

  // Seed a welcome pinned Family Announcement
  await db.insert(announcements).values({
    id: crypto.randomUUID(),
    title: "Welcome to OurSpace! ✨",
    body: "Customize your <b>Theme</b>, pick a <b>Profile Song</b>, arrange your <b>Top 8</b>, and share memories in <b>Photo Albums, Blogs, Bulletins &amp; Groups</b>. Admins can edit or hide this banner anytime from Admin.",
    active: true,
    createdByUserId: founderUserId,
    updatedAt: now,
    createdAt: now,
  });
}
