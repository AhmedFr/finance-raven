export interface SyncState {
  revision: number;
  lastSynced: string | null;
  suspended: boolean;
  offline: boolean;
  blocked: boolean;
  epoch: number;
}

export const createSyncState = (): SyncState => ({ revision: 0, lastSynced: null, suspended: false, offline: false, blocked: false, epoch: 0 });

export const canWrite = (state: SyncState) => !state.suspended && !state.offline && !state.blocked;
