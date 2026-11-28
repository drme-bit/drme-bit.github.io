export interface Citation {
  id: string;
  index: number;
  url: string;
  title: string;
}

export interface SuggestedPrompt {
  id: string;
  label: string;
  /** Optional full prompt sent when the suggestion is picked. */
  value?: string;
}
