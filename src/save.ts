import type { Room } from './layout'

export type SaveSlotId = 'auto' | 'slot1' | 'slot2' | 'slot3'

export interface SaveData {
  version: 1
  slot: SaveSlotId
  timestamp: number
  room: Room
  position: { x: number; y: number; z: number }
  yaw: number
  pitch: number
  transfers: number
}

const STORAGE_PREFIX = 'ironband.save.'
export const SAVE_SLOTS: SaveSlotId[] = ['auto', 'slot1', 'slot2', 'slot3']

let inBossFight = false

export function setBossFightActive(active: boolean): void {
  inBossFight = active
}

export function isBossFightActive(): boolean {
  return inBossFight
}

export function canSaveGame(slot: SaveSlotId): boolean {
  // Ручні слоти та F5 під час бос-файту заблоковані.
  // Автозбереження ('auto') дозволяємо — воно викликатиметься до і після бою.
  if (inBossFight && slot !== 'auto') return false
  return true
}

export function saveGame(
  slot: SaveSlotId,
  state: Omit<SaveData, 'version' | 'slot' | 'timestamp'>,
): SaveData | null {
  if (!canSaveGame(slot)) return null
  const data: SaveData = {
    version: 1,
    slot,
    timestamp: Date.now(),
    ...state,
  }
  try {
    localStorage.setItem(STORAGE_PREFIX + slot, JSON.stringify(data))
    return data
  } catch {
    return null
  }
}

export function loadGame(slot: SaveSlotId): SaveData | null {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + slot)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<SaveData>
    if (
      parsed.version !== 1 ||
      (parsed.room !== 'garage' && parsed.room !== 'lab') ||
      !parsed.position ||
      typeof parsed.position.x !== 'number' ||
      typeof parsed.position.y !== 'number' ||
      typeof parsed.position.z !== 'number' ||
      typeof parsed.yaw !== 'number' ||
      typeof parsed.pitch !== 'number'
    ) {
      return null
    }
    return {
      version: 1,
      slot,
      timestamp: typeof parsed.timestamp === 'number' ? parsed.timestamp : Date.now(),
      room: parsed.room,
      position: parsed.position,
      yaw: parsed.yaw,
      pitch: parsed.pitch,
      transfers: typeof parsed.transfers === 'number' ? parsed.transfers : 0,
    }
  } catch {
    return null
  }
}

export function listSaves(): SaveData[] {
  return SAVE_SLOTS.map(loadGame)
    .filter((item): item is SaveData => item !== null)
    .sort((a, b) => b.timestamp - a.timestamp)
}

export function getLatestSave(): SaveData | null {
  return listSaves()[0] ?? null
}

export function hasAnySave(): boolean {
  return getLatestSave() !== null
}

export function deleteSave(slot: SaveSlotId): void {
  try {
    localStorage.removeItem(STORAGE_PREFIX + slot)
  } catch {
    // Storage may be disabled.
  }
}