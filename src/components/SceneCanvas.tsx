import { useEffect, useRef } from 'react'
import { BeadScene } from '@/three/BeadScene'
import { useBeadStore } from '@/store/beadStore'

export default function SceneCanvas() {
  const containerRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<BeadScene | null>(null)

  const beads = useBeadStore(s => s.beads)
  const layers = useBeadStore(s => s.layers)
  const gridSize = useBeadStore(s => s.gridSize)
  const baseType = useBeadStore(s => s.baseType)
  const showBeadChannels = useBeadStore(s => s.showBeadChannels)
  const calculateCOG = useBeadStore(s => s.calculateCenterOfGravity)
  const calculateChannels = useBeadStore(s => s.calculateBeadChannels)
  const calculateForce = useBeadStore(s => s.calculateForceResultant)

  useEffect(() => {
    if (!containerRef.current) return
    const scene = new BeadScene(containerRef.current)
    sceneRef.current = scene
    scene.setBase(baseType, gridSize)

    return () => {
      scene.dispose()
      sceneRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    sceneRef.current?.setBase(baseType, gridSize)
  }, [baseType, gridSize])

  useEffect(() => {
    const scene = sceneRef.current
    if (!scene) return
    const cog = calculateCOG()
    const channels = calculateChannels()
    const force = calculateForce()
    const hiddenLayers = new Set(layers.filter(l => !l.visible).map(l => l.index))
    scene.updateBeads(beads, gridSize, cog.warningCells, hiddenLayers)
    scene.updateCog(cog, baseType)
    scene.updateChannels(channels, gridSize, showBeadChannels)
    scene.updateForceResultant(force, baseType, showBeadChannels)
  }, [beads, layers, gridSize, baseType, showBeadChannels, calculateCOG, calculateChannels, calculateForce])

  return (
    <div
      ref={containerRef}
      className="w-full h-full bg-slate-100 select-none"
      style={{ touchAction: 'none' }}
    />
  )
}
