import type { KitchenSpeechOptions, KitchenVoiceMode } from "./kitchenSpeech";

export function createKitchenAudioQueue(play: (task: KitchenAudioTask, signal: AbortSignal) => Promise<void>) {
  const tasks: KitchenAudioTask[] = [];
  let running = false;
  let controller: AbortController | undefined;
  async function drain() {
    if (running) return;
    running = true;
    try {
      while (tasks.length) {
        const task = tasks.shift()!;
        controller = new AbortController();
        try { await play(task, controller.signal); } catch { /* Never block subsequent orders. */ }
      }
    } finally {
      controller = undefined;
      running = false;
    }
  }
  return {
    enqueue(task: KitchenAudioTask) { tasks.push(task); void drain(); },
    stop() { tasks.length = 0; controller?.abort(); },
  };
}

export type KitchenBell = "none" | "normal" | "strong";
export type KitchenVoiceSettings = { voiceURI: string; rate: number; pitch: number; bell: KitchenBell };
export const DEFAULT_KITCHEN_VOICE: KitchenVoiceSettings = {voiceURI:"",rate:1.05,pitch:1,bell:"normal"};
export function normalizeKitchenVoice(value: unknown): KitchenVoiceSettings {
  const v = value && typeof value === "object" ? value as Partial<KitchenVoiceSettings> : {};
  const bound = (n: unknown, min: number, max: number, fallback: number) => typeof n === "number" && Number.isFinite(n) ? Math.min(max,Math.max(min,n)) : fallback;
  return {voiceURI:typeof v.voiceURI==="string"?v.voiceURI.slice(0,512):"",rate:bound(v.rate,0.7,1.5,1.05),pitch:bound(v.pitch,0.6,1.4,1),bell:v.bell==="none"||v.bell==="strong"?v.bell:"normal"};
}
export function localSpanishVoices<T extends {localService:boolean;lang:string}>(voices: T[]): T[] {
  return voices.filter(voice=>voice.localService && /^es([-_]|$)/i.test(voice.lang));
}
export function chooseKitchenVoice<T extends {localService:boolean;lang:string;voiceURI:string}>(voices:T[], uri:string): T|undefined {
  const spanish=localSpanishVoices(voices);
  return spanish.find(v=>v.voiceURI===uri) ?? spanish.find(v=>/^es[-_]CO$/i.test(v.lang)) ?? spanish[0];
}
export type KitchenAudioTask = { mode: KitchenVoiceMode; text: string; volume: number; orderId?: number; speech?: KitchenSpeechOptions; voice?: KitchenVoiceSettings };


export function waitForAudio(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise(resolve => {
    if (signal.aborted) { resolve(); return; }
    const done = () => { clearTimeout(timer); signal.removeEventListener("abort",done); resolve(); };
    const timer = setTimeout(done,ms);
    signal.addEventListener("abort",done,{once:true});
  });
}

export async function playKitchenTone(context: AudioContext, volume: number, short: boolean, signal: AbortSignal, strong = false) {
  if (signal.aborted || context.state !== "running" || volume <= 0) return;
  const now = context.currentTime;
  const bursts = short ? [0] : [0,1.5,3,4.5];
  const nodes: OscillatorNode[] = [];
  const stop = () => nodes.forEach(node => { try { node.stop(); } catch { /* already stopped */ } });
  signal.addEventListener("abort",stop,{once:true});
  try {
    for (const burst of bursts) {
      for (const [offset,frequency] of [[0,880],[0.22,1040],[0.44,880]]) {
        const at = now + burst + offset;
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(frequency,at);
        gain.gain.setValueAtTime(0.0001,at);
        gain.gain.exponentialRampToValueAtTime(Math.max(0.0001,(strong?0.48:0.24)*Math.min(1,volume)),at+0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001,at+0.16);
        oscillator.connect(gain); gain.connect(context.destination);
        oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
        nodes.push(oscillator);
        oscillator.start(at); oscillator.stop(at+0.18);
      }
    }
    await waitForAudio(short?750:5200,signal);
  } finally {
    signal.removeEventListener("abort",stop);
    stop();
  }
}

export function speakKitchenText(text: string, volume: number, signal: AbortSignal, settings = DEFAULT_KITCHEN_VOICE): Promise<boolean> {
  return new Promise(resolve => {
    if (signal.aborted || typeof window === "undefined" || !("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") { resolve(false); return; }
    if (volume <= 0) { resolve(true); return; }
    const synth = window.speechSynthesis;
    const utterance = new SpeechSynthesisUtterance(text);
    const config = normalizeKitchenVoice(settings);
    utterance.lang = "es-CO"; utterance.volume = Math.min(1,Math.max(0,volume)); utterance.rate = config.rate; utterance.pitch = config.pitch;
    const voice = chooseKitchenVoice(synth.getVoices(),config.voiceURI);
    // Preparation notes may contain private information. Do not select a network voice.
    if (!voice) { resolve(false); return; }
    utterance.voice = voice;
    utterance.lang = voice.lang;
    let settled = false;
    const finish = (ok: boolean, cancel = false) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      signal.removeEventListener("abort",abort);
      utterance.onend = null; utterance.onerror = null;
      if (cancel) { try { synth.cancel(); } catch { /* platform unavailable */ } }
      resolve(ok);
    };
    const abort = () => finish(false,true);
    const timer = setTimeout(()=>finish(false,true),Math.max(12000,Math.min(180000,text.length*115/config.rate+8000)));
    utterance.onend = () => finish(true);
    utterance.onerror = () => finish(false,true);
    signal.addEventListener("abort",abort,{once:true});
    try { synth.speak(utterance); } catch { finish(false,true); }
  });
}
