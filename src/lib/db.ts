import Dexie, { type Table } from 'dexie';
import { WorkspaceMode, WorkspaceState } from './types';

interface WorkspaceSnapshotRow {
  key: 'snapshot';
  state: WorkspaceState;
  updatedAt: string;
}

class CorneaDatabase extends Dexie {
  workspace!: Table<WorkspaceSnapshotRow, 'snapshot'>;

  constructor(name: string) {
    super(name);
    this.version(1).stores({
      workspace: 'key, updatedAt',
    });
  }
}

// Completely isolated IndexedDB databases for Live and Demo modes
const liveDb = new CorneaDatabase('cornea_os_live_db');
const demoDb = new CorneaDatabase('cornea_os_demo_db');

function getDb(mode: WorkspaceMode): CorneaDatabase {
  return mode === 'demo' ? demoDb : liveDb;
}

export async function readWorkspaceFromDb(
  mode: WorkspaceMode
): Promise<WorkspaceState | null> {
  try {
    const row = await getDb(mode).workspace.get('snapshot');
    return row?.state ?? null;
  } catch {
    return null;
  }
}

export async function writeWorkspaceToDb(
  mode: WorkspaceMode,
  state: WorkspaceState
): Promise<void> {
  try {
    await getDb(mode).workspace.put({
      key: 'snapshot',
      state,
      updatedAt: new Date().toISOString(),
    });
  } catch {
    // ignore storage quota errors gracefully
  }
}

export async function requestPersistentStorage(): Promise<boolean> {
  try {
    if (navigator.storage && navigator.storage.persist) {
      return await navigator.storage.persist();
    }
  } catch {
    // ignore
  }
  return false;
}
