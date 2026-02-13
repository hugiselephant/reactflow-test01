import type { PlaygroundState, SaveSlot } from '../types';

const AUTOSAVE_KEY = 'rf-playground-autosave';
const SLOTS_KEY = 'rf-playground-slots';

// --- Autosave ---

export function loadAutosave(): PlaygroundState | null {
  try {
    const raw = localStorage.getItem(AUTOSAVE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PlaygroundState;
  } catch {
    return null;
  }
}

export function writeAutosave(state: PlaygroundState): void {
  try {
    localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(state));
  } catch {
    // localStorage full or disabled — silently ignore
  }
}

export function clearAutosave(): void {
  localStorage.removeItem(AUTOSAVE_KEY);
}

// --- Named Save Slots ---

export function loadSlots(): SaveSlot[] {
  try {
    const raw = localStorage.getItem(SLOTS_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as SaveSlot[];
  } catch {
    return [];
  }
}

function writeSlots(slots: SaveSlot[]): void {
  try {
    localStorage.setItem(SLOTS_KEY, JSON.stringify(slots));
  } catch {
    // silently ignore
  }
}

export function saveToSlot(name: string, state: PlaygroundState): SaveSlot {
  const slots = loadSlots();
  const slot: SaveSlot = {
    id: `slot-${Date.now()}`,
    name,
    savedAt: Date.now(),
    state,
  };
  slots.push(slot);
  writeSlots(slots);
  return slot;
}

export function overwriteSlot(slotId: string, state: PlaygroundState): void {
  const slots = loadSlots();
  const idx = slots.findIndex((s) => s.id === slotId);
  if (idx === -1) return;
  slots[idx] = { ...slots[idx], savedAt: Date.now(), state };
  writeSlots(slots);
}

export function deleteSlot(slotId: string): void {
  const slots = loadSlots().filter((s) => s.id !== slotId);
  writeSlots(slots);
}

export function renameSlot(slotId: string, newName: string): void {
  const slots = loadSlots();
  const idx = slots.findIndex((s) => s.id === slotId);
  if (idx === -1) return;
  slots[idx] = { ...slots[idx], name: newName };
  writeSlots(slots);
}
