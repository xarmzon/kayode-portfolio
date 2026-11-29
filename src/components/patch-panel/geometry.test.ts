import { describe, expect, it } from 'vitest'
import {
  cablePath,
  JACK_Y,
  landsInUsersJack,
  loosePlug,
  SEATED,
  toPanel,
  USERS_X,
} from './geometry'

const box = { left: 100, top: 50, width: 500, height: 240 } as DOMRect

describe('patch panel geometry', () => {
  it('starts every cable at its jack and ends it at the plug', () => {
    const d = cablePath(125, SEATED)
    expect(d.startsWith(`M125 ${JACK_Y}`)).toBe(true)
    expect(d.endsWith(`${USERS_X} ${JACK_Y}`)).toBe(true)
  })

  it('hangs a loose plug straight under its jack', () => {
    expect(loosePlug(375)).toEqual({ x: 375, y: 196 })
  })

  it('maps screen coordinates onto the 1000 × 240 grid and clamps them', () => {
    expect(toPanel(350, 170, box)).toEqual({ x: 500, y: 120 })
    expect(toPanel(0, 0, box)).toEqual({ x: 0, y: 0 })
    expect(toPanel(9999, 9999, box)).toEqual({ x: 1000, y: 240 })
  })

  it('accepts a drop near the users jack and refuses one far away', () => {
    expect(landsInUsersJack({ x: USERS_X + 20, y: JACK_Y + 10 }, box)).toBe(true)
    expect(landsInUsersJack({ x: 500, y: 200 }, box)).toBe(false)
  })
})
