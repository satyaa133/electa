import {
  Smile,
  Frown,
  Zap,
  Coffee,
  Moon,
  Sun,
  Film,
  Music,
  BookOpen,
  Utensils,
  Gamepad2,
  Sparkles,
  Activity,
  Compass,
  Wand2,
} from "lucide-react";

export const MOODS = [
  {
    id: "happy",
    label: "Happy",
    icon: Smile,
    color:
      "bg-rose-500/10 backdrop-blur-xl text-rose-600 dark:text-rose-400 border-rose-500/20",
  },
  {
    id: "stressed",
    label: "Stressed",
    icon: Zap,
    color:
      "bg-rose-500/10 backdrop-blur-xl text-rose-600 dark:text-rose-400 border-rose-500/20",
  },
  {
    id: "bored",
    label: "Bored",
    icon: Frown,
    color:
      "bg-rose-500/10 backdrop-blur-xl text-rose-600 dark:text-rose-400 border-rose-500/20",
  },
  {
    id: "relaxed",
    label: "Relaxed",
    icon: Coffee,
    color:
      "bg-rose-500/10 backdrop-blur-xl text-rose-600 dark:text-rose-400 border-rose-500/20",
  },
  {
    id: "energetic",
    label: "Energetic",
    icon: Sun,
    color:
      "bg-rose-500/10 backdrop-blur-xl text-rose-600 dark:text-rose-400 border-rose-500/20",
  },
  {
    id: "melancholic",
    label: "Melancholic",
    icon: Moon,
    color:
      "bg-rose-500/10 backdrop-blur-xl text-rose-600 dark:text-rose-400 border-rose-500/20",
  },
];

export const CATEGORIES = [
  { id: "movies", label: "Movies", icon: Film },
  { id: "music", label: "Music", icon: Music },
  { id: "books", label: "Books", icon: BookOpen },
  { id: "restaurants", label: "Food", icon: Utensils },
  { id: "games", label: "Games", icon: Gamepad2 },
];

export const FOOD_SUBCATEGORIES = [
  { id: "breakfast", label: "Breakfast" },
  { id: "lunch", label: "Lunch" },
  { id: "dinner", label: "Dinner" },
  { id: "dessert", label: "Dessert" },
  { id: "snacks", label: "Snacks" },
];

export const MOVIE_SUBCATEGORIES = [
  { id: "hollywood", label: "Hollywood" },
  { id: "bollywood", label: "Bollywood" },
  { id: "anime", label: "Anime" },
  { id: "documentary", label: "Documentaries" },
  { id: "classics", label: "Classics" },
];

export const SAMPLE_QUESTIONS: Record<string, string[]> = {
  movies: [
    "Is this a good family movie?",
    "Tell me about the director",
    "Where can I watch this?",
    "Is it too scary for kids?",
  ],
  music: [
    "What genre is this?",
    "Recommend similar artists",
    "Tell me about this album",
    "Is this good for a party?",
  ],
  books: [
    "Is this part of a series?",
    "How long is this book?",
    "What's the writing style like?",
    "Who is the target audience?",
  ],
  restaurants: [
    "What's the best dish here?",
    "Is it good for a date?",
    "Do I need a reservation?",
    "Is it vegetarian-friendly?",
  ],
  games: [
    "What's the difficulty level?",
    "How long to beat?",
    "Is it multiplayer?",
    "What platforms is it on?",
  ],
  default: [
    "Tell me more about this",
    "Why do you recommend this?",
    "Is this popular right now?",
    "Give me similar suggestions",
  ],
};

// Aliases
SAMPLE_QUESTIONS.movie = SAMPLE_QUESTIONS.movies;
SAMPLE_QUESTIONS.book = SAMPLE_QUESTIONS.books;
SAMPLE_QUESTIONS.food = SAMPLE_QUESTIONS.restaurants;
SAMPLE_QUESTIONS.restaurant = SAMPLE_QUESTIONS.restaurants;
SAMPLE_QUESTIONS.game = SAMPLE_QUESTIONS.games;

export const BACKGROUND_ANIMATIONS = [
  {
    scale: [1, 1.2, 1, 1.3, 1] as number[],
    x: [0, 100, -50, 80, 0] as number[],
    y: [0, 80, 120, -30, 0] as number[],
    duration: 10,
    className:
      "absolute -top-[10%] -left-[10%] w-[60%] h-[60%] rounded-full bg-rose-400/15 dark:bg-rose-500/10 blur-[100px]",
  },
  {
    scale: [1, 1.3, 1.1, 1.4, 1] as number[],
    x: [0, -120, 60, -80, 0] as number[],
    y: [0, 120, -60, 150, 0] as number[],
    duration: 15,
    className:
      "absolute top-[10%] -right-[15%] w-[70%] h-[70%] rounded-full bg-indigo-400/10 dark:bg-indigo-600/8 blur-[120px]",
  },
  {
    scale: [1, 1.1, 1.3, 1, 1] as number[],
    x: [0, 80, -120, 30, 0] as number[],
    y: [0, -100, 60, -140, 0] as number[],
    duration: 12,
    className:
      "absolute -bottom-[15%] left-[10%] w-[65%] h-[65%] rounded-full bg-rose-300/10 dark:bg-rose-700/5 blur-[110px]",
  },
  {
    scale: [1, 1.1, 1.2, 1, 1] as number[],
    x: [0, -60, 120, -30, 0] as number[],
    y: [0, 60, -100, 120, 0] as number[],
    duration: 20,
    className:
      "absolute top-[30%] left-[20%] w-[50%] h-[50%] rounded-full bg-slate-400/10 dark:bg-slate-700/5 blur-[100px]",
  },
];

export const LOADING_ITEMS = [
  { text: "Curating tailored gems...", icon: Sparkles },
  { text: "Analyzing your vibe...", icon: Activity },
  { text: "Consulting the stars...", icon: Moon },
  { text: "Finding the perfect match...", icon: Compass },
  { text: "Polishing the results...", icon: Wand2 },
];

export const normalizeTitle = (title: string) =>
  (title || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-");
