import { create } from "zustand";
import type { ProposalRequest } from "../../../domain/caisses";

interface ProposalState {
  request: ProposalRequest | null;
  open: (request: ProposalRequest) => void;
  close: () => void;
}

export const useProposalStore = create<ProposalState>((set) => ({
  request: null,
  open: (request) => set({ request }),
  close: () => set({ request: null }),
}));
