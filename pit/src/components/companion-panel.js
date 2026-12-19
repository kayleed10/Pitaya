import htmlTemplates from "@/templates/components/companion-panel.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Mic, MicOff, Send, Square, Volume2, VolumeX, X } from "lucide-react";
import { askCompanion } from "@/lib/learning.functions";
import { askDemoCompanion } from "@/lib/companion.functions";
import { companionFallback } from "@/lib/companion-help";
import { useKare } from "./kare-provider";
const renderHtml = createHtmlViews(htmlTemplates);
export function CompanionPanel({ onClose, demo = false, pageContext = "Início" }) {
  const { t, language, narrationRate } = useKare();
  const initial = t(
    "Olá! Sou Lia, sua guia Pitaya. Posso explicar os botões, ajudar a encontrar lições e orientar você pelo aplicativo. Como posso ajudar?",
    "Hello! I’m Lia, your Pitaya guide. I can explain buttons, help you find lessons and guide you around the app. How can I help?",
  );
  const [messages, setMessages] = useState([{ from: "assistant", text: initial }]);
  const [input, setInput] = useState("");
  const [muted, setMuted] = useState(false);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);
  const transcriptRef = useRef(null);
  const requestVersion = useRef(0);
  const ask = useServerFn(askCompanion);
  const askDemo = useServerFn(askDemoCompanion);
  const mutation = useMutation({
    mutationFn: (payload) => (demo ? askDemo(payload) : ask(payload)),
  });
  const [serviceNotice, setServiceNotice] = useState(false);
  const speak = (text) => {
    if (muted || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === "pt" ? "pt-BR" : "en-US";
    utterance.rate = narrationRate;
    window.speechSynthesis.speak(utterance);
  };
  const send = async (event) => {
    event?.preventDefault();
    const message = input.trim();
    if (!message || mutation.isPending) return;
    const version = requestVersion.current;
    const data = { message, pageContext, language };
    setMessages((current) => [...current, { from: "user", text: message }]);
    setInput("");
    setServiceNotice(false);
    try {
      const result = await mutation.mutateAsync({ data });
      if (version !== requestVersion.current) return;
      setServiceNotice(!result.aiGenerated);
      setMessages((current) => [...current, { from: "assistant", text: result.response }]);
      speak(result.response);
    } catch {
      if (version !== requestVersion.current) return;
      setServiceNotice(true);
      setInput(message);
      setMessages((current) => [...current, { from: "assistant", text: companionFallback(data) }]);
    }
  };
  const toggleListening = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const speechWindow = window;
    const Constructor = speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
    if (!Constructor) {
      setMessages((current) => [
        ...current,
        {
          from: "assistant",
          text: t(
            "O reconhecimento de voz não está disponível neste navegador. Você pode escrever sua pergunta.",
            "Speech recognition is unavailable in this browser. You can type your question instead.",
          ),
        },
      ]);
      return;
    }
    const recognition = new Constructor();
    recognition.lang = language === "pt" ? "pt-BR" : "en-US";
    recognition.interimResults = false;
    recognition.continuous = false;
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript;
      if (transcript) setInput(transcript);
    };
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  };
  useEffect(() => {
    requestVersion.current += 1;
    setMessages([{ from: "assistant", text: initial }]);
    setInput("");
    setServiceNotice(false);
  }, [initial]);
  useEffect(() => {
    const transcript = transcriptRef.current;
    if (transcript) transcript.scrollTop = transcript.scrollHeight;
  }, [messages, mutation.isPending]);
  useEffect(
    () => () => {
      requestVersion.current += 1;
      recognitionRef.current?.stop();
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    },
    [],
  );
  return renderHtml("CompanionPanel", {
    t: t,
    conditional: demo
      ? t("Lia · Ajuda por IA na demonstração", "Lia · AI help in the demo")
      : t("Orientação contextual por IA", "Contextual AI guidance"),
    onClick: onClose,
    X: X,
    ref: transcriptRef,
    items: messages.map((message, index) =>
      renderHtml("CompanionPanel-2", {
        key: index,
        data_testid: message.from === "assistant" ? "companion-answer" : "companion-question",
        className: `rounded-2xl p-3 text-base ${message.from === "assistant" ? "bg-secondary text-secondary-foreground" : "ml-8 bg-primary text-primary-foreground"}`,
        text: message.text,
      }),
    ),
    conditional2: mutation.isPending && renderHtml("CompanionPanel-3", { t: t }),
    conditional3: serviceNotice && renderHtml("CompanionPanel-4", { t: t }),
    onSubmit: send,
    maxLength: 1000,
    value: input,
    onChange: (event) => setInput(event.target.value),
    disabled: !input.trim() || mutation.isPending,
    Send: Send,
    onClick2: toggleListening,
    aria_pressed: listening,
    conditional4: listening
      ? renderHtml("CompanionPanel-5", { Square: Square })
      : renderHtml("CompanionPanel-6", { Mic: Mic }),
    conditional5: listening ? t("Parar de ouvir", "Stop listening") : t("Falar", "Speak"),
    onClick3: () => {
      setMuted(!muted);
      if (!muted && "speechSynthesis" in window) window.speechSynthesis.cancel();
    },
    aria_pressed2: muted,
    conditional6: muted
      ? renderHtml("CompanionPanel-7", { VolumeX: VolumeX })
      : renderHtml("CompanionPanel-8", { Volume2: Volume2 }),
    conditional7: muted ? t("Ativar voz", "Unmute") : t("Silenciar", "Mute"),
    conditional8: listening && renderHtml("CompanionPanel-9", { MicOff: MicOff, t: t }),
  });
}
