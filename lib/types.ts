export type ContentPurpose =
  | "media_coverage"
  | "seo_traffic"
  | "lead_generation"
  | "branding"
  | "investor_relations"
  | "recruitment";

export type ToneStyle =
  | "professional"
  | "friendly"
  | "authoritative"
  | "inspiring"
  | "casual"
  | "technical";

export type OutputType =
  | "full_package"
  | "press_release"
  | "newsletter"
  | "sns"
  | "brunch"
  | "youtube"
  | "image_guide"
  | "qc_report";

export type SourceCategory = "owned" | "public" | "private";

export interface SourceItem {
  id: string;
  url: string;
  category: SourceCategory;
  verified: boolean;
}

export interface Step0Data {
  newsValue: string;
  audienceQuestions: string;
  channelStrategy: string;
  contentHook: string;
}

export interface Step1Data {
  companyName: string;
  topic: string;
  purposes: ContentPurpose[];
  keyFacts: string;
  audienceBenefit: string;
  expectedQuestions: string;
  requiredPhrases: string;
  rawContent: string;
}

export interface Step2Data {
  sources: SourceItem[];
  marketContextUrl: string;
  youtubeUrl: string;
}

export interface Step3Data {
  outputTypes: OutputType[];
  toneStyle: ToneStyle;
  length: "concise" | "standard" | "detailed";
  includeQC: boolean;
}

export interface SavedPersona {
  companyName: string;
  outputTypes: OutputType[];
  toneStyle: ToneStyle;
  length: "concise" | "standard" | "detailed";
  includeQC: boolean;
  savedAt: string;
}

export interface GeneratorState {
  currentStep: number;
  mainPrompt: string;
  step0: Step0Data;
  step1: Step1Data;
  step2: Step2Data;
  step3: Step3Data;
  isGenerating: boolean;
  isAutofilling: boolean;
  generatedContent: GeneratedContent | null;
  error: string | null;
}

export interface GeneratedContent {
  pressRelease?: PressReleaseContent;
  newsletter?: NewsletterContent;
  sns?: SnsContent;
  brunch?: BrunchContent;
  youtube?: YoutubeContent;
  imageGuide?: ImageGuideContent;
  qcReport?: QCReportContent;
  generatedAt: string;
}

export interface PressReleaseContent {
  headline: string;
  subheadline: string;
  dateline: string;
  leadParagraph: string;
  bodyParagraphs: string[];
  quote: string;
  quoteAttribution: string;
  boilerplate: string;
  contactInfo: string;
  imageCaption?: string;
}

export interface NewsletterContent {
  subject: string;
  preheader: string;
  greeting: string;
  mainContent: string;
  ctaText: string;
  closing: string;
}

export interface SnsContent {
  instagram: string;
  facebook: string;
  threads: string;
  kakao: string;
  hashtags: string[];
}

export interface BrunchContent {
  title: string;
  subtitle: string;
  content: string;
  tags: string[];
}

export interface YoutubeContent {
  title: string;
  description: string;
  tags: string[];
  chapters?: string[];
}

export interface ImageGuideContent {
  mainImageConcept: string;
  thumbnailGuide: string;
  infographicIdeas: string[];
  socialImageSpecs: string;
}

export interface QCReportContent {
  factChecklist: QCItem[];
  riskAnalysis: string[];
  legalConsiderations: string[];
  overallScore: number;
  recommendations: string[];
}

export interface QCItem {
  claim: string;
  status: "verified" | "unverified" | "needs_review";
  notes?: string;
}

export type ReadinessLevel = "insufficient" | "basic" | "good" | "excellent";

export interface ReadinessScore {
  total: number;
  level: ReadinessLevel;
  breakdown: {
    confirmedFacts: number;
    urlSources: number;
    mediaAssets: number;
  };
}
