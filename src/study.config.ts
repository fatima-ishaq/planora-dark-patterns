/**
 * Planora Usability Research Study Configuration
 * 
 * Edit this file to adjust study parameters, contact information,
 * and variant assignments across research deployments.
 */

export type StudyVariant = 'A' | 'B';

export interface StudyConfig {
  STUDY_NAME: string;
  CONTACT_EMAIL: string;
  MAX_RECORDING_MINUTES: number;
  VIDEO_BITRATE: number;
  FORCED_VARIANT: StudyVariant | null;
}

export const STUDY_CONFIG: StudyConfig = {
  STUDY_NAME: 'Online Subscription Workflow & Usability Research Study',
  CONTACT_EMAIL: 'research-study@planora-research.edu',
  MAX_RECORDING_MINUTES: 8,
  VIDEO_BITRATE: 800000, // 800 kbps
  FORCED_VARIANT: null,  // Set to 'A' or 'B' to force, or null to auto-balance via assign_variant() / URL ?v=
};
