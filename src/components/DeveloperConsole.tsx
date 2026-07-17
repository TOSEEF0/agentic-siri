import React, { useState, useEffect, useRef } from "react";
import { Terminal, Database, ShieldAlert, Cpu, GitMerge, FileCode, Check, Copy, BookOpen, Volume2, VolumeX, Play, Square, Pause, Settings2, Volume1, Sparkles } from "lucide-react";
import { AgentResponse, Contact, Note, Memory } from "../types";

interface DeveloperConsoleProps {
  lastResponse: AgentResponse | null;
  isProcessing: boolean;
  sttTranscript: string;
  contacts: Contact[];
  notes: Note[];
  memories: Memory[];
}

export default function DeveloperConsole({
  lastResponse,
  isProcessing,
  sttTranscript,
  contacts,
  notes,
  memories
}: DeveloperConsoleProps) {
  const [activeTab, setActiveTab] = useState<"pipeline" | "db" | "clean_architecture" | "roadmap" | "build">("pipeline");
  const [copiedText, setCopiedText] = useState<string | null>(null);

  // --- Text-to-Speech (TTS) Service State & Engine Setup ---
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<string>("");
  const [rate, setRate] = useState<number>(1.0);
  const [pitch, setPitch] = useState<number>(1.0);
  const [volume, setVolume] = useState<number>(1.0);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isPausedState, setIsPausedState] = useState<boolean>(false);
  const [autoVocalize, setAutoVocalize] = useState<boolean>(true);
  const [showTtsSettings, setShowTtsSettings] = useState<boolean>(false);

  const lastVocalizedIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const updateVoices = () => {
        const availableVoices = window.speechSynthesis.getVoices();
        setVoices(availableVoices);
        if (availableVoices.length > 0) {
          // Prefer premium English voices if available, or any English voice
          const defaultVoice = 
            availableVoices.find(v => v.lang.startsWith("en-") && v.name.includes("Google")) ||
            availableVoices.find(v => v.lang.startsWith("en-") && v.name.includes("Natural")) ||
            availableVoices.find(v => v.lang.startsWith("en-")) ||
            availableVoices[0];
          if (defaultVoice) {
            setSelectedVoice(defaultVoice.name);
          }
        }
      };

      updateVoices();
      window.speechSynthesis.onvoiceschanged = updateVoices;

      // Monitor speaking & paused states on timer as browser callbacks can be flaky
      const interval = setInterval(() => {
        setIsSpeaking(window.speechSynthesis.speaking);
        setIsPausedState(window.speechSynthesis.paused);
      }, 200);

      return () => {
        clearInterval(interval);
        if (window.speechSynthesis) {
          window.speechSynthesis.onvoiceschanged = null;
        }
      };
    }
  }, []);

  // Speak specific text using the configured voice & values
  const speakText = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();

    if (!text.trim()) return;

    const utterance = new SpeechSynthesisUtterance(text);
    
    if (selectedVoice) {
      const voiceObj = voices.find(v => v.name === selectedVoice);
      if (voiceObj) {
        utterance.voice = voiceObj;
      }
    }

    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.volume = volume;

    utterance.onstart = () => {
      setIsSpeaking(true);
      setIsPausedState(false);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      setIsPausedState(false);
    };

    utterance.onerror = () => {
      setIsSpeaking(false);
      setIsPausedState(false);
    };

    window.speechSynthesis.speak(utterance);
  };

  // Automatically speak incoming response confirmations
  useEffect(() => {
    if (lastResponse && autoVocalize) {
      const responseKey = lastResponse.spokenResponse + lastResponse.plan.join(",");
      if (lastVocalizedIdRef.current !== responseKey) {
        lastVocalizedIdRef.current = responseKey;
        // Introduce small 400ms delay to give visual pipeline time to trigger
        const timeout = setTimeout(() => {
          speakText(lastResponse.spokenResponse);
        }, 400);
        return () => clearTimeout(timeout);
      }
    }
  }, [lastResponse, autoVocalize]);

  const handlePlayPause = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    if (isSpeaking) {
      if (isPausedState) {
        window.speechSynthesis.resume();
        setIsPausedState(false);
      } else {
        window.speechSynthesis.pause();
        setIsPausedState(true);
      }
    } else if (lastResponse?.spokenResponse) {
      speakText(lastResponse.spokenResponse);
    } else {
      speakText("There are currently no processed confirmation messages available to vocalize.");
    }
  };

  const handleStop = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setIsPausedState(false);
  };

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const SQL_SCHEMA = `-- Tosify Local SQLite Database Schema
CREATE TABLE IF NOT EXISTS contacts (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  relationship TEXT,
  usage_count INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS notes (
  id TEXT PRIMARY KEY,
  content TEXT NOT NULL,
  timestamp TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS memories (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL, -- 'preference', 'routine', 'style'
  key TEXT NOT NULL,
  value TEXT NOT NULL,
  last_updated TEXT NOT NULL
);`;

  const FLUTTER_TREE = `tosify_android/
├── android/                  # Native Android workspace setup
├── assets/
│   └── models/               # Future folder for offline local LLM weights (Gemma / Qwen)
├── lib/
│   ├── main.dart             # Application initialization
│   ├── core/                 # Shared resources and architectures
│   │   ├── database/         # Local SQLite / Drift initialization helper
│   │   ├── error/            # Failures and Exception definitions
│   │   ├── usecase/          # Clean Architecture base Usecase definition
│   │   └── theme/            # Shared Tailwind-like dark visual themes
│   └── features/
│       ├── assistant/        # Core Agent Engine Module
│       │   ├── domain/
│       │   │   ├── entities/      # Intent representation models
│       │   │   ├── repositories/  # Assistant Repository contracts
│       │   │   └── usecases/      # ProcessVoiceCommand Usecase
│       │   ├── data/
│       │   │   ├── models/        # IntentParser JSON serializables
│       │   │   ├── datasources/   # Local/Remote API model triggers
│       │   │   └── repositories/  # Implementations of Assistant Repository
│       │   └── presentation/
│       │       ├── controllers/   # Riverpod providers / BLoC State Management
│       │       └── screens/       # Voice assistant bottom-sheet and wave UI
│       ├── contacts/         # Contacts capability integration
│       ├── whatsapp/         # Secure WhatsApp message draft generator
│       ├── youtube/          # Android YouTube player integration
│       └── notes/            # Notes repository and SQLite CRUD features`;

  return (
    <div className="flex flex-col h-full bg-[#0A0A0B] border border-gray-800/80 rounded-3xl overflow-hidden font-sans text-gray-300 shadow-2xl">
      {/* Console Header */}
      <div className="bg-[#0F0F11] px-5 py-4 border-b border-gray-800/60 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Terminal className="w-4.5 h-4.5 text-cyan-400 animate-pulse" />
          <span className="font-display font-semibold text-xs tracking-[0.2em] text-white uppercase">Intent Analysis Engine</span>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] bg-cyan-950/30 border border-cyan-800/50 px-2.5 py-1 rounded text-cyan-400 font-semibold font-mono">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping inline-block" />
          <span>Local Neural Engine Active</span>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex border-b border-gray-800/60 bg-[#0A0A0B] text-xs">
        <button
          onClick={() => setActiveTab("pipeline")}
          className={`flex-1 py-3 text-center border-b-2 font-semibold cursor-pointer transition-all tracking-wider ${
            activeTab === "pipeline" ? "border-cyan-500 text-cyan-400 bg-cyan-500/5" : "border-transparent text-gray-500 hover:text-gray-300"
          }`}
        >
          Pipeline Logs
        </button>
        <button
          onClick={() => setActiveTab("db")}
          className={`flex-1 py-3 text-center border-b-2 font-semibold cursor-pointer transition-all tracking-wider ${
            activeTab === "db" ? "border-cyan-500 text-cyan-400 bg-cyan-500/5" : "border-transparent text-gray-500 hover:text-gray-300"
          }`}
        >
          SQLite State
        </button>
        <button
          onClick={() => setActiveTab("clean_architecture")}
          className={`flex-1 py-3 text-center border-b-2 font-semibold cursor-pointer transition-all tracking-wider ${
            activeTab === "clean_architecture" ? "border-cyan-500 text-cyan-400 bg-cyan-500/5" : "border-transparent text-gray-500 hover:text-gray-300"
          }`}
        >
          Clean Arch
        </button>
        <button
          onClick={() => setActiveTab("roadmap")}
          className={`flex-1 py-3 text-center border-b-2 font-semibold cursor-pointer transition-all tracking-wider ${
            activeTab === "roadmap" ? "border-cyan-500 text-cyan-400 bg-cyan-500/5" : "border-transparent text-gray-500 hover:text-gray-300"
          }`}
        >
          Roadmap
        </button>
        <button
          onClick={() => setActiveTab("build")}
          className={`flex-1 py-3 text-center border-b-2 font-semibold cursor-pointer transition-all tracking-wider ${
            activeTab === "build" ? "border-cyan-500 text-cyan-400 bg-cyan-500/5" : "border-transparent text-gray-500 hover:text-gray-300"
          }`}
        >
          APK Build
        </button>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-5 text-xs space-y-4">
        {activeTab === "pipeline" && (
          <div className="space-y-4">
            {/* Realtime STT Transcript Box */}
            <div className="bg-[#141416] border border-gray-800/80 rounded-lg p-4 space-y-1.5">
              <div className="flex justify-between items-center">
                <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-cyan-400" /> STT Realtime Buffer
                </div>
                {sttTranscript && (
                  <button
                    onClick={() => speakText(`Parsed voice command buffer contains: ${sttTranscript}`)}
                    className="text-[9px] text-gray-500 hover:text-cyan-400 p-0.5 rounded cursor-pointer transition-colors"
                    title="Read aloud STT buffer"
                  >
                    <Volume1 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <p className="text-gray-200 italic font-mono text-[11px]">
                {sttTranscript ? `"${sttTranscript}"` : "Listening for voice command..."}
              </p>
              {isProcessing && (
                <div className="text-[10px] text-cyan-400 animate-pulse font-semibold flex items-center gap-1 mt-1 font-mono">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping mr-1" />
                  Agent processing command via Gemini pipeline...
                </div>
              )}
            </div>

            {/* Text-To-Speech (TTS) Confirmation Service Card */}
            <div className="bg-[#141416] border border-gray-800/80 rounded-lg p-4 space-y-3.5">
              <div className="flex justify-between items-center border-b border-gray-800/50 pb-2">
                <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <Volume2 className="w-3.5 h-3.5 text-cyan-400" /> Speech Synthesis Service
                </div>
                {/* Auto-read response toggle */}
                <label className="flex items-center gap-1.5 cursor-pointer text-[10px] text-gray-400 font-semibold select-none">
                  <input
                    type="checkbox"
                    checked={autoVocalize}
                    onChange={(e) => setAutoVocalize(e.target.checked)}
                    className="rounded border-gray-800 bg-[#0A0A0B] text-cyan-500 focus:ring-0 focus:ring-offset-0 w-3 h-3 cursor-pointer"
                  />
                  <span>Auto-Vocalize</span>
                </label>
              </div>

              {/* Spoken text output */}
              <div className="relative bg-[#0A0A0B] border border-gray-800/55 p-3.5 rounded-lg space-y-2">
                <span className="text-[8px] text-gray-500 font-bold tracking-wider uppercase font-mono block">
                  Active Confirmation Message
                </span>
                
                <p className={`text-[11px] leading-relaxed font-sans italic ${lastResponse?.spokenResponse ? 'text-cyan-300 font-semibold' : 'text-gray-500'}`}>
                  {lastResponse?.spokenResponse 
                    ? `"${lastResponse.spokenResponse}"` 
                    : "No agent confirmation generated yet. Say or type a command to trigger a vocalized confirmation!"}
                </p>

                {/* Animated sound wave bars when speaking */}
                {isSpeaking && (
                  <div className="absolute right-3.5 bottom-3.5 flex items-end gap-0.5 h-4">
                    <span className="w-0.5 bg-cyan-400 rounded-full animate-pulse h-2" style={{ animationDelay: "0ms" }} />
                    <span className="w-0.5 bg-cyan-400 rounded-full animate-pulse h-4" style={{ animationDelay: "150ms" }} />
                    <span className="w-0.5 bg-cyan-400 rounded-full animate-pulse h-3" style={{ animationDelay: "300ms" }} />
                    <span className="w-0.5 bg-cyan-400 rounded-full animate-pulse h-1" style={{ animationDelay: "450ms" }} />
                    <span className="w-0.5 bg-cyan-400 rounded-full animate-pulse h-3.5" style={{ animationDelay: "600ms" }} />
                  </div>
                )}
              </div>

              {/* TTS Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                <div className="flex items-center gap-2">
                  <button
                    onClick={handlePlayPause}
                    disabled={!lastResponse?.spokenResponse}
                    className={`px-3 py-1.5 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
                      !lastResponse?.spokenResponse 
                        ? 'bg-gray-900 text-gray-600 border border-gray-800/40 cursor-not-allowed'
                        : isSpeaking && !isPausedState
                          ? 'bg-amber-950/40 border border-amber-800/50 text-amber-400 hover:bg-amber-900/30'
                          : 'bg-cyan-950/40 border border-cyan-800/50 text-cyan-400 hover:bg-cyan-900/30'
                    }`}
                  >
                    {isSpeaking && !isPausedState ? (
                      <>
                        <Pause className="w-3.5 h-3.5" /> Pause
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" /> Speak
                      </>
                    )}
                  </button>

                  <button
                    onClick={handleStop}
                    disabled={!isSpeaking}
                    className={`px-2.5 py-1.5 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
                      !isSpeaking
                        ? 'bg-gray-900 text-gray-600 border border-gray-800/40 cursor-not-allowed'
                        : 'bg-rose-950/40 border border-rose-800/50 text-rose-400 hover:bg-rose-900/30'
                    }`}
                  >
                    <Square className="w-3 h-3" /> Stop
                  </button>
                </div>

                {/* Settings Toggle button */}
                <button
                  onClick={() => setShowTtsSettings(!showTtsSettings)}
                  className={`p-1.5 rounded border transition-colors cursor-pointer ${
                    showTtsSettings 
                      ? 'bg-cyan-950/40 border-cyan-500/40 text-cyan-400' 
                      : 'border-gray-800 text-gray-400 hover:text-white hover:bg-gray-800/50'
                  }`}
                  title="Configure Speech Settings"
                >
                  <Settings2 className="w-4 h-4" />
                </button>
              </div>

              {/* TTS Settings Dropdown / Panel */}
              {showTtsSettings && (
                <div className="bg-[#0A0A0B] border border-gray-800/80 rounded-lg p-3 space-y-3 font-mono animate-in slide-in-from-top-2 duration-150">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {/* Voice Select */}
                    <div className="space-y-1 flex flex-col">
                      <label className="text-[8px] text-gray-500 font-bold uppercase tracking-wider block">
                        Voice Engine Select
                      </label>
                      <select
                        value={selectedVoice}
                        onChange={(e) => setSelectedVoice(e.target.value)}
                        className="w-full bg-[#141416] border border-gray-800 text-[10px] rounded px-2 py-1.5 text-gray-300 focus:outline-none focus:border-cyan-500/50 cursor-pointer"
                      >
                        {voices.length === 0 ? (
                          <option>Loading system voices...</option>
                        ) : (
                          voices.map((voice) => (
                            <option key={voice.name} value={voice.name}>
                              {voice.name} ({voice.lang})
                            </option>
                          ))
                        )}
                      </select>
                    </div>

                    {/* Speech Volume */}
                    <div className="space-y-1 flex flex-col">
                      <div className="flex justify-between text-[8px] text-gray-500 font-bold uppercase tracking-wider">
                        <span>Volume</span>
                        <span>{Math.round(volume * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.1"
                        value={volume}
                        onChange={(e) => setVolume(parseFloat(e.target.value))}
                        className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                      />
                    </div>

                    {/* Speech Rate */}
                    <div className="space-y-1 flex flex-col">
                      <div className="flex justify-between text-[8px] text-gray-500 font-bold uppercase tracking-wider">
                        <span>Speech Rate (Speed)</span>
                        <span>{rate}x</span>
                      </div>
                      <input
                        type="range"
                        min="0.5"
                        max="2"
                        step="0.1"
                        value={rate}
                        onChange={(e) => setRate(parseFloat(e.target.value))}
                        className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                      />
                    </div>

                    {/* Speech Pitch */}
                    <div className="space-y-1 flex flex-col">
                      <div className="flex justify-between text-[8px] text-gray-500 font-bold uppercase tracking-wider">
                        <span>Pitch (Tone frequency)</span>
                        <span>{pitch}x</span>
                      </div>
                      <input
                        type="range"
                        min="0.5"
                        max="1.5"
                        step="0.1"
                        value={pitch}
                        onChange={(e) => setPitch(parseFloat(e.target.value))}
                        className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                      />
                    </div>
                  </div>
                  
                  {/* Test button inside settings */}
                  <div className="pt-1.5 border-t border-gray-800/40 flex justify-end">
                    <button
                      onClick={() => speakText("Testing the Speech Synthesis accessibility voice configuration.")}
                      className="text-[9px] text-cyan-400 hover:text-cyan-300 font-bold flex items-center gap-1 cursor-pointer bg-cyan-950/20 px-2 py-1 rounded border border-cyan-800/30"
                    >
                      <Sparkles className="w-3 h-3" /> Test Voice configuration
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Pipeline Step Log Indicator */}
            <div className="bg-[#141416] border border-gray-800/80 rounded-lg p-4 space-y-3">
              <div className="flex justify-between items-center">
                <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">
                  🔄 Pipeline Stage Indicators
                </div>
                {lastResponse && (
                  <button
                    onClick={() => speakText(`Vocalizing task plan: ${lastResponse.plan.join(". ")}`)}
                    className="text-[9px] text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1 cursor-pointer bg-cyan-950/20 px-2 py-0.5 rounded border border-cyan-800/30"
                  >
                    <Volume1 className="w-3.5 h-3.5" /> Speak plan
                  </button>
                )}
              </div>
              <div className="space-y-2 text-[11px] font-mono">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="text-gray-400">1. Speech To Text (STT)</span>
                    <button
                      onClick={() => speakText(`Stage 1. Speech to text is ${sttTranscript ? "complete. Parsed text: " + sttTranscript : "waiting."}`)}
                      className="text-gray-500 hover:text-cyan-400 p-0.5 rounded transition-colors cursor-pointer"
                      title="Read aloud"
                    >
                      <Volume1 className="w-3 h-3" />
                    </button>
                  </div>
                  <span className={`font-bold ${sttTranscript ? "text-cyan-400" : "text-gray-600"}`}>
                    {sttTranscript ? "COMPLETE" : "WAITING"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="text-gray-400">2. Entity & Intent Extraction</span>
                    <button
                      onClick={() => speakText(`Stage 2. Entity and Intent Extraction status is ${isProcessing ? "processing via neural backend" : lastResponse ? "complete with " + Math.round(lastResponse.confidence * 100) + " percent confidence" : "waiting."}`)}
                      className="text-gray-500 hover:text-cyan-400 p-0.5 rounded transition-colors cursor-pointer"
                      title="Read aloud"
                    >
                      <Volume1 className="w-3 h-3" />
                    </button>
                  </div>
                  <span className={`font-bold ${isProcessing ? "text-yellow-500 animate-pulse" : lastResponse ? "text-cyan-400" : "text-gray-600"}`}>
                    {isProcessing ? "PROCESSING" : lastResponse ? `COMPLETE (${Math.round((lastResponse.confidence)*100)}%)` : "WAITING"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="text-gray-400">3. Task Planning Generator</span>
                    <button
                      onClick={() => speakText(`Stage 3. Task Planning Generator is ${lastResponse ? "complete. Generated action sequences are now active." : "waiting."}`)}
                      className="text-gray-500 hover:text-cyan-400 p-0.5 rounded transition-colors cursor-pointer"
                      title="Read aloud"
                    >
                      <Volume1 className="w-3 h-3" />
                    </button>
                  </div>
                  <span className={`font-bold ${lastResponse ? "text-cyan-400" : "text-gray-600"}`}>
                    {lastResponse ? "COMPLETE" : "WAITING"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="text-gray-400">4. Simulated Device Execution</span>
                    <button
                      onClick={() => speakText(`Stage 4. Simulated Device Execution is ${lastResponse ? "actively animating screen transitions." : "waiting."}`)}
                      className="text-gray-500 hover:text-cyan-400 p-0.5 rounded transition-colors cursor-pointer"
                      title="Read aloud"
                    >
                      <Volume1 className="w-3 h-3" />
                    </button>
                  </div>
                  <span className={`font-bold ${lastResponse ? "text-cyan-400" : "text-gray-600"}`}>
                    {lastResponse ? "ACTIVE" : "WAITING"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="text-gray-400">5. Transaction Verification</span>
                    <button
                      onClick={() => speakText(`Stage 5. Transaction Verification is ${lastResponse ? "verified and committed to SQLite persistence securely." : "waiting."}`)}
                      className="text-gray-500 hover:text-cyan-400 p-0.5 rounded transition-colors cursor-pointer"
                      title="Read aloud"
                    >
                      <Volume1 className="w-3 h-3" />
                    </button>
                  </div>
                  <span className={`font-bold ${lastResponse ? "text-cyan-400 animate-pulse" : "text-gray-600"}`}>
                    {lastResponse ? "VERIFIED" : "WAITING"}
                  </span>
                </div>
              </div>
            </div>

            {/* Structured JSON Payload Box */}
            <div className="bg-[#141416] border border-gray-800/80 rounded-lg p-4 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">
                  📦 Structured AI Plan Payload
                </span>
                {lastResponse && (
                  <button
                    onClick={() => handleCopy(JSON.stringify(lastResponse, null, 2), "payload")}
                    className="p-1 hover:bg-gray-800 rounded text-gray-400 hover:text-white"
                  >
                    {copiedText === "payload" ? <Check className="w-3.5 h-3.5 text-cyan-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                )}
              </div>
              {lastResponse ? (
                <pre className="text-[10px] text-cyan-400 overflow-x-auto whitespace-pre p-3 bg-[#0A0A0B] rounded border border-gray-800 font-mono leading-relaxed">
                  {JSON.stringify(lastResponse, null, 2)}
                </pre>
              ) : (
                <p className="text-[11px] text-gray-500 italic">No command has been processed yet. Speak or type a command on the smartphone mockup.</p>
              )}
            </div>
          </div>
        )}

        {activeTab === "db" && (
          <div className="space-y-4">
            <div className="bg-[#141416] border border-gray-800/80 rounded-lg p-4 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider flex items-center gap-1">
                  <Database className="w-3.5 h-3.5" /> SQLite Table Schema Definition
                </span>
                <button
                  onClick={() => handleCopy(SQL_SCHEMA, "schema")}
                  className="p-1.5 hover:bg-gray-800 rounded text-gray-400 hover:text-white flex items-center gap-1 text-[10px] font-mono"
                >
                  {copiedText === "schema" ? <Check className="w-3 h-3 text-cyan-400" /> : <Copy className="w-3 h-3" />}
                  Copy SQL
                </button>
              </div>
              <pre className="text-[10px] text-gray-400 bg-[#0A0A0B] p-3 rounded overflow-x-auto border border-gray-800/80 font-mono leading-relaxed">
                {SQL_SCHEMA}
              </pre>
            </div>

            {/* Active Database Tables Representation */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-[#141416] border border-gray-800/80 rounded-lg p-3.5">
                <div className="flex justify-between items-center mb-2">
                  <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">
                    👥 contacts Table ({contacts.length} Rows)
                  </div>
                  <button
                    onClick={() => speakText(`The contacts table currently has ${contacts.length} records. Contacts include: ${contacts.map(c => c.name).join(", ")}`)}
                    className="text-gray-500 hover:text-cyan-400 p-0.5 rounded cursor-pointer transition-colors"
                    title="Vocalize contacts"
                  >
                    <Volume1 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="space-y-1 text-[10px] max-h-48 overflow-y-auto">
                  {contacts.map(c => (
                    <div key={c.id} className="p-1.5 bg-[#0A0A0B] rounded border border-gray-800/40 flex justify-between">
                      <span className="font-bold text-gray-300 font-mono">{c.name}</span>
                      <span className="text-gray-500 font-mono">{c.phone}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-[#141416] border border-gray-800/80 rounded-lg p-3.5">
                <div className="flex justify-between items-center mb-2">
                  <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">
                    📝 notes Table ({notes.length} Rows)
                  </div>
                  <button
                    onClick={() => speakText(`The notes table currently has ${notes.length} records. Notes include: ${notes.map(n => n.content).join(". ")}`)}
                    className="text-gray-500 hover:text-cyan-400 p-0.5 rounded cursor-pointer transition-colors"
                    title="Vocalize notes"
                  >
                    <Volume1 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="space-y-1 text-[10px] max-h-48 overflow-y-auto font-mono">
                  {notes.map(n => (
                    <div key={n.id} className="p-1.5 bg-[#0A0A0B] rounded border border-gray-800/40 truncate text-gray-400">
                      {n.content}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-[#141416] border border-gray-800/80 rounded-lg p-3.5">
              <div className="flex justify-between items-center mb-1.5">
                <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">
                  🧠 memories Table (Personalization preferences - {memories.length} Rows)
                </div>
                <button
                  onClick={() => speakText(`The memories table currently has ${memories.length} records. Preferences include: ${memories.map(m => `${m.key} is set to ${m.value}`).join(". ")}`)}
                  className="text-gray-500 hover:text-cyan-400 p-0.5 rounded cursor-pointer transition-colors"
                  title="Vocalize memories"
                >
                  <Volume1 className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-[10px] text-gray-500 mb-2 leading-relaxed font-sans">
                Stores writing style preferences, interaction levels, and user habits to customize future intents autonomously.
              </p>
              <div className="space-y-1 text-[10px] max-h-40 overflow-y-auto">
                {memories.map(m => (
                  <div key={m.id} className="p-1.5 bg-[#0A0A0B] rounded border border-gray-800/40 flex justify-between font-mono">
                    <span className="text-gray-400 font-bold">{m.key}</span>
                    <span className="text-cyan-400">"{m.value}"</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "clean_architecture" && (
          <div className="space-y-4">
            <div className="bg-[#141416] border border-gray-800/80 rounded-lg p-4 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider flex items-center gap-1 font-mono">
                  <GitMerge className="w-3.5 h-3.5" /> Flutter Clean Architecture Directory Layout
                </span>
                <button
                  onClick={() => handleCopy(FLUTTER_TREE, "flutter_tree")}
                  className="p-1 hover:bg-gray-800 rounded text-gray-400 hover:text-white"
                >
                  {copiedText === "flutter_tree" ? <Check className="w-3.5 h-3.5 text-cyan-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
              <p className="text-[10px] text-gray-500 leading-relaxed mb-1 font-sans">
                The folder boundaries are strictly isolated to separate the core UI presentation from underlying on-device SQLite databases and intent parser implementations.
              </p>
              <pre className="text-[10px] text-gray-400 bg-[#0A0A0B] p-3 rounded border border-gray-800/80 overflow-x-auto font-mono max-h-96 leading-relaxed">
                {FLUTTER_TREE}
              </pre>
            </div>
          </div>
        )}

        {activeTab === "roadmap" && (
          <div className="space-y-4">
            <div className="bg-[#141416] border border-gray-800/80 rounded-lg p-4 space-y-3.5">
              <div className="flex justify-between items-center border-b border-gray-800/50 pb-2">
                <h3 className="text-xs font-semibold text-gray-200 uppercase tracking-wider flex items-center gap-1.5 font-display">
                  <Cpu className="w-4 h-4 text-cyan-400 animate-pulse" /> Phase 2 & Local LLM Integration roadmap
                </h3>
                <button
                  onClick={() => speakText("Phase 2 Roadmap includes: 1. On-Device LLM Inference with Gemma 2. 2. Real-Time Screen Understanding. 3. Autonomous Multi-step Orchestration. 4. Style Personalization Memory Cache.")}
                  className="text-gray-500 hover:text-cyan-400 p-0.5 rounded cursor-pointer transition-colors"
                  title="Read roadmap aloud"
                >
                  <Volume1 className="w-4 h-4" />
                </button>
              </div>
              
              <div className="space-y-3 text-[11px] leading-relaxed font-sans">
                <div className="border-l-2 border-cyan-500 pl-3.5 py-1">
                  <h4 className="font-bold text-gray-200">1. On-Device LLM Inference (Gemma 2 / Phi-3)</h4>
                  <p className="text-gray-500 text-[10px] mt-0.5">
                    Utilize <strong>Google Mediapipe LLM Inference SDK</strong> or <strong>llama.cpp flutter wrappers</strong> to run quantized local weights directly inside Android background service thread. Keep 100% of reasoning offline!
                  </p>
                </div>

                <div className="border-l-2 border-cyan-500 pl-3.5 py-1">
                  <h4 className="font-bold text-gray-200">2. Real-Time Screen Understanding (Computer Vision)</h4>
                  <p className="text-gray-500 text-[10px] mt-0.5">
                    Capture accessibility boundaries via <strong>Android AccessibilityService API</strong> combined with on-device object detection models to visually locate and interact with uncooperative third-party UI components.
                  </p>
                </div>

                <div className="border-l-2 border-cyan-500 pl-3.5 py-1">
                  <h4 className="font-bold text-gray-200">3. Autonomous Multi-step Orchestration</h4>
                  <p className="text-gray-500 text-[10px] mt-0.5">
                    Equip the Agent Engine with recursive planning loop: {"Action -> View State -> Verify -> Re-plan"}. This enables executing complex requests like booking a rideshare or ordering specific items completely autonomously.
                  </p>
                </div>

                <div className="border-l-2 border-cyan-500 pl-3.5 py-1">
                  <h4 className="font-bold text-gray-200">4. Style Personalization Memory Cache</h4>
                  <p className="text-gray-500 text-[10px] mt-0.5">
                    Cache user response style values into local SQLite. When formulating message payload drafts, automatically augment templates with preferred language dialects, greetings, and typical daily routines.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "build" && (
          <div className="space-y-4 bg-[#141416] border border-gray-800/80 rounded-lg p-4 font-sans">
            <div className="flex justify-between items-center border-b border-gray-800/80 pb-2">
              <h3 className="text-xs font-semibold text-gray-200 uppercase tracking-wider flex items-center gap-1.5 font-display">
                <BookOpen className="w-4 h-4 text-cyan-400" /> Android APK compilation guide
              </h3>
              <button
                onClick={() => speakText("Android APK Compilation Guide steps are: Step 1. Install Flutter SDK and Android Studio prerequisites. Step 2. Connect Local Emulator or Physical Device. Step 3. Setup key dot properties. Step 4. Compile and generate Release APK.")}
                className="text-gray-500 hover:text-cyan-400 p-0.5 rounded cursor-pointer transition-colors"
                title="Read build guide aloud"
              >
                <Volume1 className="w-4 h-4" />
              </button>
            </div>
            
            <div className="space-y-3.5 text-[11px] leading-relaxed">
              <div>
                <span className="font-bold text-cyan-400">Step 1: Install prerequisites</span>
                <p className="text-gray-500 text-[10px] mt-0.5">
                  Download and install <strong>Flutter SDK</strong> stable branch, and configure <strong>Android Studio</strong> with SDK tools and command-line components.
                </p>
              </div>

              <div>
                <span className="font-bold text-cyan-400">Step 2: Connect Local Emulator / Physical Device</span>
                <p className="text-gray-500 text-[10px] mt-0.5">
                  Enable "Developer Options" and "USB Debugging" on your real Android phone, or launch a modern Android emulator. Run <code>flutter devices</code> to verify connection.
                </p>
              </div>

              <div>
                <span className="font-bold text-cyan-400">Step 3: Setup android/key.properties</span>
                <div className="text-gray-500 text-[10px] mt-0.5">
                  Generate a secure release upload keystore using standard Java keytool:
                  <pre className="bg-[#0A0A0B] p-2 rounded text-[9px] mt-1 overflow-x-auto text-cyan-400 font-mono border border-gray-800">
                    keytool -genkey -v -keystore ~/upload-keystore.jks -keyalg RSA -keysize 2048 -validity 10000 -alias upload
                  </pre>
                </div>
              </div>

              <div>
                <span className="font-bold text-cyan-400">Step 4: Compile and generate Release APK</span>
                <div className="text-gray-500 text-[10px] mt-0.5">
                  Execute the production compiler script inside Flutter project folder root:
                  <pre className="bg-[#0A0A0B] p-2 rounded text-[9px] mt-1 text-cyan-400 font-mono border border-gray-800">
                    flutter build apk --release --obfuscate --split-debug-info=build/app/outputs/symbols
                  </pre>
                  This compiles a highly optimized, obfuscated, and fast <strong>release-ready app-release.apk</strong> ready for deployment on a real smartphone device.
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
