
export type Language = 'en' | 'te' | 'ta' | 'kn' | 'hi';

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  image?: string;
  sources?: { title: string; uri: string }[];
  isSearching?: boolean;
}

export interface AdvisoryResult {
  id: string;
  timestamp: number;
  cropName?: string;
  problem: string;
  reason: string;
  steps: string[];
  pesticides: string[];
  prevention: string[];
  confidence: number;
  imageUrl?: string;
  queryText?: string;
  language: Language;
}

export interface Dictionary {
  // Navigation
  navHome: string;
  navChatbot: string;
  navDeepResearch: string;
  navHistory: string;
  
  // Home Page
  heroTagline: string;
  heroTitle: string;
  heroSubtitle: string;
  scanTitle: string;
  scanDesc: string;
  chatTitle: string;
  chatDesc: string;
  featureResearchTitle: string;
  featureResearchDesc: string;
  featureAiTitle: string;
  featureAiDesc: string;
  featureLangTitle: string;
  featureLangDesc: string;
  trustTitle: string;
  trustDesc: string;

  // Query Page
  diagnosisCenter: string;
  uploadPlaceholder: string;
  describePlaceholder: string;
  imageLocked: string;
  recording: string;
  analyzing: string;
  submit: string;
  uploadBtn: string;

  // Chatbot Page
  chatbotTitle: string;
  chatbotPlaceholder: string;
  researchEnabled: string;
  researchDisabled: string;
  voiceAssistant: string;
  stopVoice: string;

  // Deep Research Page
  researchLabTitle: string;
  researchLabSubtitle: string;
  proAccess: string;
  searchPlaceholder: string;
  conductAnalysis: string;
  marketIntel: string;
  marketIntelDesc: string;
  weatherImpact: string;
  weatherImpactDesc: string;
  pestWarning: string;
  pestWarningDesc: string;
  groundingQuery: string;
  scanningDatabases: string;
  verifiedSources: string;
  back: string;

  // Results Page
  expertAdvisory: string;
  verifiedDiagnosis: string;
  detectedProblem: string;
  whyHappened: string;
  whatToDo: string;
  pesticidesToUse: string;
  preventionMeasures: string;
  confidenceIndicator: string;
  lowConfidenceWarning: string;
  finishBtn: string;

  // History Page
  historyTitle: string;
  noHistory: string;
  clearHistoryConfirm: string;
}

export interface AppState {
  language: Language;
  setLanguage: (lang: Language) => void;
  history: AdvisoryResult[];
  addHistory: (item: AdvisoryResult) => void;
}
