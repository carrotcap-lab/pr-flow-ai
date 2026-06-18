"use client";

import { create } from "zustand";
import type {
  GeneratorState,
  Step0Data,
  Step1Data,
  Step2Data,
  Step3Data,
  GeneratedContent,
  SourceItem,
  SavedPersona,
} from "@/lib/types";

const defaultStep0: Step0Data = {
  newsValue: "",
  audienceQuestions: "",
  channelStrategy: "",
  contentHook: "",
};

const defaultStep1: Step1Data = {
  companyName: "",
  topic: "",
  purposes: [],
  keyFacts: "",
  audienceBenefit: "",
  expectedQuestions: "",
  requiredPhrases: "",
  rawContent: "",
};

const defaultStep2: Step2Data = {
  sources: [],
  marketContextUrl: "",
  youtubeUrl: "",
};

const defaultStep3: Step3Data = {
  outputTypes: ["full_package"],
  toneStyle: "professional",
  length: "standard",
  includeQC: true,
};

const PERSONA_KEY = "pr-flow-persona";

export function loadPersona(): SavedPersona | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(PERSONA_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function savePersona(persona: SavedPersona) {
  if (typeof window === "undefined") return;
  localStorage.setItem(PERSONA_KEY, JSON.stringify(persona));
}

export function deletePersona() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(PERSONA_KEY);
}

interface GeneratorStore extends GeneratorState {
  setStep: (step: number) => void;
  setMainPrompt: (prompt: string) => void;
  updateStep0: (data: Partial<Step0Data>) => void;
  updateStep1: (data: Partial<Step1Data>) => void;
  updateStep2: (data: Partial<Step2Data>) => void;
  updateStep3: (data: Partial<Step3Data>) => void;
  addSource: (source: Omit<SourceItem, "id" | "verified">) => void;
  removeSource: (id: string) => void;
  setGenerating: (val: boolean) => void;
  setAutofilling: (val: boolean) => void;
  setGeneratedContent: (content: GeneratedContent | null) => void;
  setError: (error: string | null) => void;
  applyPersona: (persona: SavedPersona) => void;
  reset: () => void;
}

export const useGeneratorStore = create<GeneratorStore>((set) => ({
  currentStep: 0,
  mainPrompt: "",
  step0: defaultStep0,
  step1: defaultStep1,
  step2: defaultStep2,
  step3: defaultStep3,
  isGenerating: false,
  isAutofilling: false,
  generatedContent: null,
  error: null,

  setStep: (step) => set({ currentStep: step }),
  setMainPrompt: (prompt) => set({ mainPrompt: prompt }),

  updateStep0: (data) => set((state) => ({ step0: { ...state.step0, ...data } })),
  updateStep1: (data) => set((state) => ({ step1: { ...state.step1, ...data } })),
  updateStep2: (data) => set((state) => ({ step2: { ...state.step2, ...data } })),
  updateStep3: (data) => set((state) => ({ step3: { ...state.step3, ...data } })),

  addSource: (source) =>
    set((state) => ({
      step2: {
        ...state.step2,
        sources: [
          ...state.step2.sources,
          { ...source, id: Math.random().toString(36).slice(2), verified: false },
        ],
      },
    })),

  removeSource: (id) =>
    set((state) => ({
      step2: { ...state.step2, sources: state.step2.sources.filter((s) => s.id !== id) },
    })),

  setGenerating: (val) => set({ isGenerating: val }),
  setAutofilling: (val) => set({ isAutofilling: val }),
  setGeneratedContent: (content) => set({ generatedContent: content }),
  setError: (error) => set({ error }),

  applyPersona: (persona) =>
    set((state) => ({
      step1: { ...state.step1, companyName: persona.companyName || state.step1.companyName },
      step3: {
        outputTypes: persona.outputTypes,
        toneStyle: persona.toneStyle,
        length: persona.length,
        includeQC: persona.includeQC,
      },
    })),

  reset: () =>
    set({
      currentStep: 0,
      mainPrompt: "",
      step0: defaultStep0,
      step1: defaultStep1,
      step2: defaultStep2,
      step3: defaultStep3,
      isGenerating: false,
      isAutofilling: false,
      generatedContent: null,
      error: null,
    }),
}));
