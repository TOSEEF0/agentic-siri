export interface Contact {
  id: string;
  name: string;
  phone: string;
  relationship?: string;
  usageCount: number;
}

export interface Note {
  id: string;
  content: string;
  timestamp: string;
}

export interface Memory {
  id: string;
  category: string;
  key: string;
  value: string;
  lastUpdated: string;
}

export interface AgentPlanStep {
  text: string;
  status: "pending" | "running" | "completed" | "failed";
}

export interface AgentResponse {
  intent: string;
  confidence: number;
  entities: {
    appName?: string;
    contactName?: string;
    messageContent?: string;
    searchQuery?: string;
    readLatest?: boolean;
  };
  plan: string[];
  spokenResponse: string;
  originalMessage?: string;
  refinedMessage?: string;
  refinementEnabled?: boolean;
}

export type SimulatedApp = "home" | "whatsapp" | "youtube" | "contacts" | "notes" | "dialer" | "calculator" | "settings" | "lab";
