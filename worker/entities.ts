import { IndexedEntity } from "./core-utils";
import type { DrawState, Couple } from "@shared/types";
import { acheteurs as initialAcheteurs, beneficiaires as initialBeneficiaires } from "@shared/family";
const DRAW_ID = "spugna-2024";
const initialRecipientCounts = initialBeneficiaires.reduce((acc: { [key: string]: number }, name: string) => ({ ...acc, [name]: 0 }), {});
const getExclusionsForBuyer = (buyer: string, state: DrawState): string[] => {
  const exclusions = new Set<string>([buyer]);
  const couple = state.couples.find(c => c.partner1 === buyer || c.partner2 === buyer);
  if (couple) {
    exclusions.add(couple.partner1);
    exclusions.add(couple.partner2);
    couple.children.forEach(child => exclusions.add(child));
  }
  return Array.from(exclusions);
};
export class DrawsEntity extends IndexedEntity<DrawState> {
  static readonly entityName = "draw";
  static readonly indexName = "draws";
  static readonly initialState: DrawState = {
    id: DRAW_ID,
    assignments: {},
    recipientCounts: initialRecipientCounts,
    acheteurs: initialAcheteurs,
    beneficiaires: initialBeneficiaires,
    couples: [
      { id: crypto.randomUUID(), partner1: "Julian", partner2: "Marion", children: ["Milan", "Deva"] },
      { id: crypto.randomUUID(), partner1: "Franck", partner2: "Pascale", children: [] },
      { id: crypto.randomUUID(), partner1: "Lorris", partner2: "Renata", children: ["Marie-Louise"] },
      { id: crypto.randomUUID(), partner1: "Dorian", partner2: "Alexia", children: [] },
    ],
  };
  async performDraw(buyer: string): Promise<string[]> {
    return this.mutate(state => {
      if (state.assignments[buyer] && state.assignments[buyer].length > 0) {
        return state;
      }
      const buyerExclusions = getExclusionsForBuyer(buyer, state);
      let availableRecipients = state.beneficiaires.filter(r => !buyerExclusions.includes(r));
      const chosenRecipients: string[] = [];
      const tempRecipientCounts = { ...state.recipientCounts };
      for (let i = 0; i < 3; i++) {
        if (availableRecipients.length === 0) break;
        availableRecipients.sort((a, b) => {
          const countA = tempRecipientCounts[a] || 0;
          const countB = tempRecipientCounts[b] || 0;
          if (countA !== countB) return countA - countB;
          return Math.random() - 0.5;
        });
        const recipient = availableRecipients.shift();
        if (recipient) {
          chosenRecipients.push(recipient);
          tempRecipientCounts[recipient] = (tempRecipientCounts[recipient] || 0) + 1;
        }
      }
      if (chosenRecipients.length === 0 && availableRecipients.length > 0) {
        throw new Error("Could not select any recipient.");
      }
      if (chosenRecipients.length < 3) {
        console.warn(`Could only assign ${chosenRecipients.length} recipients to ${buyer}.`);
      }
      return {
        ...state,
        assignments: { ...state.assignments, [buyer]: chosenRecipients },
        recipientCounts: tempRecipientCounts,
      };
    }).then(newState => newState.assignments[buyer]);
  }
  async resetDraw(): Promise<void> {
    await this.mutate(state => {
      const newRecipientCounts = state.beneficiaires.reduce((acc, name) => ({ ...acc, [name]: 0 }), {});
      return {
        ...state,
        assignments: {},
        recipientCounts: newRecipientCounts,
      };
    });
  }
  async addPerson(name: string, isBuyer: boolean): Promise<DrawState> {
    return this.mutate(state => {
      if (state.beneficiaires.includes(name)) return state;
      const newBeneficiaires = [...state.beneficiaires, name];
      const newAcheteurs = isBuyer ? [...state.acheteurs, name] : state.acheteurs;
      const newRecipientCounts = newBeneficiaires.reduce((acc, n) => ({ ...acc, [n]: 0 }), {});
      return {
        ...state,
        acheteurs: newAcheteurs,
        beneficiaires: newBeneficiaires,
        assignments: {},
        recipientCounts: newRecipientCounts,
      };
    });
  }
  async deletePerson(name: string): Promise<DrawState> {
    return this.mutate(state => {
      if (!state.beneficiaires.includes(name)) return state;
      const newAcheteurs = state.acheteurs.filter(p => p !== name);
      const newBeneficiaires = state.beneficiaires.filter(p => p !== name);
      const newCouples = state.couples
        .map(c => ({
          ...c,
          children: c.children.filter(child => child !== name),
        }))
        .filter(c => c.partner1 !== name && c.partner2 !== name);
      const newRecipientCounts = newBeneficiaires.reduce((acc, n) => ({ ...acc, [n]: 0 }), {});
      return {
        ...state,
        acheteurs: newAcheteurs,
        beneficiaires: newBeneficiaires,
        couples: newCouples,
        assignments: {},
        recipientCounts: newRecipientCounts,
      };
    });
  }
  async addCouple(partner1: string, partner2: string): Promise<DrawState> {
    return this.mutate(state => {
      const newCouple: Couple = { id: crypto.randomUUID(), partner1, partner2, children: [] };
      return { ...state, couples: [...state.couples, newCouple], assignments: {}, recipientCounts: state.beneficiaires.reduce((acc, n) => ({ ...acc, [n]: 0 }), {}) };
    });
  }
  async updateCouple(coupleId: string, children: string[]): Promise<DrawState> {
    return this.mutate(state => {
      const newCouples = state.couples.map(c => c.id === coupleId ? { ...c, children } : c);
      return { ...state, couples: newCouples, assignments: {}, recipientCounts: state.beneficiaires.reduce((acc, n) => ({ ...acc, [n]: 0 }), {}) };
    });
  }
  async deleteCouple(coupleId: string): Promise<DrawState> {
    return this.mutate(state => {
      const newCouples = state.couples.filter(c => c.id !== coupleId);
      return { ...state, couples: newCouples, assignments: {}, recipientCounts: state.beneficiaires.reduce((acc, n) => ({ ...acc, [n]: 0 }), {}) };
    });
  }
}