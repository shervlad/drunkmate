export const QUIZ_QUESTIONS: Record<string, { label: string; options: string[] }> = {
  go_to_drink: {
    label: "What's your go-to drink?",
    options: ["Beer", "Wine", "Vodka", "Whiskey", "Tequila", "Cocktails", "Rakija", "Whatever's cheapest"],
  },
  drinks_before_dancing: {
    label: "How many drinks before you start dancing?",
    options: ["1-2", "3-4", "5-6", "Always dancing", "Never dance"],
  },
  first_beer_time: {
    label: "What time did you have your first beer today?",
    options: ["Morning", "Afternoon", "Evening", "Haven't started", "Never stopped from yesterday"],
  },
  favorite_activity: {
    label: "Favorite drunk activity?",
    options: ["Karaoke", "Philosophy debates", "Texting exes", "Cooking", "Fighting", "Crying", "All of the above"],
  },
  receding_hairline: {
    label: "Receding hairline?",
    options: ["Yes, proudly", "In denial", "Not yet", "Bald and beautiful"],
  },
  drunk_personality: {
    label: "Drunk personality type?",
    options: ["Happy", "Sad", "Angry", "Sleepy", "Philosophical", "Dancing drunk"],
  },
  hangover_cure: {
    label: "Hangover cure?",
    options: ["More alcohol", "Greasy food", "Suffering", "Energy drink", "Sleep", "Prayer"],
  },
  bar_preference: {
    label: "Bar preference?",
    options: ["Dive bar", "Club", "Pub", "House party", "Park bench", "Rooftop bar"],
  },
  drunk_food: {
    label: "Drunk food of choice?",
    options: ["Pizza", "Kebab", "Burger", "Ramen", "Gas station hot dog", "Anything"],
  },
  getting_home: {
    label: "How do you get home?",
    options: ["Uber", "Walk", "Crawl", "I don't go home", "Friend carries me", "Wake up somewhere random"],
  },
  drunk_texting_score: {
    label: "Rate your drunk texting (1-10)",
    options: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"],
  },
  one_more_drink: {
    label: '"One more drink?"',
    options: ["Always yes", "Depends on tomorrow", "Only on weekends", "What kind of question is that"],
  },
};

export const QUIZ_FIELDS = Object.keys(QUIZ_QUESTIONS);

export const PERSONALITY_EMOJIS: Record<number, string> = {
  0: "😂", // Happy
  1: "😢", // Sad
  2: "😡", // Angry
  3: "😴", // Sleepy
  4: "🤔", // Philosophical
  5: "💃", // Dancing
};

export const DRINK_EMOJIS: Record<number, string> = {
  0: "🍺", 1: "🍷", 2: "🥃", 3: "🥃", 4: "🍹", 5: "🍹", 6: "🫙", 7: "💸",
};
