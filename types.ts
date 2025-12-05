
export interface Ingredient {
  id: string;
  name: string;
}

export interface Recipe {
  id: string;
  title: string;
  ingredients: string[];
  instructions: string[];
  imageBase64: string | null;
  timestamp: number;
  rating?: 'good' | 'bad';
  isGenerated: boolean;
  cookTime: string;
  servings: string;
  description: string;
}

export interface SettingsState {
  allergies: string[];
  theme: ThemeId;
  preferences: Record<string, string>;
}

export type ThemeId = 
  | 'paper' 
  | 'wood' 
  | 'marble' 
  | 'slate' 
  | 'fabric' 
  | 'nature';

export interface ThemeConfig {
  name: string;
  bgPattern: string; // CSS background-image url
  bgColor: string;   // Fallback color
  cardBg: string;    // Inner card background (lighter version of texture or paper)
  fontColor: string;
  accentColor: string;
}

const PATTERN_BASE = "https://www.transparenttextures.com/patterns";

export const THEMES: Record<ThemeId, ThemeConfig> = {
  paper: { 
    name: 'Kraft Paper', 
    bgPattern: `url('${PATTERN_BASE}/cream-paper.png')`, 
    bgColor: '#f4ecc2', 
    cardBg: '#fffdf0',
    fontColor: 'text-[#4a3b32]',
    accentColor: 'text-orange-600'
  },
  wood: { 
    name: 'Rustic Wood', 
    bgPattern: `url('${PATTERN_BASE}/wood-pattern.png')`, 
    bgColor: '#8b5a2b', 
    cardBg: '#f4ecc2', // Paper on wood
    fontColor: 'text-[#f4ecc2]',
    accentColor: 'text-orange-300'
  },
  marble: { 
    name: 'White Marble', 
    bgPattern: `url('${PATTERN_BASE}/white-wall-3.png')`, 
    bgColor: '#f5f6fa', 
    cardBg: '#ffffff',
    fontColor: 'text-[#2f3542]',
    accentColor: 'text-gray-600'
  },
  slate: { 
    name: 'Dark Slate', 
    bgPattern: `url('${PATTERN_BASE}/asfalt-dark.png')`, 
    bgColor: '#2d3436', 
    cardBg: '#dfe6e9', // Light stone on dark
    fontColor: 'text-[#dfe6e9]',
    accentColor: 'text-white'
  },
  fabric: { 
    name: 'Blue Linen', 
    bgPattern: `url('${PATTERN_BASE}/denim.png')`, 
    bgColor: '#3c6382', 
    cardBg: '#f1f2f6',
    fontColor: 'text-[#fad390]',
    accentColor: 'text-yellow-400'
  },
  nature: { 
    name: 'Mossy Rock', 
    bgPattern: `url('${PATTERN_BASE}/rocky-wall.png')`, 
    bgColor: '#a3b18a', 
    cardBg: '#dad7cd',
    fontColor: 'text-[#344e41]',
    accentColor: 'text-green-800'
  },
};

export interface PreferenceOption {
  id: string;
  category: string;
  label: string;
  type: 'text' | 'select';
  options?: string[]; // Only for select type
  placeholder?: string;
}

export const PREFERENCE_OPTIONS: PreferenceOption[] = [
  { id: 'diet', category: 'Dietary', label: 'Diet Type', type: 'text', placeholder: 'e.g. Vegan, Keto, Gluten-Free' },
  { id: 'spice', category: 'Taste', label: 'Spice Level', type: 'text', placeholder: 'e.g. Mild, Extra Hot, burn my tongue' },
  { id: 'cuisine', category: 'Style', label: 'Cuisine Style', type: 'text', placeholder: 'e.g. Italian, Fusion, Grandma style' },
  { id: 'mealType', category: 'Meal', label: 'Meal Type', type: 'text', placeholder: 'e.g. Breakfast, Midnight Snack' },
  { id: 'difficulty', category: 'Cooking', label: 'Difficulty', type: 'text', placeholder: 'e.g. Easy, I have 5 minutes' },
  { id: 'time', category: 'Cooking', label: 'Max Time', type: 'text', placeholder: 'e.g. 30 mins, 2 hours' },
  { id: 'calories', category: 'Health', label: 'Health Goals', type: 'text', placeholder: 'e.g. High Protein, Low Carb' },
  { id: 'equipment', category: 'Kitchen', label: 'Equipment', type: 'text', placeholder: 'e.g. Air Fryer only, No Oven' },
  { id: 'sweetness', category: 'Taste', label: 'Sweetness', type: 'text', placeholder: 'e.g. Savory, Very Sweet' },
  { id: 'portion', category: 'Serving', label: 'Portion Size', type: 'select', options: ['Single', 'Couple', 'Family', 'Party', 'Feast'] },
];
