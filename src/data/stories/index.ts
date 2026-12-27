import { CategoryStory } from '../../types/story';
import { pythonFundamentalsStory } from './01-python-fundamentals';
import { complexityAnalysisStory } from './02-complexity-analysis';
import { arraysAndListsStory } from './03-arrays-and-lists';
import { searchingStory } from './04-searching';
import { sortingStory } from './05-sorting';
import { stringsStory } from './06-strings';

export const CATEGORY_STORIES: Record<string, CategoryStory> = {
  'python-fundamentals': pythonFundamentalsStory,
  'complexity-analysis': complexityAnalysisStory,
  'arrays-and-lists': arraysAndListsStory,
  searching: searchingStory,
  sorting: sortingStory,
  strings: stringsStory,
};

export function getStoryForCategory(categoryId: string): CategoryStory | undefined {
  return CATEGORY_STORIES[categoryId];
}
