import { create } from 'zustand';
import {
  addEntry as dbAddEntry,
  addSubstance as dbAddSubstance,
  deleteEntry as dbDeleteEntry,
  deleteSubstance as dbDeleteSubstance,
  listEntriesWithSubstance,
  listSubstances,
  updateSubstance as dbUpdateSubstance,
} from '@/db/queries';
import type {
  EntryWithSubstance,
  NewEntry,
  NewSubstance,
  Substance,
} from '@/db/types';

type State = {
  substances: Substance[];
  entries: EntryWithSubstance[];
  loaded: boolean;
  dataVersion: number;
};

type Actions = {
  init: () => void;
  refresh: () => void;
  addSubstance: (input: NewSubstance) => Substance;
  updateSubstance: (id: number, patch: Partial<NewSubstance>) => void;
  deleteSubstance: (id: number) => void;
  addEntry: (input: NewEntry) => void;
  deleteEntry: (id: number) => void;
};

export const useAppStore = create<State & Actions>((set, get) => ({
  substances: [],
  entries: [],
  loaded: false,
  dataVersion: 0,

  init: () => {
    if (get().loaded) return;
    set({
      substances: listSubstances(),
      entries: listEntriesWithSubstance(),
      loaded: true,
      dataVersion: get().dataVersion + 1,
    });
  },

  refresh: () => {
    set({
      substances: listSubstances(),
      entries: listEntriesWithSubstance(),
      dataVersion: get().dataVersion + 1,
    });
  },

  addSubstance: (input) => {
    const created = dbAddSubstance(input);
    get().refresh();
    return created;
  },

  updateSubstance: (id, patch) => {
    dbUpdateSubstance(id, patch);
    get().refresh();
  },

  deleteSubstance: (id) => {
    dbDeleteSubstance(id);
    get().refresh();
  },

  addEntry: (input) => {
    dbAddEntry(input);
    get().refresh();
  },

  deleteEntry: (id) => {
    dbDeleteEntry(id);
    get().refresh();
  },
}));
