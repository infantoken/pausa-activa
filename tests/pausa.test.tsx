import { expect, mock, test } from 'claude-code/testing'

const BAND = {
  plugin: 'pausa-activa',
  component: 'AbovePrompt',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 4,
    bodyColumns: 80,
    scroll: { offset: 0, bodyRows: 4 },
  },
} as const

test('/pausa 1 cambia el intervalo y el recordatorio aparece al minuto', async ($, on) => {
  const clock = mock.clock(on)
  mock.store(on)
  on('command.register', () => ({ value: { command: 'pausa' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>engine</Text>
  })

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  const { text } = await $.command.run({ command: 'pausa', args: '1' })
  expect(text).toContain('cada 1 minutos')

  for (const surface of ['terminal', 'desktop'] as const) {
    const before = await $.ui.mount({ ...BAND, surface })
    expect(await before.find({ type: 'Text', text: /pausa/ })).toBeUndefined()
    await before.unmount()
  }

  await clock.advance(61_000)
  await clock.settle()

  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({ ...BAND, surface })
    expect(await ui.find({ type: 'Text', text: /agua/ })).toBeDefined()
    await ui.unmount()
  }

  const band = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await band.press({ key: 'listo' })
  expect(await band.find({ type: 'Text', text: /agua/ })).toBeUndefined()
  await band.unmount()
})

test('/pausa off lo apaga', async ($, on) => {
  const clock = mock.clock(on)
  mock.store(on)
  on('command.register', () => ({ value: { command: 'pausa' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  const { text } = await $.command.run({ command: 'pausa', args: 'off' })
  expect(text).toContain('apagado')
})
