export type UserTier = 'free' | 'premium';

export type RiskLevel = 'low' | 'medium' | 'high';

export type Priority = 'low' | 'medium' | 'high';

export interface CategoryScore {
  score: number;
  points: string[];
  recommendations?: string[];
}

export interface CategoryScores {
  gezag: CategoryScore;
  persoonlijkeArbeid: CategoryScore;
  loon: CategoryScore;
  ondernemerschap: CategoryScore;
}

export interface Improvement {
  category: string;
  title: string;
  problem: string | null;
  solution: string;
  template?: string | null;
  priority: Priority;
  timeframe: string;
  actionItems?: string[];
}

export interface ActionPlan {
  status: 'good' | 'needsImprovement' | 'urgent';
  improvements: Improvement[];
  nextSteps: string[];
}

export interface AnalysisResult {
  id: string;
  email: string;
  score: number;
  riskLevel: RiskLevel;
  categories: CategoryScores;
  aiMotivation: string[];
  actionPlan: ActionPlan;
  isPaid: boolean;
  createdAt: string;
  paidAt?: string | null;
  paymentId?: string | null;
}

export interface QuestionnaireAnswers {
  gezag: {
    wieBepaaltWerktijden?: string;
    kunJeOpdrachtenWeigeren?: string;
    moetJeRapporteren?: string;
  };
  persoonlijkeArbeid: {
    magUitbesteden?: string;
    eigenTools?: string;
    werkLocatie?: string;
  };
  loon: {
    betalingBasis?: string;
    eigenPrijzen?: string;
    factuurBTW?: string;
  };
  ondernemerschap: {
    meerdereOpdrachtgevers?: string;
    eigenWebsiteMarketing?: string;
    kvk?: string;
    btwNummer?: string;
  };
}

export interface ContractData {
  rateAmount?: number | null;
  rateType?: 'hour' | 'day' | null;
  location?: 'client' | 'remote' | 'hybrid' | null;
  workingHours?: 'fixed' | 'flexible' | null;
  substitutability?: 'allowed' | 'restricted' | 'forbidden' | null;
  duration?: {
    value?: number | null;
    unit?: 'days' | 'weeks' | 'months' | 'years' | 'indefinite' | null;
  } | null;
  exclusivity?: boolean | null;
}

