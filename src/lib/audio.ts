// Synth ambient ruang angkasa lembut dengan Web Audio API.
let ctx: AudioContext | null = null
let master: GainNode | null = null
let nodes: AudioNode[] = []
let running = false

function build() {
  const AC = window.AudioContext || (window as any).webkitAudioContext
  ctx = new AC()
  master = ctx.createGain()
  master.gain.value = 0
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'; filter.frequency.value = 1500; filter.Q.value = 0.6
  // reverb sederhana dari impuls noise
  const len = ctx.sampleRate * 3.5
  const buf = ctx.createBuffer(2, len, ctx.sampleRate)
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c)
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.4)
  }
  const conv = ctx.createConvolver(); conv.buffer = buf
  const wet = ctx.createGain(); wet.gain.value = 0.7
  filter.connect(master); filter.connect(conv); conv.connect(wet); wet.connect(master)
  const comp = ctx.createDynamicsCompressor()
  comp.threshold.value = -14; comp.ratio.value = 6
  master.connect(comp); comp.connect(ctx.destination)

  const freqs = [110, 164.81, 220, 329.63, 440, 659.25] // A2, E3, A3, E4, A4, E5 (terdengar di speaker kecil)
  freqs.forEach((f, i) => {
    const osc = ctx!.createOscillator()
    osc.type = i % 2 ? 'sine' : 'triangle'
    osc.frequency.value = f
    osc.detune.value = (Math.random() - 0.5) * 12
    const g = ctx!.createGain(); g.gain.value = 0.16 / (1 + i * 0.3)
    const lfo = ctx!.createOscillator(); lfo.frequency.value = 0.04 + Math.random() * 0.09
    const lg = ctx!.createGain(); lg.gain.value = g.gain.value * 0.8
    lfo.connect(lg); lg.connect(g.gain)
    osc.connect(g); g.connect(filter)
    osc.start(); lfo.start()
    nodes.push(osc, lfo, g, lg)
  })
  const sweep = ctx.createOscillator(); sweep.frequency.value = 0.03
  const sg = ctx.createGain(); sg.gain.value = 500
  sweep.connect(sg); sg.connect(filter.frequency); sweep.start()
  nodes.push(sweep, sg, filter, conv, wet)
}

export function setAmbient(on: boolean) {
  try {
    if (on) {
      if (!ctx) build()
      ctx!.resume()
      master!.gain.cancelScheduledValues(ctx!.currentTime)
      master!.gain.linearRampToValueAtTime(1, ctx!.currentTime + 2.5)
      running = true
    } else if (ctx && master) {
      master.gain.cancelScheduledValues(ctx.currentTime)
      master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.8)
      const c = ctx
      setTimeout(() => { if (!running) c.suspend() }, 900)
      running = false
    }
  } catch { /* audio tidak tersedia */ }
}

export function blip(freq = 660, dur = 0.12, vol = 0.05) {
  try {
    if (!ctx || !running) return
    const o = ctx.createOscillator(), g = ctx.createGain()
    o.type = 'sine'; o.frequency.value = freq
    g.gain.setValueAtTime(vol, ctx.currentTime)
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur)
    o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + dur)
  } catch { /* abaikan */ }
}
