import { texture, type Workshop } from './workshop'
import { drawings } from './prints'

// Crop each illustration before uploading it. Only the individual prints go to the
// GPU, so the mip chain never picks up a neighboring picture at a distance.
const sheets = {
  exterior: ['chestnut', 'plaster', 'redBrick', 'cedar'],
  parents: ['mare', 'peony', 'daffodils', 'horseMagazine', 'beachChairs', 'horseSketch', 'planner', 'links', 'embroidery'],
  'parents-rug': ['medallion'],
  morty: ['saturnTrip', 'orbitComic', 'zapComic', 'saucer', 'exercise', 'robot', 'volcano', 'gecko', 'shuttle'],
  'space-rug': ['spaceRug'],
  summer: ['pop', 'palms', 'live', 'festival', 'cleats', 'kitten', 'daisy', 'doodles', 'ticket'],
  den: ['oceanLiner', 'rough', 'course', 'golfMagazine', 'strike', 'beacon', 'scorecard', 'shipPlan', 'alpine'],
  rick: ['helix', 'starChart', 'planetCalendar', 'crystals', 'jellyfish', 'radioDish', 'orbitStudy', 'floppy', 'waveform'],
  yard: ['meadow', 'shingles', 'masonry', 'earth'],
  kitchen: ['grove', 'barn', 'rocket', 'redPlate', 'goldPlate', 'tealPlate', 'cottage', 'cereal', 'berries'],
  entrance: ['oranges', 'seaside', 'letter', 'keyDish'],
  garage: ['saturn', 'orbits', 'moon', 'galaxy', 'stars', 'solar', 'meter', 'suds', 'mission'],
  dining: ['tomatoes', 'sunflowerChina', 'spaghetti', 'garlicBread'],
  lounge: ['sprig', 'orbit', 'world'],
  research: ['notes'],
  paintings: [
    'bay',
    'butterfly',
    'umbrella',
    'sunflowers',
    'fairway',
    'golfer',
    'mustard',
    'pony',
    'daisies',
  ],
  miniatures: ['wedding', 'dog', 'friends', 'aloe', 'spruce', 'sunset', 'swallowtail', 'poppies', 'wren'],
  keepsakes: ['orchard', 'ducks', 'cabin', 'lemons', 'mustangs', 'coast'],
  landscapes: ['canoe', 'boat', 'foal', 'bridge', 'lighthouse', 'pears'],
  posters: ['devil', 'mollusk', 'beach', 'vest', 'spotlight', 'blond', 'lightning', 'soccer', 'band'],
} as const

const customArt = {
  motorfest: '/artwork/motorfest.jpg',
  gophop: '/artwork/gophop.jpg',
  kistaSq: '/artwork/kista-sq.jpg',
  kistaWide: '/artwork/kista-wide.jpg',
  frogLive: '/artwork/frog-live.jpg',
} as const

type Tile = (typeof sheets)[keyof typeof sheets][number]
type CustomArtKey = keyof typeof customArt
type DarkPosterKey = 'ironTour' | 'metalRift' | 'neonBolt'
type Subject = Tile | keyof typeof drawings | CustomArtKey | DarkPosterKey
type Context = CanvasRenderingContext2D

// Пасхалки Iron M1LF у картинах та постерах по всьому будинку.
const houseOverrides: Partial<Record<Tile, CustomArtKey>> = {
  band: 'motorfest',
  festival: 'gophop',
  live: 'kistaWide',
  devil: 'frogLive',
  spotlight: 'kistaSq',
  bay: 'gophop',
  sunflowers: 'motorfest',
  fairway: 'kistaWide',
  mustard: 'frogLive',
  pony: 'kistaSq',
  butterfly: 'kistaSq',
  golfer: 'frogLive',
  umbrella: 'motorfest',
  pears: 'gophop',
  lemons: 'kistaWide',
  orchard: 'motorfest',
  daisies: 'kistaSq',
}

const darkPosters: Record<DarkPosterKey, (c: Context) => void> = {
  ironTour: (c) => {
    const g = c.createLinearGradient(0, 0, 0, 125)
    g.addColorStop(0, '#181428')
    g.addColorStop(0.58, '#4a1d44')
    g.addColorStop(1, '#c9503b')
    c.fillStyle = g
    c.fillRect(0, 0, 100, 125)
    c.strokeStyle = '#00f5d4'
    c.lineWidth = 2.6
    c.strokeRect(5, 5, 90, 115)
    c.fillStyle = '#0e1018'
    c.beginPath()
    c.arc(50, 56, 24, 0, Math.PI * 2)
    c.fill()
    c.strokeStyle = '#ff2e97'
    c.lineWidth = 2.4
    c.stroke()
    c.fillStyle = '#00f5d4'
    c.font = 'bold 15px sans-serif'
    c.textAlign = 'center'
    c.fillText('IRON M1LF', 50, 26)
    c.fillStyle = '#ffdf8e'
    c.font = 'bold 11px monospace'
    c.fillText('METAL SHOW', 50, 104)
  },
  metalRift: (c) => {
    c.fillStyle = '#12151f'
    c.fillRect(0, 0, 100, 125)
    const glow = c.createRadialGradient(50, 62, 4, 50, 62, 46)
    glow.addColorStop(0, '#00f5d4cc')
    glow.addColorStop(0.45, '#ff2e9766')
    glow.addColorStop(1, '#12151f00')
    c.fillStyle = glow
    c.fillRect(0, 0, 100, 125)
    c.strokeStyle = '#00f5d4'
    c.lineWidth = 2.2
    c.beginPath()
    c.moveTo(50, 16)
    c.lineTo(78, 62)
    c.lineTo(50, 108)
    c.lineTo(22, 62)
    c.closePath()
    c.stroke()
    c.fillStyle = '#f2f7ff'
    c.font = 'bold 13px sans-serif'
    c.textAlign = 'center'
    c.fillText('RIFT LIVE', 50, 66)
  },
  neonBolt: (c) => {
    c.fillStyle = '#14131c'
    c.fillRect(0, 0, 100, 125)
    c.fillStyle = '#ff2e97'
    c.beginPath()
    c.moveTo(58, 12)
    c.lineTo(28, 68)
    c.lineTo(50, 68)
    c.lineTo(40, 112)
    c.lineTo(74, 54)
    c.lineTo(52, 54)
    c.closePath()
    c.fill()
    c.strokeStyle = '#00f5d4'
    c.lineWidth = 2.2
    c.stroke()
  },
}

const prints: Partial<Record<Subject, (c: Context) => void>> = { ...drawings, ...darkPosters }

function drawCover(img: HTMLImageElement) {
  return (c: Context) => {
    const m = c.getTransform()
    const destW = 100 * Math.hypot(m.a, m.b)
    const destH = 125 * Math.hypot(m.c, m.d)
    const destAspect = destW > 0 && destH > 0 ? destW / destH : 100 / 125
    const srcAspect = img.naturalWidth / img.naturalHeight
    let sx = 0,
      sy = 0,
      sw = img.naturalWidth,
      sh = img.naturalHeight
    if (srcAspect > destAspect) {
      sw = sh * destAspect
      sx = (img.naturalWidth - sw) / 2
    } else if (srcAspect < destAspect) {
      sh = sw / destAspect
      sy = (img.naturalHeight - sh) / 2
    }
    c.drawImage(img, sx, sy, sw, sh, 0, 0, 100, 125)
  }
}

function drawFallback(label: string) {
  return (c: Context) => {
    c.fillStyle = '#151a21'
    c.fillRect(0, 0, 100, 125)
    c.strokeStyle = '#8dffcf'
    c.lineWidth = 3
    c.strokeRect(4, 4, 92, 117)
    c.fillStyle = '#8dffcf'
    c.font = 'bold 14px sans-serif'
    c.textAlign = 'center'
    c.fillText('IRON M1LF', 50, 56)
    c.fillStyle = '#d5efea'
    c.font = '10px monospace'
    c.fillText(label, 50, 76)
  }
}

export async function loadGallery() {
  await Promise.all([
    ...Object.entries(sheets).map(async ([name, names]) => {
      const sheet = new Image()
      sheet.src = `/artwork/${name}.webp`
      await sheet.decode()
      if (names.length === 1) {
        prints[names[0]] = (c) => c.drawImage(sheet, 0, 0, 100, 125)
        return
      }
      // Two square prints sit above the full-width map on the lounge sheet.
      const rows = name === 'lounge' || names.length === 4 ? 2 : 3
      const cols = name === 'lounge' ? 2 : names.length / rows
      const w = sheet.width / cols,
        h = sheet.height / rows
      names.forEach((key, index) => {
        const width = key === 'world' ? sheet.width : w,
          x = (index % cols) * w,
          y = Math.floor(index / cols) * h
        prints[key] = (c) => c.drawImage(sheet, x + 4, y + 4, width - 8, h - 8, 0, 0, 100, 125)
      })
    }),
    ...(Object.entries(customArt) as [CustomArtKey, string][]).map(async ([key, url]) => {
      const img = new Image()
      img.src = url
      try {
        await img.decode()
        const painter = drawCover(img)
        prints[key] = painter
        for (const [tile, target] of Object.entries(houseOverrides) as [Tile, CustomArtKey][]) {
          if (target === key) prints[tile] = painter
        }
      } catch {
        console.warn(`Custom artwork missing: ${url}`)
        prints[key] = drawFallback(key)
      }
    }),
  ])
}

const frames = {
  maple: '#5c4134',
  walnut: '#3b2824',
  sage: '#363b46',
  crimson: '#6b2a34',
  rose: '#54323a',
  pine: '#2a3d42',
  charcoal: '#232630',
}

// Drawings share a 100 × 125 coordinate system. Insets and mitres use
// physical proportions so the rails stay the same width on all four sides.
function picture(c: Context, key: Subject, inset: number) {
  const { width, height } = c.canvas
  c.save()
  c.translate(inset, inset)
  c.scale((width - 2 * inset) / 100, (height - 2 * inset) / 125)
  c.beginPath()
  c.rect(0, 0, 100, 125)
  c.clip()
  c.lineJoin = c.lineCap = 'round'
  c.strokeStyle = '#362934'
  c.lineWidth = 1.4
  drawPrint(c, key, 100, 125)
  c.restore()
}

export function painting(
  { box, decal }: Workshop,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  angle: number,
  key: Subject,
  frame: keyof typeof frames = 'maple',
  mat = 0,
  depth = Math.min(0.052, w * 0.12),
) {
  const side = Math.abs(Math.sin(angle)) > 0.5
  box(x, y, z, side ? depth : w, h, side ? w : depth, frames[frame])
  const scale = key === 'gallop' ? 1000 : Math.min(760, 600 / Math.max(w, h))
  const map = texture(Math.round(w * scale), Math.round(h * scale), (c) => {
    const { width: a, height: b } = c.canvas
    const rim = Math.round(Math.min(w * 0.085, 0.045) * scale)
    c.fillStyle = frames[frame]
    c.fillRect(0, 0, a, b)
    c.fillStyle = '#ffeac35c'
    c.fill(new Path2D(`M0 0H${a}L${a - rim} ${rim}H${rim}V${b - rim}L0 ${b}Z`))
    c.fillStyle = '#48223144'
    c.fill(new Path2D(`M0 ${b}L${rim} ${b - rim}H${a - rim}V${rim}L${a} 0V${b}Z`))
    c.strokeStyle = '#482d30'
    c.lineWidth = Math.max(1.5, scale * 0.004)
    c.strokeRect(0, 0, a, b)
    c.beginPath()
    for (const i of [0, a])
      for (const j of [0, b]) {
        c.moveTo(i, j)
        c.lineTo(i ? a - rim : rim, j ? b - rim : rim)
      }
    c.stroke()
    const darkMat =
      frame === 'charcoal' ||
      key in customArt ||
      key in darkPosters ||
      key in houseOverrides
    c.fillStyle = darkMat ? '#1a1d26' : key === 'umbrella' ? '#f5da92' : '#fff4db'
    c.fillRect(rim, rim, a - rim * 2, b - rim * 2)
    const inset = rim + mat * scale
    picture(c, key, inset)
    c.strokeRect(inset, inset, a - 2 * inset, b - 2 * inset)
    c.lineWidth *= 1.6
    c.strokeRect(rim, rim, a - 2 * rim, b - 2 * rim)
  })
  map.name = key
  const face = depth / 2 + 0.001
  decal(x + face * Math.sin(angle), y, z + face * Math.cos(angle), w - 0.009, h - 0.009, angle, map)
}

export function printTexture(key: Tile | CustomArtKey | DarkPosterKey, width = 180, height = 224) {
  const map = texture(width, height, (c) => picture(c, key, 0))
  map.name = key
  return map
}

// For small illustrations composited into an existing canvas, such as pinned notes.
export function drawPrint(c: Context, key: Subject, w: number, h: number) {
  const draw = prints[key]
  if (!draw) throw new Error(`Artwork not loaded: ${key}`)
  c.save()
  c.scale(w / 100, h / 125)
  draw(c)
  c.restore()
}

export function poster(
  shop: Workshop,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  angle: number,
  key: Subject,
  tilt: number,
) {
  const paper = texture(Math.round((512 * w) / h), 512, (c) => {
    const { width, height } = c.canvas
    c.fillStyle = '#181c22'
    c.fillRect(0, 0, width, height)
    picture(c, key, key === 'devil' || key === 'mollusk' ? 14 : 0)
    c.lineWidth = 5
    c.strokeStyle = '#252a33'
    c.strokeRect(0, 0, width, height)
    for (const u of [12, width - 12])
      for (const v of [13, height - 13]) {
        c.fillStyle = '#2c2529'
        c.beginPath()
        c.arc(u, v, 5, 0, 2 * Math.PI)
        c.fill()
        c.fillStyle = '#cfd8dc'
        c.fillRect(u - 3, v - 3, 3, 3)
      }
  })
  paper.name = key
  shop.decal(x, y, z, w, h, angle, paper).rotateZ(-tilt)
}