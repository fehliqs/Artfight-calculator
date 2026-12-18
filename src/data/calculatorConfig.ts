export type StyleId = 'drawing' | 'painting' | '3d';

export interface StyleOption {
  id: StyleId;
  label: string;
}

export type ComplexityGroupId = 'linework' | 'shading' | 'coloring' | 'background';

export interface ComplexityOption {
  id: string;
  label: string;
  points: number;
}

export interface ComplexityGroup {
  id: ComplexityGroupId;
  label: string;
  options: ComplexityOption[];
}

export type CharacterTypeId =
  | 'portrait-headshot'
  | 'half-body'
  | 'three-quarter-body'
  | 'full-body'
  | 'chibi';

export interface CharacterTypeOption {
  id: CharacterTypeId;
  label: string;
  points: number;
  defaultCount: number;
}

export type ExtraToggleId = 'fits-the-theme' | 'tells-a-story' | 'friendly-fire';

export interface ExtraToggleOption {
  id: ExtraToggleId;
  label: string;
  badgeText: string;
  points?: number;
  multiplier?: number;
}

export type HelpSectionId = 'style' | 'complexity' | 'characters' | 'extra';

export interface HelpContent {
  title: string;
  body: string;
}

export const STYLES: StyleOption[] = [
  { id: 'drawing', label: 'Drawing' },
  { id: 'painting', label: 'Painting' },
  { id: '3d', label: '3D' },
];

const DEFAULT_COMPLEXITY_GROUPS: ComplexityGroup[] = [
  {
    id: 'linework',
    label: 'Linework',
    options: [
      { id: 'rough-sketch', label: 'Rough sketch', points: 5 },
      { id: 'clean-sketch', label: 'Clean sketch', points: 15 },
      { id: 'lineart', label: 'Lineart', points: 25 },
    ],
  },
  {
    id: 'shading',
    label: 'Shading',
    options: [
      { id: 'no-shading', label: 'No shading', points: 0 },
      { id: 'flat-shading', label: 'Flat shading', points: 5 },
      { id: 'detailed-shading', label: 'Detailed shading', points: 10 },
    ],
  },
  {
    id: 'coloring',
    label: 'Coloring',
    options: [
      { id: 'monochrome', label: 'Monochrome', points: 0 },
      { id: 'greyscale', label: 'Greyscale', points: 5 },
      { id: 'color', label: 'Color', points: 15 },
    ],
  },
  {
    id: 'background',
    label: 'Background',
    options: [
      { id: 'no-background', label: 'No Background', points: 0 },
      { id: 'simple-background', label: 'Simple Background', points: 5 },
      { id: 'detailed-background', label: 'Detailed Background', points: 15 },
    ],
  },
];

/**
 * Returns the Technical Complexity groups for a given style.
 * Currently Drawing, Painting, and 3D share the same options;
 * style-specific complexity presets can be plugged in here later.
 */
export function getComplexityGroupsForStyle(_style: StyleId): ComplexityGroup[] {
  return DEFAULT_COMPLEXITY_GROUPS;
}

export const CHARACTER_TYPES: CharacterTypeOption[] = [
  { id: 'portrait-headshot', label: 'Portrait/Headshot', points: 5, defaultCount: 0 },
  { id: 'half-body', label: 'Half body', points: 15, defaultCount: 0 },
  { id: 'three-quarter-body', label: '3/4 body', points: 20, defaultCount: 0 },
  { id: 'full-body', label: 'Full body', points: 25, defaultCount: 1 },
  { id: 'chibi', label: 'Chibi', points: 15, defaultCount: 0 },
];

export const EXTRA_TOGGLES: ExtraToggleOption[] = [
  { id: 'fits-the-theme', label: 'Fits the theme', badgeText: '+ 5', points: 5 },
  { id: 'tells-a-story', label: 'Tells a story', badgeText: '+ 5', points: 5 },
  { id: 'friendly-fire', label: 'Friendly fire', badgeText: '× ¾', multiplier: 0.75 },
];

export const SECTION_HELP: Record<HelpSectionId, HelpContent> = {
  style: {
    title: 'Style',
    body: 'Placeholder info: Choose the medium of your entry (Drawing, Painting, or 3D). Style-specific complexity options will be added in a future update.',
  },
  complexity: {
    title: 'Technical Complexity',
    body: 'Placeholder info: Select one option for each category (Linework, Shading, Coloring, and Background). Linework, Shading, and Coloring scale with your total character count.',
  },
  characters: {
    title: 'Characters',
    body: 'Placeholder info: Add how many characters appear in your entry for each framing type. At least 1 character is required.',
  },
  extra: {
    title: 'Extra',
    body: 'Placeholder info: Optional modifiers. "Fits the theme" and "Tells a story" each add +5 points; "Friendly fire" multiplies the total score by ¾ (rounded to the nearest whole number).',
  },
};

export interface CalculatorState {
  style: StyleId;
  complexity: Record<ComplexityGroupId, string>;
  characters: Record<CharacterTypeId, number>;
  extras: Record<ExtraToggleId, boolean>;
}

export function createInitialCalculatorState(): CalculatorState {
  const groups = getComplexityGroupsForStyle('drawing');
  const complexity = {} as Record<ComplexityGroupId, string>;
  for (const group of groups) {
    complexity[group.id] = group.options[0].id;
  }

  const characters = {} as Record<CharacterTypeId, number>;
  for (const charType of CHARACTER_TYPES) {
    characters[charType.id] = charType.defaultCount;
  }

  const extras: Record<ExtraToggleId, boolean> = {
    'fits-the-theme': false,
    'tells-a-story': false,
    'friendly-fire': false,
  };

  return {
    style: 'drawing',
    complexity,
    characters,
    extras,
  };
}
