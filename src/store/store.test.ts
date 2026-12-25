import { beforeEach, describe, expect, it } from 'vitest'
import { SECTIONS, sectionInfo } from '../config/sections'
import { DEFAULT_SETTINGS } from '../config/settings'
import { createSurface } from '../core/canvas'
import { MAX_PICTURES } from './savedPictures'
import { createHistory } from './history'
import { useStudio } from './studio'

const studio = () => useStudio.getState()
const settings = () => studio().history.present
const upload = (id: string) =>
  studio().addUpload({ id: `upload-${id}`, picture: createSurface(4, 4) })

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
    upload('one')
    upload('two')
    studio().undo()
    expect(settings().art).toBe('upload-one')
    studio().undo()
    expect(settings().art).toBe('dunes')
  })

  it('leaves no step pointing at a removed picture', () => {
    upload('one')
    upload('two')
    studio().removeUpload('upload-one')
    expect(settings().art).toBe('upload-two')
    studio().undo()
    expect(settings().art).toBe('dunes')
    studio().redo()
    studio().removeUpload('upload-two')
    expect(settings().art).toBe('dunes')
  })

  it('has no undo step left once the only added picture is removed', () => {
    upload('one')
    studio().removeUpload('upload-one')
    expect(studio().history.past).toHaveLength(0)
    expect(studio().history.future).toHaveLength(0)
  })

  it('has no undo step for an edit that ends where it began', () => {
    studio().adjust('caption', 'X')
    studio().adjust('caption', DEFAULT_SETTINGS.caption)
    studio().settle()
    expect(studio().history.past).toHaveLength(0)
  })

  it('drops the oldest picture when there are too many', () => {
    for (let i = 0; i <= MAX_PICTURES; i++) upload(String(i))
    expect(studio().uploads).toHaveLength(MAX_PICTURES)
    expect(studio().uploads[0].id).toBe('upload-1')
    expect(settings().art).toBe(`upload-${MAX_PICTURES}`)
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
    expect(covered.toSorted()).toEqual(Object.keys(DEFAULT_SETTINGS).toSorted())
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

  it('only shuffles captions of our own', () => {
    const before = settings().caption
    studio().randomize()
    expect(settings().caption).not.toBe(before)
    for (const caption of ['My own words', '']) {
      studio().change({ caption })
      studio().randomize()
      expect(settings().caption).toBe(caption)
    }
  })

  it('never replaces an uploaded picture when randomising', () => {
    upload('mine')
    studio().randomize()
    expect(settings().art).toBe('upload-mine')
  })

  it('never holds more pictures than the limit after a restore', () => {
    upload('new')
    const picture = createSurface(4, 4)
    const saved = Array.from({ length: MAX_PICTURES }, (_, i) => ({
      id: `upload-${i}` as const,
      picture,
    }))
    studio().restoreUploads(saved)
    expect(studio().uploads).toHaveLength(MAX_PICTURES)
    expect(studio().uploads.at(-1)?.id).toBe('upload-new')
  })

  it('keeps the link when starting over', () => {
    studio().change({ text: 'keep me', shape: 'spark' })
    studio().startOver()
    expect(settings()).toEqual({ ...DEFAULT_SETTINGS, text: 'keep me' })
  })
})
