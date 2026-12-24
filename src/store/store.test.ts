import { beforeEach, describe, expect, it } from 'vitest'
import { SECTIONS, sectionInfo } from '../config/sections'
import { DEFAULT_SETTINGS } from '../config/settings'
import { createSurface } from '../core/canvas'
import { createHistory } from './history'
import { useStudio } from './studio'

const studio = () => useStudio.getState()
const settings = () => studio().history.present

beforeEach(() => useStudio.setState({ history: createHistory(DEFAULT_SETTINGS), uploads: [] }))

describe('studio history', () => {
  it('treats one dial drag as one step', () => {
    for (const zoom of [1.2, 1.6, 2]) studio().adjust('zoom', zoom)
    studio().settle()
    studio().adjust('zoom', 3)
    studio().undo()
    expect(settings().zoom).toBe(2)
    studio().undo()
    expect(settings().zoom).toBe(1)
    studio().redo()
    expect(settings().zoom).toBe(2)
  })

  it('ignores changes that change nothing', () => {
    studio().change({ ink: DEFAULT_SETTINGS.ink })
    expect(studio().history.past).toHaveLength(0)
  })

  it('drops the redo steps after a new change', () => {
    studio().change({ shape: 'spark' })
    studio().undo()
    studio().change({ shape: 'diamond' })
    studio().redo()
    expect(settings().shape).toBe('diamond')
  })

  it('goes back to the earlier picture when an upload is undone', () => {
    studio().addUpload(createSurface(4, 4))
    studio().addUpload(createSurface(8, 8))
    studio().undo()
    expect(studio().uploads[settings().uploadIndex].width).toBe(4)
    studio().undo()
    expect(settings().art).toBe('dunes')
  })
})

describe('studio actions', () => {
  it('resets one section without touching the others, as a single undo step', () => {
    studio().change({ shape: 'spark', dotSize: 0.5, paper: '#fff3cf' })
    studio().resetSettings(sectionInfo('dots').settings)
    expect(settings()).toEqual({ ...DEFAULT_SETTINGS, paper: '#fff3cf' })
    studio().undo()
    expect(settings().shape).toBe('spark')
  })

  it('has a reset for every setting a person can change', () => {
    const covered = SECTIONS.flatMap((section) => section.settings as readonly string[])
    // The upload index only records which picture is loaded.
    const expected = Object.keys(DEFAULT_SETTINGS).filter((key) => key !== 'uploadIndex')
    expect(covered.toSorted()).toEqual(expected.toSorted())
  })

  it('changes the whole look but keeps the link when randomising', () => {
    studio().change({ text: 'keep me' })
    const before = settings()
    studio().randomize()
    const after = settings()
    expect(after.text).toBe('keep me')
    for (const key of ['art', 'shape', 'ink', 'paper'] as const)
      expect(after[key]).not.toBe(before[key])
  })

  it('never replaces an uploaded picture when randomising', () => {
    studio().addUpload(createSurface(4, 4))
    studio().randomize()
    expect(settings().art).toBe('upload')
  })

  it('keeps the link when starting over', () => {
    studio().change({ text: 'keep me', shape: 'spark' })
    studio().startOver()
    expect(settings()).toEqual({ ...DEFAULT_SETTINGS, text: 'keep me' })
  })
})
