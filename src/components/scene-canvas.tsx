import { useEffect, useRef } from "react"
import * as THREE from "three"

export function SceneCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const scene = new THREE.Scene()
    scene.background = null

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 1000)
    camera.position.set(0, 0, 4)

    const geometry = new THREE.BoxGeometry(1, 1, 1)
    const material = new THREE.MeshStandardMaterial({
      color: 0x2563eb,
      metalness: 0.25,
      roughness: 0.35,
    })
    const cube = new THREE.Mesh(geometry, material)
    scene.add(cube)

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.1)
    keyLight.position.set(3, 4, 5)
    scene.add(keyLight)

    const fillLight = new THREE.DirectionalLight(0x60a5fa, 0.6)
    fillLight.position.set(-3, -2, 2)
    scene.add(fillLight)

    const ambient = new THREE.AmbientLight(0xffffff, 0.4)
    scene.add(ambient)

    const resize = () => {
      const width = canvas.clientWidth || 640
      const height = canvas.clientHeight || 360
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
    }
    resize()

    let frameId: number
    const animate = () => {
      frameId = window.requestAnimationFrame(animate)
      cube.rotation.x += 0.01 // Euler rotations per project preference
      cube.rotation.y += 0.015
      renderer.render(scene, camera)
    }
    animate()

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)

    return () => {
      window.cancelAnimationFrame(frameId)
      observer.disconnect()
      geometry.dispose()
      material.dispose()
      renderer.dispose()
    }
  }, [])

  return <canvas ref={canvasRef} className="h-full w-full" />
}

