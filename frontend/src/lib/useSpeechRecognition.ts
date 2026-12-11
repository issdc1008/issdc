import { useCallback, useEffect, useRef, useState } from "react";

type RecognitionAlternative = { transcript: string };
type RecognitionResult = { isFinal: boolean; 0: RecognitionAlternative };
type RecognitionEvent = Event & {
  resultIndex: number;
  results: { length: number; [index: number]: RecognitionResult };
};

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: ((event: Event) => void) | null;
  onend: (() => void) | null;
}

type RecognitionConstructor = new () => SpeechRecognitionLike;

function recognitionConstructor(): RecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const candidate = window as unknown as {
    SpeechRecognition?: RecognitionConstructor;
    webkitSpeechRecognition?: RecognitionConstructor;
  };
  return candidate.SpeechRecognition ?? candidate.webkitSpeechRecognition ?? null;
}

/** Browser speech-to-text; appends final transcripts and leaves sending to the user. */
export function useSpeechRecognition(
  onTranscript: (text: string) => void,
  language: "en" | "hi" = "en",
) {
  const [supported] = useState(() => recognitionConstructor() !== null);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState("");
  const instanceRef = useRef<SpeechRecognitionLike | null>(null);
  const callbackRef = useRef(onTranscript);
  const languageRef = useRef(language);

  useEffect(() => {
    callbackRef.current = onTranscript;
  }, [onTranscript]);

  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  useEffect(() => {
    return () => instanceRef.current?.abort();
  }, []);

  const stop = useCallback(() => {
    instanceRef.current?.stop();
    setListening(false);
  }, []);

  const start = useCallback(() => {
    const Constructor = recognitionConstructor();
    if (!Constructor) {
      setError("unsupported");
      return;
    }
    setError("");
    const recognition = new Constructor();
    recognition.lang = languageRef.current === "hi" ? "hi-IN" : "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      let transcript = "";
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index];
        if (result.isFinal) transcript += result[0].transcript;
      }
      const spoken = transcript.trim();
      if (spoken) callbackRef.current(spoken);
    };
    recognition.onerror = () => {
      setError("denied");
      setListening(false);
    };
    recognition.onend = () => setListening(false);

    instanceRef.current = recognition;
    try {
      recognition.start();
      setListening(true);
    } catch {
      setError("denied");
      setListening(false);
    }
  }, []);

  return { supported, listening, error, start, stop };
}
