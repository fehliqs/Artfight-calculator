import {
  CHARACTER_TYPES,
  CalculatorState,
  ComplexityOption,
  STYLES,
  getComplexityGroupsForStyle,
} from '../data/calculatorConfig';

export interface ActiveCharacterBreakdown {
  id: string;
  label: string;
  count: number;
  points: number;
}

export interface ScoreCalculation {
  styleLabel: string;
  linework: ComplexityOption;
  shading: ComplexityOption;
  coloring: ComplexityOption;
  background: ComplexityOption;
  totalCharacters: number;
  characterComplexitySum: number;
  activeCharacters: ActiveCharacterBreakdown[];
  fitsTheTheme: boolean;
  tellsAStory: boolean;
  friendlyFire: boolean;
  extrasBonus: number;
  rawScore: number;
  totalScore: number;
  formula: string;
  copyText: string;
}

export function calculateScore(state: CalculatorState): ScoreCalculation {
  const styleObj = STYLES.find((s) => s.id === state.style) ?? STYLES[0];
  const groups = getComplexityGroupsForStyle(state.style);

  const findOption = (groupId: keyof CalculatorState['complexity']): ComplexityOption => {
    const group = groups.find((g) => g.id === groupId)!;
    return group.options.find((opt) => opt.id === state.complexity[groupId]) ?? group.options[0];
  };

  const linework = findOption('linework');
  const shading = findOption('shading');
  const coloring = findOption('coloring');
  const background = findOption('background');

  let totalCharacters = 0;
  let characterComplexitySum = 0;
  const activeCharacters: ActiveCharacterBreakdown[] = [];

  for (const charType of CHARACTER_TYPES) {
    const count = state.characters[charType.id] ?? 0;
    if (count > 0) {
      totalCharacters += count;
      const points = count * charType.points;
      characterComplexitySum += points;
      activeCharacters.push({
        id: charType.id,
        label: `${charType.label} × ${count}`,
        count,
        points,
      });
    }
  }

  const fitsTheTheme = state.extras['fits-the-theme'];
  const tellsAStory = state.extras['tells-a-story'];
  const friendlyFire = state.extras['friendly-fire'];
  const extrasBonus = (fitsTheTheme ? 5 : 0) + (tellsAStory ? 5 : 0);

  const baseScore =
    (linework.points + shading.points + coloring.points) * totalCharacters +
    characterComplexitySum +
    background.points +
    extrasBonus;

  const rawScore = friendlyFire ? baseScore * 0.75 : baseScore;
  const totalScore = Math.round(rawScore);

  const baseFormula = `(${linework.points} + ${shading.points} + ${coloring.points}) × ${totalCharacters} + ${characterComplexitySum} + ${background.points} + ${extrasBonus}`;
  const formula = friendlyFire ? `(${baseFormula}) × ¾` : baseFormula;
  const copyText = `${formula} = ${totalScore}`;

  return {
    styleLabel: styleObj.label,
    linework,
    shading,
    coloring,
    background,
    totalCharacters,
    characterComplexitySum,
    activeCharacters,
    fitsTheTheme,
    tellsAStory,
    friendlyFire,
    extrasBonus,
    rawScore,
    totalScore,
    formula,
    copyText,
  };
}
