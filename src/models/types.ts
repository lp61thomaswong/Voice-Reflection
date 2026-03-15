export type ReflectionType = 'daily' | 'weekly';
export type TranscriptionSource = 'voice' | 'text';

export interface ReflectionDraft {
  id: string;
  user_id: string;
  reflection_type: ReflectionType;
  content: string; // JSON string of { sectionKey: text }
  created_at: string; // ISO 8601
  updated_at: string;
  transcription_source: TranscriptionSource;
  status: 'draft';
}

export interface ReflectionRecord {
  id: string;
  user_id: string;
  reflection_type: ReflectionType;
  final_content: string; // JSON string of { sectionKey: text }
  created_at: string;
  finalized_at: string;
}

export interface TemplateSection {
  key: string;
  label: string;
  placeholder: string;
}

export type RootStackParamList = {
  MainTabs: undefined;
  InputMethod: { reflectionType: ReflectionType };
  VoiceRecording: { reflectionType: ReflectionType };
  Transcription: { audioUri: string; reflectionType: ReflectionType };
  DraftEdit: { draftId: string };
  Confirm: { draftId: string };
  ReflectionDetail: { recordId: string };
};

export type MainTabParamList = {
  Home: undefined;
  History: undefined;
};
