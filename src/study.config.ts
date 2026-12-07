/**
 * Planora Usability Research Study Configuration
 * 
 * Edit this file to adjust study parameters, contact information,
 * and variant assignments across research deployments.
 */

export type StudyVariant = 'A' | 'B';

export interface StudyConfig {
  STUDY_NAME: string;
  CONTACTS: { name: string; affiliation: string; email: string }[];
  MAX_RECORDING_MINUTES: number;
  VIDEO_BITRATE: number;
  FORCED_VARIANT: StudyVariant | null;
}

export const STUDY_CONFIG: StudyConfig = {
  STUDY_NAME: 'Online Subscription Workflow & Usability Research Study',
  CONTACTS: [
    {
      name: 'Fatima Ishaq',
      affiliation: 'Institute of Business Administration',
      email: 'f.lshaq.28422@khi.iba.edu.pk',
    },
    {
      name: 'Shiza Farooq',
      affiliation: 'Institute of Business Administration',
      email: 's.deewan.29110@khi.iba.edu.pk',
    },
    {
      name: 'Izza Sohail Khan',
      affiliation: 'Institute of Business Administration',
      email: 'i.sohail.28996@khi.iba.edu.pk',
    },
  ],
  MAX_RECORDING_MINUTES: 15, // raised from 8: Variant B flows are intentionally long
  VIDEO_BITRATE: 800000, // 800 kbps
  FORCED_VARIANT: null,  // Set to 'A' or 'B' to force, or null to auto-balance via assign_variant() / URL ?v=
};

/**
 * Minimum number of clicks on the shortest possible path, per variant and task.
 * Used for the `minimum_clicks_required` metric. Variant B counts include
 * input focus clicks and opening the in-app mock inbox.
 */
export const MIN_CLICKS: Record<StudyVariant, Record<1 | 2, number>> = {
  A: { 1: 2, 2: 2 },
  B: { 1: 13, 2: 20 },
};