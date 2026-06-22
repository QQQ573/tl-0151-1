import { create } from 'zustand'

export const COLOR_PALETTE: Record<string, { hex: string; weight: number; name: string }> = {
  H01: { hex: '#FFFFFF', weight: 1.00, name: '乳白' },
  H02: { hex: '#000000', weight: 1.30, name: '纯黑' },
  H03: { hex: '#FF1744', weight: 1.20, name: '大红' },
  H04: { hex: '#FF9100', weight: 1.15, name: '橙' },
  H05: { hex: '#FFEA00', weight: 1.10, name: '明黄' },
  H06: { hex: '#00E676', weight: 1.10, name: '草绿' },
  H07: { hex: '#00B0FF', weight: 1.10, name: '天蓝' },
  H08: { hex: '#3D5AFE', weight: 1.20, name: '藏青' },
  H09: { hex: '#D500F9', weight: 1.15, name: '紫' },
  H10: { hex: '#FF80AB', weight: 1.10, name: '粉' },
  H11: { hex: '#A1887F', weight: 1.40, name: '深棕' },
  H12: { hex: '#78909C', weight: 1.25, name: '灰' },
  H13: { hex: '#F5F5F5', weight: 1.02, name: '米白' },
  H14: { hex: '#424242', weight: 1.28, name: '深灰' },
  H15: { hex: '#C62828', weight: 1.22, name: '深红' },
  H16: { hex: '#E65100', weight: 1.18, name: '深橙' },
  H17: { hex: '#F9A825', weight: 1.12, name: '金黄' },
  H18: { hex: '#2E7D32', weight: 1.15, name: '深绿' },
  H19: { hex: '#01579B', weight: 1.22, name: '深蓝' },
  H20: { hex: '#4A148C', weight: 1.20, name: '深紫' },
  H21: { hex: '#880E4F', weight: 1.18, name: '玫红' },
  H22: { hex: '#FFCCBC', weight: 1.05, name: '肤' },
  H23: { hex: '#6D4C41', weight: 1.35, name: '咖啡' },
  H24: { hex: '#B0BEC5', weight: 1.15, name: '银灰' },
}

export type BaseType = 'keychain' | 'ornament' | 'phonestand'

export interface Bead {
  id: string
  layer: number
  row: number
  col: number
  colorId: string
  isHanger?: boolean
}

export interface LayerState {
  index: number
  visible: boolean
}

export interface CenterOfGravity {
  x: number
  y: number
  z: number
  projectedX: number
  projectedZ: number
  withinBase: boolean
  overhangRatio: number
  warningCells: Array<{ layer: number; row: number; col: number }>
}

export interface ChannelSegment {
  row: number
  col: number
  startLayer: number
  endLayer: number
  valid: boolean
}

export interface ChannelBreakpoint {
  layer: number
  row: number
  col: number
  direction: 'up' | 'down'
}

export interface BeadChannel {
  id: string
  row: number
  col: number
  segments: ChannelSegment[]
  breakpoints: ChannelBreakpoint[]
  totalValidLayers: number
  maxContinuousLayers: number
  hangerLayer: number
}

export interface ForceResultant {
  forceX: number
  forceZ: number
  magnitude: number
  directionAngle: number
  cogOffsetX: number
  cogOffsetZ: number
  tippingRisk: 'low' | 'medium' | 'high'
  explanation: string
}

export const BEAD_SIZE = 1
export const BEAD_GAP = 0.05
export const LAYER_HEIGHT = 1.05

export const BASE_DIMENSIONS: Record<BaseType, { width: number; depth: number; height: number; offsetX: number; offsetZ: number }> = {
  keychain: { width: 4.6, depth: 4.6, height: 0.4, offsetX: 0, offsetZ: 0 },
  ornament: { width: 5.8, depth: 5.8, height: 0.6, offsetX: 0, offsetZ: 0 },
  phonestand: { width: 6.0, depth: 8.0, height: 0.8, offsetX: 0, offsetZ: 1.0 },
}

interface StoreState {
  beads: Bead[]
  layers: LayerState[]
  gridSize: number
  currentLayer: number
  currentColor: string
  baseType: BaseType
  hangerPositions: string[]
  showBeadChannels: boolean

  addLayer: () => void
  removeLayer: (index: number) => void
  toggleLayerVisibility: (index: number) => void
  setCurrentLayer: (index: number) => void
  setCurrentColor: (colorId: string) => void
  setGridSize: (size: number) => void
  setBaseType: (type: BaseType) => void
  toggleShowBeadChannels: () => void

  placeBead: (layer: number, row: number, col: number) => void
  removeBead: (layer: number, row: number, col: number) => void
  toggleHanger: (layer: number, row: number, col: number) => void
  clearAll: () => void

  getBeadAt: (layer: number, row: number, col: number) => Bead | undefined
  getVisibleBeads: () => Bead[]
  calculateCenterOfGravity: () => CenterOfGravity
  calculateBeadChannels: () => BeadChannel[]
  calculateForceResultant: () => ForceResultant
}

const beadId = (layer: number, row: number, col: number) => `b-${layer}-${row}-${col}`

const createInitialLayers = (): LayerState[] => [
  { index: 0, visible: true },
  { index: 1, visible: true },
  { index: 2, visible: true },
]

export const useBeadStore = create<StoreState>((set, get) => ({
  beads: [],
  layers: createInitialLayers(),
  gridSize: 4,
  currentLayer: 0,
  currentColor: 'H03',
  baseType: 'ornament',
  hangerPositions: [],
  showBeadChannels: false,

  addLayer: () => set(s => {
    const maxIdx = s.layers.length > 0 ? Math.max(...s.layers.map(l => l.index)) : -1
    return { layers: [...s.layers, { index: maxIdx + 1, visible: true }] }
  }),

  removeLayer: (index: number) => set(s => ({
    layers: s.layers.filter(l => l.index !== index),
    beads: s.beads.filter(b => b.layer !== index),
    currentLayer: s.currentLayer >= index && s.currentLayer > 0 ? s.currentLayer - 1 : s.currentLayer,
  })),

  toggleLayerVisibility: (index: number) => set(s => ({
    layers: s.layers.map(l => l.index === index ? { ...l, visible: !l.visible } : l),
  })),

  setCurrentLayer: (index: number) => set({ currentLayer: index }),
  setCurrentColor: (colorId: string) => set({ currentColor: colorId }),
  setGridSize: (size: number) => set(s => ({
    gridSize: size,
    beads: s.beads.filter(b => b.row < size && b.col < size),
  })),
  setBaseType: (type: BaseType) => set({ baseType: type }),
  toggleShowBeadChannels: () => set(s => ({ showBeadChannels: !s.showBeadChannels })),

  placeBead: (layer: number, row: number, col: number) => set(s => {
    const existing = s.beads.find(b => b.layer === layer && b.row === row && b.col === col)
    if (existing) {
      return {
        beads: s.beads.map(b => b.id === existing.id ? { ...b, colorId: s.currentColor } : b),
      }
    }
    return {
      beads: [...s.beads, {
        id: beadId(layer, row, col),
        layer, row, col,
        colorId: s.currentColor,
      }],
    }
  }),

  removeBead: (layer: number, row: number, col: number) => set(s => ({
    beads: s.beads.filter(b => !(b.layer === layer && b.row === row && b.col === col)),
    hangerPositions: s.hangerPositions.filter(h => h !== beadId(layer, row, col)),
  })),

  toggleHanger: (layer: number, row: number, col: number) => set(s => {
    const id = beadId(layer, row, col)
    const exists = s.hangerPositions.includes(id)
    return {
      hangerPositions: exists
        ? s.hangerPositions.filter(h => h !== id)
        : [...s.hangerPositions, id],
      beads: s.beads.map(b => b.id === id ? { ...b, isHanger: !exists } : b),
    }
  }),

  clearAll: () => set({ beads: [], hangerPositions: [] }),

  getBeadAt: (layer, row, col) => get().beads.find(b => b.layer === layer && b.row === row && b.col === col),

  getVisibleBeads: () => {
    const s = get()
    const visibleIndices = new Set(s.layers.filter(l => l.visible).map(l => l.index))
    return s.beads.filter(b => visibleIndices.has(b.layer))
  },

  calculateCenterOfGravity: () => {
    const s = get()
    const beads = s.beads
    const base = BASE_DIMENSIONS[s.baseType]
    const halfGrid = (s.gridSize - 1) / 2

    if (beads.length === 0) {
      return {
        x: 0, y: 0, z: 0,
        projectedX: 0, projectedZ: 0,
        withinBase: true,
        overhangRatio: 0,
        warningCells: [],
      }
    }

    let totalWeight = 0
    let sumX = 0, sumY = 0, sumZ = 0

    for (const bead of beads) {
      const color = COLOR_PALETTE[bead.colorId] || COLOR_PALETTE.H01
      const w = color.weight
      totalWeight += w
      sumX += (bead.col - halfGrid) * (BEAD_SIZE + BEAD_GAP) * w
      sumY += bead.layer * LAYER_HEIGHT * w
      sumZ += (bead.row - halfGrid) * (BEAD_SIZE + BEAD_GAP) * w
    }

    const cogX = sumX / totalWeight
    const cogY = sumY / totalWeight
    const cogZ = sumZ / totalWeight

    const baseHalfW = base.width / 2
    const baseHalfD = base.depth / 2
    const thresholdX = baseHalfW * 1.15
    const thresholdZ = baseHalfD * 1.15

    const overhangX = Math.max(0, Math.abs(cogX) - baseHalfW)
    const overhangZ = Math.max(0, Math.abs(cogZ) - baseHalfD)
    const maxOverhang = Math.max(overhangX / baseHalfW, overhangZ / baseHalfD)

    const withinBase = Math.abs(cogX) <= thresholdX && Math.abs(cogZ) <= thresholdZ

    const warningCells: Array<{ layer: number; row: number; col: number }> = []
    if (!withinBase) {
      for (const bead of beads) {
        const bx = (bead.col - halfGrid) * (BEAD_SIZE + BEAD_GAP)
        const bz = (bead.row - halfGrid) * (BEAD_SIZE + BEAD_GAP)
        const dirX = Math.sign(cogX) || 1
        const dirZ = Math.sign(cogZ) || 1
        if (bx * dirX > baseHalfW * 0.8 || bz * dirZ > baseHalfD * 0.8) {
          warningCells.push({ layer: bead.layer, row: bead.row, col: bead.col })
        }
      }
    }

    return {
      x: cogX,
      y: cogY,
      z: cogZ,
      projectedX: cogX,
      projectedZ: cogZ,
      withinBase,
      overhangRatio: maxOverhang,
      warningCells,
    }
  },

  calculateBeadChannels: () => {
    const s = get()
    const { beads, hangerPositions, layers } = s
    const beadSet = new Set(beads.map(b => b.id))
    const maxLayer = layers.length > 0 ? Math.max(...layers.map(l => l.index)) : 0

    const channels: BeadChannel[] = []

    for (const hangerId of hangerPositions) {
      const parts = hangerId.split('-')
      const hangerLayer = parseInt(parts[1], 10)
      const row = parseInt(parts[2], 10)
      const col = parseInt(parts[3], 10)

      const segments: ChannelSegment[] = []
      const breakpoints: ChannelBreakpoint[] = []

      let currentStart = hangerLayer
      let currentValid = true

      for (let layer = hangerLayer - 1; layer >= 0; layer--) {
        const hasBead = beadSet.has(beadId(layer, row, col))
        if (!hasBead) {
          if (currentValid && layer + 1 <= currentStart) {
            segments.push({
              row, col,
              startLayer: layer + 1,
              endLayer: currentStart,
              valid: true,
            })
          }
          breakpoints.push({ layer, row, col, direction: 'down' })
          currentValid = false
          break
        }
      }
      if (currentValid && 0 <= currentStart) {
        segments.push({
          row, col,
          startLayer: 0,
          endLayer: currentStart,
          valid: true,
        })
      }

      currentStart = hangerLayer
      currentValid = true

      for (let layer = hangerLayer + 1; layer <= maxLayer; layer++) {
        const hasBead = beadSet.has(beadId(layer, row, col))
        if (!hasBead) {
          if (currentValid && currentStart <= layer - 1) {
            segments.push({
              row, col,
              startLayer: currentStart,
              endLayer: layer - 1,
              valid: true,
            })
          }
          breakpoints.push({ layer, row, col, direction: 'up' })
          currentValid = false
          break
        }
      }
      if (currentValid && currentStart <= maxLayer) {
        segments.push({
          row, col,
          startLayer: currentStart,
          endLayer: maxLayer,
          valid: true,
        })
      }

      const totalValidLayers = segments.reduce((sum, seg) => sum + (seg.endLayer - seg.startLayer + 1), 0)
      const maxContinuousLayers = Math.max(...segments.map(seg => seg.endLayer - seg.startLayer + 1), 0)

      channels.push({
        id: `ch-${row}-${col}`,
        row, col,
        segments,
        breakpoints,
        totalValidLayers,
        maxContinuousLayers,
        hangerLayer,
      })
    }

    return channels
  },

  calculateForceResultant: () => {
    const s = get()
    const { hangerPositions, beads } = s
    const halfGrid = (s.gridSize - 1) / 2
    const step = BEAD_SIZE + BEAD_GAP

    if (hangerPositions.length === 0 || beads.length === 0) {
      return {
        forceX: 0,
        forceZ: 0,
        magnitude: 0,
        directionAngle: 0,
        cogOffsetX: 0,
        cogOffsetZ: 0,
        tippingRisk: 'low' as const,
        explanation: '请先标记挂点并放置拼豆',
      }
    }

    const cog = s.calculateCenterOfGravity()

    let sumHangerX = 0
    let sumHangerZ = 0
    for (const hangerId of hangerPositions) {
      const parts = hangerId.split('-')
      const row = parseInt(parts[2], 10)
      const col = parseInt(parts[3], 10)
      sumHangerX += (col - halfGrid) * step
      sumHangerZ += (row - halfGrid) * step
    }
    const avgHangerX = sumHangerX / hangerPositions.length
    const avgHangerZ = sumHangerZ / hangerPositions.length

    const offsetX = cog.x - avgHangerX
    const offsetZ = cog.z - avgHangerZ

    const base = BASE_DIMENSIONS[s.baseType]
    const baseHalfW = base.width / 2
    const baseHalfD = base.depth / 2

    const offsetRatioX = Math.abs(offsetX) / baseHalfW
    const offsetRatioZ = Math.abs(offsetZ) / baseHalfD
    const maxOffsetRatio = Math.max(offsetRatioX, offsetRatioZ)

    let tippingRisk: 'low' | 'medium' | 'high' = 'low'
    let explanation = ''

    if (maxOffsetRatio < 0.15) {
      tippingRisk = 'low'
      explanation = '挂点合力与重心对齐良好，悬挂稳定'
    } else if (maxOffsetRatio < 0.4) {
      tippingRisk = 'medium'
      explanation = '挂点合力略偏重心，悬挂时可能轻微倾斜'
    } else {
      tippingRisk = 'high'
      explanation = '⚠️ 挂点合力严重偏离重心，悬挂时会明显倾斜甚至翻转'
    }

    const magnitude = Math.hypot(offsetX, offsetZ)
    const directionAngle = Math.atan2(offsetZ, offsetX) * 180 / Math.PI

    return {
      forceX: offsetX,
      forceZ: offsetZ,
      magnitude,
      directionAngle,
      cogOffsetX: offsetX,
      cogOffsetZ: offsetZ,
      tippingRisk,
      explanation,
    }
  },
}))
