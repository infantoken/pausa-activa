import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

const DEFAULT_MINUTES = 45
const STORE_KEY = 'pausa-activa:minutes'

const isDue = atom({ plugin: 'pausa-activa', key: 'isDue' } as const, false)
const message = atom({ plugin: 'pausa-activa', key: 'message' } as const, 0)

const MESSAGES = [
  '🌿 Pausa activa: ponte de pie, da 10 saltitos, gira los hombros, haz 10 sentadillas y relaja los ojos mirando lejos 20 segundos. Luego, un vaso de agua.',
  '💪 Hora de moverte: levántate, salta un poco, estira los brazos, aprieta los glúteos 10 veces y cierra los ojos unos segundos para descansarlos. Y toma agua.',
  '🤸 Tu cuerpo lo pide: de pie, 15 saltos suaves, mueve cadera y cuello, ponte de puntitas 15 veces y parpadea despacio mirando un punto lejano. Después, agua.',
  '☀️ Pausa para ti: levántate, salta en tu lugar, sacude brazos y piernas, haz 10 flexiones contra la pared y relaja la vista mirando por la ventana. Remata con agua.',
]

const PAUSA_LINE = /^\s*\/pausa\s*(.*)$/i

let timer: { cancel: () => void } | undefined
let isStarted = false

async function readMinutes($: EngineInterface): Promise<number> {
  const stored = await $.store.get(STORE_KEY)
  return typeof stored === 'number' && stored >= 0 ? stored : DEFAULT_MINUTES
}

function schedule($: EngineInterface, minutes: number): void {
  timer?.cancel()
  timer = undefined
  if (minutes <= 0) return
  timer = $.clock.every(minutes * 60_000, () => {
    void update($, message, n => (n + 1) % MESSAGES.length)
    void update($, isDue, () => true)
  })
}

// Arranca el temporizador y registra /pausa una sola vez, con el primer
// evento que llegue (al cargarse a media sesión puede no haber session.start).
async function ensureStarted($: EngineInterface): Promise<void> {
  if (isStarted) return
  isStarted = true
  await $.command.register({
    name: 'pausa',
    description: 'Recordatorio de pausa: /pausa <minutos> cambia el intervalo, /pausa off lo apaga',
    argumentHint: '<minutos> | off | on',
  })
  schedule($, await readMinutes($))
}

async function runPausa($: EngineInterface, raw: string): Promise<string> {
  const arg = raw.trim().toLowerCase()

  if (arg === '') {
    const minutes = await readMinutes($)
    return minutes > 0
      ? `El recordatorio de pausa aparece cada ${minutes} minutos. Usa /pausa <minutos> para cambiarlo o /pausa off para apagarlo.`
      : 'El recordatorio de pausa está apagado. Usa /pausa <minutos> para encenderlo (por ejemplo /pausa 45).'
  }

  if (['off', 'apagar', 'apagado', 'no', '0'].includes(arg)) {
    await $.store.set(STORE_KEY, 0)
    schedule($, 0)
    await update($, isDue, () => false)
    return 'Recordatorio de pausa apagado. Vuelve a encenderlo con /pausa <minutos>.'
  }

  if (['on', 'encender', 'si', 'sí'].includes(arg)) {
    await $.store.set(STORE_KEY, DEFAULT_MINUTES)
    schedule($, DEFAULT_MINUTES)
    return `Recordatorio de pausa encendido: cada ${DEFAULT_MINUTES} minutos.`
  }

  const minutes = Number(arg.replace(/\s*(min|minutos?)$/, ''))
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 600) {
    return 'No entendí. Escribe /pausa <minutos> (de 1 a 600), /pausa off para apagarlo o /pausa para ver cómo está.'
  }

  await $.store.set(STORE_KEY, minutes)
  schedule($, minutes)
  return `Listo: te recordaré tomar una pausa cada ${minutes} minutos (desde ahora).`
}

export const register: Register = on => {
  timer?.cancel()
  timer = undefined
  isStarted = false

  on('session.start', async ($, e, next) => {
    await ensureStarted($)
    return next(e)
  })

  on('command.run', { command: 'pausa' }, async ($, e) => {
    await ensureStarted($)
    return { text: await runPausa($, e.args) }
  })

  // Respaldo: si "/pausa" llega como texto, lo atiende aquí y no lo manda al modelo.
  on('prompt.submit', async ($, e, next) => {
    await ensureStarted($)
    if (e.command) return next(e)
    const match = PAUSA_LINE.exec(e.text)
    if (!match) return next(e)
    const reply = await runPausa($, match[1] ?? '')
    $.ui.toast(reply)
    return { drop: reply }
  }).catch(($, e, next) => next(e))

  on('turn.complete', async ($, e, next) => {
    await ensureStarted($)
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey || !(await read($, isDue))) {
      return next(e)
    }
    const { Box, Button, Text } = $.ui.resolve(e)
    const text = MESSAGES[(await read($, message)) % MESSAGES.length] ?? ''

    return (
      <Box>
        <Text color="green">{text} </Text>
        <Button key="listo" label="Listo ✓" onPress={() => update($, isDue, () => false)} />
      </Box>
    )
  })
}
