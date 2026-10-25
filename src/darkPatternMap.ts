/**
 * Variant B: map of flow steps -> dark pattern classes (Gray et al., 2018).
 * NAG = Nagging, OBS = Obstruction, SNK = Sneaking,
 * UI = Interface Interference, FA = Forced Action.
 * Each step entry is logged as a `dark_step` event by the tracker so that
 * per-step timing can be analysed per pattern class.
 */
export type DarkClass = 'NAG' | 'OBS' | 'SNK' | 'UI' | 'FA';

export const DARK_STEP_MAP: Record<string, DarkClass[]> = {
  // Cancellation
  C0: ['NAG'],
  C1: ['OBS', 'UI'],
  C2: ['OBS', 'UI', 'SNK', 'FA'],
  C3: ['UI'],
  C4: ['FA'],
  C5: ['NAG', 'FA', 'UI'],
  C7: ['UI', 'OBS', 'FA'],
  C9: ['SNK', 'UI', 'OBS'],
  C10: ['OBS', 'UI', 'NAG'],
  // Deletion
  D0: ['OBS', 'UI', 'NAG', 'SNK'],
  D1: ['UI', 'FA'],
  D2: ['FA', 'NAG'],
  D3: ['OBS'],
  D4: ['FA', 'UI'],
  D5: ['UI', 'OBS'],
  D6: ['OBS', 'UI'],
  D7: ['SNK', 'UI', 'OBS'],
};