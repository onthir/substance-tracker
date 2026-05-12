export type Substance = {
  id: number;
  name: string;
  colorA: string;
  colorB: string;
  emoji: string | null;
  imageUri: string | null;
  unit: string;
  archived: boolean;
  createdAt: number;
};

export type NewSubstance = Omit<Substance, 'id' | 'createdAt' | 'archived'> & {
  archived?: boolean;
};

export type Entry = {
  id: number;
  substanceId: number;
  amount: number;
  note: string | null;
  usedAt: number;
  createdAt: number;
};

export type NewEntry = Omit<Entry, 'id' | 'createdAt'>;

export type EntryWithSubstance = Entry & { substance: Substance };
