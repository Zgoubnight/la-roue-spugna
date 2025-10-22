import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { DrawResult, RecipientCounts, DrawState, Couple } from '@shared/types';
type DrawStatus = 'pending' | 'drawn';
type BuyerState = {
  name: string;
  status: DrawStatus;
};
type State = {
  buyers: BuyerState[];
  acheteurs: string[];
  beneficiaires: string[];
  couples: Couple[];
  loggedInUser: string | null;
  results: DrawResult;
  recipientCounts: RecipientCounts;
  isSpinning: boolean;
  isModalOpen: boolean;
  lastResult: { buyer: string; recipients: string[] };
};
type Actions = {
  init: (drawState: DrawState) => void;
  updateFromState: (drawState: DrawState) => void;
  login: (name: string) => void;
  logout: () => void;
  startSpin: () => void;
  setResult: (buyer: string, recipients: string[]) => void;
  openModal: () => void;
  closeModal: () => void;
  reset: (drawState: DrawState) => void;
};
const initialState: State = {
  buyers: [],
  acheteurs: [],
  beneficiaires: [],
  couples: [],
  loggedInUser: null,
  results: {},
  recipientCounts: {},
  isSpinning: false,
  isModalOpen: false,
  lastResult: { buyer: '', recipients: [] },
};
export const useDrawStore = create<State & Actions>()(
  immer((set) => ({
    ...initialState,
    init: (drawState) => {
      set((state) => {
        state.acheteurs = drawState.acheteurs;
        state.beneficiaires = drawState.beneficiaires;
        state.couples = drawState.couples;
        state.results = drawState.assignments;
        state.recipientCounts = drawState.recipientCounts;
        state.buyers = drawState.acheteurs.map(name => ({
          name,
          status: drawState.assignments[name] ? 'drawn' : 'pending',
        }));
      });
    },
    updateFromState: (drawState) => {
      set((state) => {
        state.acheteurs = drawState.acheteurs;
        state.beneficiaires = drawState.beneficiaires;
        state.couples = drawState.couples;
        state.results = drawState.assignments;
        state.recipientCounts = drawState.recipientCounts;
        state.buyers = drawState.acheteurs.map(name => ({
          name,
          status: drawState.assignments[name] ? 'drawn' : 'pending',
        }));
        state.loggedInUser = null;
      });
    },
    login: (name) => {
      set({ loggedInUser: name });
    },
    logout: () => {
      set({ loggedInUser: null });
    },
    startSpin: () => {
      set({ isSpinning: true });
    },
    setResult: (buyer, recipients) => {
      set((state) => {
        state.isSpinning = false;
        state.results[buyer] = recipients;
        state.lastResult = { buyer, recipients };
        recipients.forEach(recipient => {
          state.recipientCounts[recipient] = (state.recipientCounts[recipient] || 0) + 1;
        });
        const buyerState = state.buyers.find(b => b.name === buyer);
        if (buyerState) {
          buyerState.status = 'drawn';
        }
      });
    },
    openModal: () => {
      set({ isModalOpen: true });
    },
    closeModal: () => {
      set((state) => {
        state.isModalOpen = false;
        state.lastResult = { buyer: '', recipients: [] };
      });
    },
    reset: (drawState) => {
      set((state) => {
        state.acheteurs = drawState.acheteurs;
        state.beneficiaires = drawState.beneficiaires;
        state.couples = drawState.couples;
        state.results = drawState.assignments;
        state.recipientCounts = drawState.recipientCounts;
        state.buyers = drawState.acheteurs.map(name => ({
          name,
          status: 'pending',
        }));
        state.loggedInUser = null;
        state.isSpinning = false;
        state.isModalOpen = false;
        state.lastResult = { buyer: '', recipients: [] };
      });
    },
  }))
);