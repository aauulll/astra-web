import * as THREE from 'three'

/** Referensi objek 3D yang dapat difokuskan kamera. */
export const objRefs = new Map<string, THREE.Object3D>()

/** Jam simulasi bersama (satuan: tahun Bumi). */
export const sim = { t: 0 }

export const FOCUS_DIST: Record<string, number> = {
  sun: 13, sgra: 20, orion: 32, pulsar: 20, andromeda: 38,
}
