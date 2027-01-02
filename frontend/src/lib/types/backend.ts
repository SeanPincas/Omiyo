// Names for the data the backend sends and expects. The shapes come from the backend's
// own description: after changing the backend, run `npm run types:backend`.
import type { components } from './backend.generated.ts';

type Schemas = components['schemas'];

export type User = Schemas['UserResponse'];
export type Preferences = Schemas['PreferencesResponse'];
export type PreferenceChanges = Schemas['PreferencesUpdate'];

export type Category = Schemas['CategoryResponse'];
export type NewCategory = Schemas['CategoryCreate'];
export type CategoryChanges = Schemas['CategoryUpdate'];

export type Word = Schemas['EntryResponse'];
export type WordPage = Schemas['EntryListResponse'];
export type NewWord = Schemas['EntryCreate'];
export type WordChanges = Schemas['EntryUpdate'];
export type WordStats = Schemas['EntryStatsResponse'];

export type ToLearnWord = Schemas['ToLearnResponse'];
export type NewToLearnWord = Schemas['ToLearnCreate'];
export type ToLearnPage = Schemas['ToLearnListResponse'];

export type NewGame = Schemas['GameSessionCreate'];
export type Game = Schemas['GameSessionResponse'];
export type GameProgress = Schemas['GameAnswerResponse'];
export type GameSummary = Schemas['GameCompletionResponse'];

export type PracticeStats = Schemas['PracticeStats'];
export type PracticeWord = Schemas['PracticeWord'];
export type NewPracticeGame = Schemas['GameCreate'];

export type ReviewHistory = Schemas['ReviewHistoryResponse'];
export type ReviewStats = Schemas['ReviewStatsResponse'];

export type Progress = Schemas['ProgressResponse'];
