import { applyTranslations, getLocale, setLocale, t } from './i18n'
import { hasAnySave, isBossFightActive, loadGame, type SaveSlotId } from './save'

export type MenuMode = 'title' | 'pause'
export type MenuView = 'root' | 'save' | 'load' | 'settings'

export interface MenuCallbacks {
  onContinue: () => void
  onNewGame: () => void
  onSaveSlot: (slot: Exclude<SaveSlotId, 'auto'>) => boolean
  onLoadSlot: (slot: SaveSlotId) => void
  onReturnToTitle: () => void
  onDeny?: () => void
}

const SLOT_LABEL_KEYS = {
  auto: 'menu.slots.auto',
  slot1: 'menu.slots.slot1',
  slot2: 'menu.slots.slot2',
  slot3: 'menu.slots.slot3',
} as const

export function createMenu(callbacks: MenuCallbacks) {
  const titleEl = document.querySelector<HTMLElement>('#menu-title')!
  const viewRoot = document.querySelector<HTMLElement>('#view-root')!
  const viewSlots = document.querySelector<HTMLElement>('#view-slots')!
  const viewSettings = document.querySelector<HTMLElement>('#view-settings')!
  const hintEl = document.querySelector<HTMLElement>('#menu-hint')!

  const btnContinue = document.querySelector<HTMLButtonElement>('#btn-continue')!
  const btnNew = document.querySelector<HTMLButtonElement>('#btn-new')!
  const btnSave = document.querySelector<HTMLButtonElement>('#btn-save')!
  const btnLoad = document.querySelector<HTMLButtonElement>('#btn-load')!
  const btnSettings = document.querySelector<HTMLButtonElement>('#btn-settings')!
  const btnToTitle = document.querySelector<HTMLButtonElement>('#btn-to-title')!
  const btnExit = document.querySelector<HTMLButtonElement>('#btn-exit')!

  const slotsTitle = document.querySelector<HTMLElement>('#slots-title')!
  const slotsList = document.querySelector<HTMLElement>('#slots-list')!
  const slotsBack = document.querySelector<HTMLButtonElement>('#slots-back')!
  const settingsBack = document.querySelector<HTMLButtonElement>('#settings-back')!

  const langUk = document.querySelector<HTMLButtonElement>('#lang-uk')!
  const langEn = document.querySelector<HTMLButtonElement>('#lang-en')!

  let mode: MenuMode = 'title'
  let view: MenuView = 'root'

  function setHint(text: string) {
    hintEl.textContent = text
  }

  function defaultRootHint(): string {
    if (mode === 'pause') return t('menu.hint.resume')
    return hasAnySave() ? t('menu.hint.continue') : t('menu.hint.newGame')
  }

  function formatTime(ts: number): string {
    const localeCode = getLocale() === 'uk' ? 'uk-UA' : 'en-US'
    return new Date(ts).toLocaleString(localeCode, {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  function renderSlots() {
    const isSaveMode = view === 'save'
    slotsTitle.textContent = isSaveMode ? t('menu.slots.saveTitle') : t('menu.slots.loadTitle')
    slotsList.innerHTML = ''

    const slots: SaveSlotId[] = isSaveMode ? ['slot1', 'slot2', 'slot3'] : ['auto', 'slot1', 'slot2', 'slot3']

    for (const slot of slots) {
      const data = loadGame(slot)
      const card = document.createElement('button')
      card.type = 'button'
      card.className = 'slot-card'
      if (!isSaveMode && !data) card.disabled = true

      const nameEl = document.createElement('span')
      nameEl.className = 'slot-name'
      nameEl.textContent = t(SLOT_LABEL_KEYS[slot])

      const metaEl = document.createElement('span')
      metaEl.className = data ? 'slot-meta' : 'slot-meta slot-empty'
      if (data) {
        const roomName = data.room === 'garage' ? t('room.garage') : t('room.lab')
        metaEl.textContent = `${roomName} · ${formatTime(data.timestamp)}`
      } else {
        metaEl.textContent = t('menu.slots.empty')
      }

      card.append(nameEl, metaEl)
      card.onclick = () => {
        if (isSaveMode) {
          if (slot !== 'auto' && callbacks.onSaveSlot(slot)) {
            renderSlots()
            setHint(`${t('notice.saved')} — ${t(SLOT_LABEL_KEYS[slot])}.`)
          }
        } else if (data) {
          callbacks.onLoadSlot(slot)
        }
      }
      slotsList.appendChild(card)
    }
  }

  function updateLanguageButtons() {
    const loc = getLocale()
    langUk.classList.toggle('active', loc === 'uk')
    langEn.classList.toggle('active', loc === 'en')
  }

  function showView(next: MenuView) {
    view = next
    viewRoot.hidden = next !== 'root'
    viewSlots.hidden = next !== 'save' && next !== 'load'
    viewSettings.hidden = next !== 'settings'

    if (next === 'save') {
      renderSlots()
      setHint(t('menu.slots.saveHint'))
    } else if (next === 'load') {
      renderSlots()
      setHint(t('menu.slots.loadHint'))
    } else if (next === 'settings') {
      updateLanguageButtons()
      setHint(t('menu.hint.settings'))
    } else {
      setHint(defaultRootHint())
    }
  }

  function refresh() {
    const hasSaves = hasAnySave()
    const bossLocked = isBossFightActive()

    if (mode === 'title') {
      titleEl.innerHTML = 'IRON BAND:<br />METAL SHOW'
      btnContinue.hidden = !hasSaves
      btnContinue.querySelector('span')!.textContent = t('menu.continue')
      btnNew.hidden = false
      btnSave.hidden = true
      btnToTitle.hidden = true
      btnExit.hidden = false
    } else {
      titleEl.textContent = t('menu.paused')
      btnContinue.hidden = false
      btnContinue.querySelector('span')!.textContent = t('menu.resume')
      btnNew.hidden = true
      btnSave.hidden = false
      btnToTitle.hidden = false
      btnExit.hidden = true
    }

    btnSave.classList.toggle('is-locked', bossLocked)
    btnSave.setAttribute('aria-disabled', String(bossLocked))

    btnLoad.classList.toggle('is-locked', !hasSaves)
    btnLoad.setAttribute('aria-disabled', String(!hasSaves))

    updateLanguageButtons()
    if (view === 'save' || view === 'load') renderSlots()
    else if (view === 'root') setHint(defaultRootHint())
  }

  function bindHoverHint(button: HTMLButtonElement, getHint: () => string) {
    const update = () => setHint(getHint())
    button.addEventListener('mouseenter', update)
    button.addEventListener('focus', update)
  }

  bindHoverHint(btnContinue, () => (mode === 'pause' ? t('menu.hint.resume') : t('menu.hint.continue')))
  bindHoverHint(btnNew, () => t('menu.hint.newGame'))
  bindHoverHint(btnSave, () => (isBossFightActive() ? t('menu.hint.saveBlocked') : t('menu.hint.save')))
  bindHoverHint(btnLoad, () => (hasAnySave() ? t('menu.hint.load') : t('menu.hint.loadEmpty')))
  bindHoverHint(btnSettings, () => t('menu.hint.settings'))
  bindHoverHint(btnToTitle, () => t('menu.hint.toTitle'))
  bindHoverHint(btnExit, () => t('menu.hint.exit'))

  btnContinue.onclick = () => callbacks.onContinue()
  btnNew.onclick = () => callbacks.onNewGame()
  btnSave.onclick = () => {
    if (isBossFightActive()) {
      callbacks.onDeny?.()
      setHint(t('menu.hint.saveBlocked'))
      return
    }
    showView('save')
  }
  btnLoad.onclick = () => {
    if (!hasAnySave()) {
      callbacks.onDeny?.()
      setHint(t('menu.hint.loadEmpty'))
      return
    }
    showView('load')
  }
  btnSettings.onclick = () => showView('settings')
  btnToTitle.onclick = () => {
    callbacks.onReturnToTitle()
    setMode('title')
  }
  btnExit.onclick = () => window.close()

  slotsBack.onclick = () => showView('root')
  settingsBack.onclick = () => showView('root')

  const switchLang = (locale: 'uk' | 'en') => {
    setLocale(locale)
    applyTranslations()
    refresh()
  }
  langUk.onclick = () => switchLang('uk')
  langEn.onclick = () => switchLang('en')

  function setMode(nextMode: MenuMode) {
    mode = nextMode
    showView('root')
    refresh()
  }

  function handleEscape(): boolean {
    if (view !== 'root') {
      showView('root')
      return true
    }
    return false
  }

  refresh()
  setHint(defaultRootHint())

  return {
    setMode,
    refresh,
    handleEscape,
  }
}