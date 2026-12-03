/**
 * useVoiceInput — press-and-hold speech-to-text (mainly web / Expo web).
 *
 * How it works:
 * - start() when finger presses the mic
 * - stop() when finger releases
 * - While holding, we keep listening (restart if the browser ends the session early)
 * - onTranscript(text) updates the chat draft live
 *
 * Platform note:
 * - Uses the browser Web Speech API (SpeechRecognition / webkitSpeechRecognition)
 * - On native Expo Go this often is NOT available → supported=false + friendly error
 */
import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';

/** Minimal typing for the browser SpeechRecognition object */
type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<{ 0: { transcript: string }; isFinal: boolean }> }) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

function getSpeechRecognition(): SpeechRecognitionConstructor | undefined {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return undefined;
  const browser = window as Window & {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  // Safari uses webkit prefix; Chrome uses SpeechRecognition
  return browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
}

function join(...parts: string[]) {
  return parts.filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
}

export function useVoiceInput(onTranscript: (text: string) => void) {
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(false);
  const [error, setError] = useState('');
  const recognition = useRef<SpeechRecognitionLike | null>(null);
  const holding = useRef(false);       // Finger still down?
  const committed = useRef('');        // Final text from earlier recognition segments
  const currentFinals = useRef('');    // Finals in the active recognition segment
  const onTranscriptRef = useRef(onTranscript);
  onTranscriptRef.current = onTranscript; // Always call the latest callback

  useEffect(() => {
    const SpeechRecognition = getSpeechRecognition();
    setSupported(!!SpeechRecognition);
    if (!SpeechRecognition) return;

    const instance = new SpeechRecognition();
    instance.lang = 'en-IN';          // Indian English — change if you prefer another locale
    instance.continuous = true;       // Keep listening while held
    instance.interimResults = true;   // Show partial words while speaking

    instance.onresult = event => {
      let finals = '';
      let interim = '';
      for (let index = 0; index < event.results.length; index += 1) {
        const result = event.results[index];
        if (result.isFinal) finals += result[0].transcript;
        else interim += result[0].transcript;
      }
      currentFinals.current = finals.trim();
      // Send full text so far (previous segments + current finals + live interim)
      onTranscriptRef.current(join(committed.current, finals, interim));
    };

    instance.onerror = event => {
      // These are common / harmless while holding; ignore them
      if (event.error === 'aborted' || event.error === 'no-speech') return;
      holding.current = false;
      setListening(false);
      if (event.error === 'not-allowed') setError('Microphone permission is blocked. Allow access in your browser settings.');
      else setError('Could not capture speech. Try again.');
    };

    instance.onend = () => {
      // Save finals from this segment, then restart if user is still holding
      if (currentFinals.current) {
        committed.current = join(committed.current, currentFinals.current);
        currentFinals.current = '';
        onTranscriptRef.current(committed.current);
      }
      if (!holding.current) {
        setListening(false);
        return;
      }
      try {
        instance.start(); // Continue listening until finger releases
      } catch {
        holding.current = false;
        setListening(false);
      }
    };

    recognition.current = instance;
    return () => {
      holding.current = false;
      instance.onresult = null;
      instance.onerror = null;
      instance.onend = null;
      try { instance.abort(); } catch { /* ignore */ }
      recognition.current = null;
    };
  }, []);

  /** Call on mic press-in */
  function start() {
    const instance = recognition.current;
    if (!instance) {
      setError(Platform.OS === 'web' ? 'Voice input needs Chrome, Edge, or Safari.' : 'Voice input is available in the web app.');
      return;
    }
    if (holding.current) return;
    setError('');
    committed.current = '';
    currentFinals.current = '';
    holding.current = true;
    try {
      instance.start();
      setListening(true);
    } catch {
      holding.current = false;
      setListening(false);
      setError('Could not start the microphone. Try again.');
    }
  }

  /** Call on mic press-out */
  function stop() {
    if (!holding.current && !listening) return;
    holding.current = false;
    try { recognition.current?.stop(); } catch { /* ignore */ }
    setListening(false);
  }

  return { listening, supported, error, start, stop, clearError: () => setError('') };
}
