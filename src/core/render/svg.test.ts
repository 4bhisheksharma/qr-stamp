import { describe, expect, it } from 'vitest'
import { composeFixture } from '../../test/fixtures'
import { renderToSvg } from './svg'

const assets = {
  artUrl: 'data:image/png;base64,AAAA',
  grainUrl: 'data:image/png;base64,BBBB',
  fontCss: '',
}

describe('renderToSvg', () => {
  it('escapes printed text', () => {
    const { scene } = composeFixture({ caption: `<b>"Tom" & 'Jo'</b>` })
    const svg = renderToSvg(scene, assets)
    expect(svg).toContain('&lt;b&gt;&quot;Tom&quot; &amp; &#39;Jo&#39;&lt;/b&gt;')
    expect(svg).not.toContain('<b>')
  })

  it('only perforates the stamp frame', () => {
    expect(renderToSvg(composeFixture({ frame: 'stamp' }).scene, assets)).toContain('<mask')
    expect(renderToSvg(composeFixture({ frame: 'card' }).scene, assets)).not.toContain('mask')
  })
})
