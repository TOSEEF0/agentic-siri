import React, { useState, useEffect, useRef } from "react";
import {
  Smartphone, Wifi, Battery, MessageSquare, Youtube, User, StickyNote,
  Calculator, Settings, Play, Phone, ArrowLeft, Mic, MicOff, Search,
  X, Check, Send, AlertTriangle, HelpCircle, Volume2, VolumeX
} from "lucide-react";
import { Contact, Note, Memory, SimulatedApp, AgentResponse } from "../types";
import MockWhatsApp from "./MockWhatsApp";
import MockYouTube from "./MockYouTube";
import MockContacts from "./MockContacts";
import MockNotes from "./MockNotes";
import MockCalculator from "./MockCalculator";
import MockSettings, { SentLog } from "./MockSettings";

interface PhoneMockupProps {
  contacts: Contact[];
  notes: Note[];
  memories: Memory[];
  onAddNote: (content: string) => Promise<void>;
  onDeleteNote: (id: string) => Promise<void>;
  onAddContact: (name: string, phone: string, relationship?: string) => Promise<void>;
  onUpdateMemory: (category: string, key: string, value: string) => Promise<void>;
  onAgentCommandStart: () => void;
  onAgentCommandComplete: (response: AgentResponse) => void;
  onTranscriptUpdate: (text: string) => void;
  isProcessing: boolean;
}

export default function PhoneMockup({
  contacts,
  notes,
  memories,
  onAddNote,
  onDeleteNote,
  onAddContact,
  onUpdateMemory,
  onAgentCommandStart,
  onAgentCommandComplete,
  onTranscriptUpdate,
  isProcessing
}: PhoneMockupProps) {
  const [activeApp, setActiveApp] = useState<SimulatedApp>("home");
  const [assistantActive, setAssistantActive] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [typedInput, setTypedInput] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [activeStepIndex, setActiveStepIndex] = useState(-1);
  const [activeCallContact, setActiveCallContact] = useState<Contact | null>(null);
  const [callTimer, setCallTimer] = useState(0);

  // Agent trigger states for mock apps
  const [whatsAppTrigger, setWhatsAppTrigger] = useState<{
    contactName: string;
    messageContent: string;
    originalMessage?: string;
    refinedMessage?: string;
    refinementEnabled?: boolean;
    onComplete: (actualSent: string) => void;
  } | null>(null);
  const [youTubeTrigger, setYouTubeTrigger] = useState<{ searchQuery?: string; playFirst?: boolean; onComplete: () => void } | null>(null);
  const [notesTrigger, setNotesTrigger] = useState<{ action: "save" | "read" | "search"; noteContent?: string; onComplete: () => void } | null>(null);
  const [contactsTrigger, setContactsTrigger] = useState<{ searchQuery?: string; callContact?: boolean; onComplete: () => void } | null>(null);

  const [currentPlan, setCurrentPlan] = useState<string[]>([]);
  const [lastAgentResult, setLastAgentResult] = useState<AgentResponse | null>(null);
  const [sentLogs, setSentLogs] = useState<SentLog[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isIframe, setIsIframe] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setIsIframe(window.self !== window.top);
    }
  }, []);

  const recognitionRef = useRef<any>(null);

  // Formatted Current Time (UTC fallback formatted to 9:09 AM)
  const [timeStr, setTimeStr] = useState("09:09 AM");
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    };
    updateClock();
    const interval = setInterval(updateClock, 30000);
    return () => clearInterval(interval);
  }, []);

  // Call timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (activeCallContact) {
      interval = setInterval(() => {
        setCallTimer(prev => prev + 1);
      }, 1000);
    } else {
      setCallTimer(0);
    }
    return () => clearInterval(interval);
  }, [activeCallContact]);

  // Speech Recognition Setup
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = true;
      rec.lang = "en-US";

      rec.onstart = () => {
        setIsListening(true);
        setTranscript("Listening...");
        onTranscriptUpdate("Listening...");
      };

      rec.onresult = (event: any) => {
        const current = event.resultIndex;
        const resultText = event.results[current][0].transcript;
        setTranscript(resultText);
        onTranscriptUpdate(resultText);
      };

      rec.onerror = (event: any) => {
        console.error("STT Error:", event.error);
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    }
  }, []);

  const unlockAudio = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      // Speak an empty slot to unlock synthesis engine on mobile/iOS gestures
      const u = new SpeechSynthesisUtterance(" ");
      u.volume = 0;
      u.rate = 1.0;
      window.speechSynthesis.speak(u);
    }
  };

  const toggleListening = () => {
    unlockAudio();
    if (!recognitionRef.current) {
      alert("Speech Recognition not fully supported in this browser viewport or frame permission is pending. Please type your command using the textual voice bar below!");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      try {
        setLastAgentResult(null);
        setCurrentPlan([]);
        setActiveStepIndex(-1);
        recognitionRef.current.start();
      } catch (e) {
        console.error("Failed starting recognition:", e);
      }
    }
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    unlockAudio();
    if (!typedInput.trim()) return;
    processVoiceQuery(typedInput);
    setTypedInput("");
  };

  // Convert text final response to speech (TTS) with real-mobile unblocking and high-fidelity selection
  const speakResponse = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();
    if (!text.trim()) return;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    const availableVoices = window.speechSynthesis.getVoices();
    const preferredVoice = 
      availableVoices.find(v => v.lang.startsWith("en-") && v.name.includes("Google")) ||
      availableVoices.find(v => v.lang.startsWith("en-") && v.name.includes("Natural")) ||
      availableVoices.find(v => v.lang.startsWith("en-") && v.name.includes("Apple")) ||
      availableVoices.find(v => v.lang.startsWith("en-"));
    
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  // Main Orchestrator of Action Generation & Execution Pipeline
  const processVoiceQuery = async (queryText: string) => {
    setAssistantActive(true);
    setTranscript(queryText);
    onTranscriptUpdate(queryText);
    onAgentCommandStart();

    try {
      const response = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ command: queryText })
      });

      if (!response.ok) {
        throw new Error("Failed connecting to parsing engine.");
      }

      const data: AgentResponse = await response.json();
      setLastAgentResult(data);
      setCurrentPlan(data.plan);
      onAgentCommandComplete(data);

      // Trigger TTS Voice Confirmation
      speakResponse(data.spokenResponse);

      // Step-by-Step execution manager
      executeAgentPlanSteps(data);

    } catch (e) {
      console.error(e);
      setTranscript("Error processing intent pipeline.");
      onTranscriptUpdate("Error processing intent pipeline.");
    }
  };

  // Trigger command processing after Voice recognition finishes
  useEffect(() => {
    if (!isListening && transcript && transcript !== "Listening..." && transcript !== "Listening") {
      // Check if text is long enough
      if (transcript.trim().length > 3) {
        processVoiceQuery(transcript);
      }
    }
  }, [isListening]);

  // Simulated visual execution runner
  const executeAgentPlanSteps = (agentData: AgentResponse) => {
    const stepsCount = agentData.plan.length;
    let currentIdx = 0;
    setActiveStepIndex(0);

    const stepTimer = setInterval(() => {
      if (currentIdx < stepsCount - 1) {
        currentIdx++;
        setActiveStepIndex(currentIdx);
      } else {
        clearInterval(stepTimer);
        // Execute the physical screen application animations!
        triggerScreenAnimation(agentData);
      }
    }, 900); // speed of planning transitions
  };

  const triggerScreenAnimation = (agentData: AgentResponse) => {
    const { intent, entities } = agentData;

    switch (intent) {
      case "OPEN_APP":
        if (entities.appName) {
          const app = entities.appName.toLowerCase();
          if (["whatsapp", "youtube", "contacts", "notes", "calculator"].includes(app)) {
            setActiveApp(app as SimulatedApp);
          }
        }
        break;

      case "SEND_WHATSAPP_MESSAGE":
        setActiveApp("whatsapp");
        setWhatsAppTrigger({
          contactName: entities.contactName || "Hanan",
          messageContent: entities.messageContent || "Hello",
          originalMessage: agentData.originalMessage,
          refinedMessage: agentData.refinedMessage,
          refinementEnabled: agentData.refinementEnabled,
          onComplete: (actualSent: string) => {
            setWhatsAppTrigger(null);
            // Append log entry
            const newLog: SentLog = {
              timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
              contactName: entities.contactName || "Hanan",
              originalText: entities.messageContent || "Hello",
              sentText: actualSent,
              status: "delivered"
            };
            setSentLogs(prev => [newLog, ...prev]);
            speakResponse(`WhatsApp message successfully sent to ${entities.contactName || "the contact"}.`);
          }
        });
        break;

      case "PLAY_YOUTUBE_VIDEO":
        setActiveApp("youtube");
        setYouTubeTrigger({
          searchQuery: entities.searchQuery,
          playFirst: true,
          onComplete: () => {
            setYouTubeTrigger(null);
          }
        });
        break;

      case "SEARCH_YOUTUBE":
        setActiveApp("youtube");
        setYouTubeTrigger({
          searchQuery: entities.searchQuery,
          playFirst: false,
          onComplete: () => {
            setYouTubeTrigger(null);
          }
        });
        break;

      case "SAVE_NOTE":
        setActiveApp("notes");
        setNotesTrigger({
          action: "save",
          noteContent: entities.messageContent,
          onComplete: () => {
            setNotesTrigger(null);
            speakResponse("Note saved to device SQLite successfully.");
          }
        });
        break;

      case "READ_NOTE":
        setActiveApp("notes");
        setNotesTrigger({
          action: "read",
          onComplete: () => {
            setNotesTrigger(null);
            // Read back the latest note content if possible
            if (notes.length > 0) {
              speakResponse(`Your latest note says: "${notes[0].content}"`);
            }
          }
        });
        break;

      case "CALL_CONTACT":
        const targetContact = contacts.find(
          c => c.name.toLowerCase() === (entities.contactName || "").toLowerCase()
        ) || contacts[1]; // default Muhammad
        
        setActiveCallContact(targetContact);
        setActiveApp("dialer");
        break;

      case "SEARCH_CONTACT":
        setActiveApp("contacts");
        setContactsTrigger({
          searchQuery: entities.contactName,
          onComplete: () => {
            setContactsTrigger(null);
          }
        });
        break;

      default:
        break;
    }
  };

  // Phone Call Action Handler from Contacts App
  const startManualCall = (contact: Contact) => {
    setActiveCallContact(contact);
    setActiveApp("dialer");
    speakResponse(`Calling ${contact.name} via cellular network.`);
  };

  const endCall = () => {
    setActiveCallContact(null);
    setActiveApp("home");
    speakResponse("Call ended.");
  };

  return (
    <div className="relative mx-auto w-full max-w-[340px] aspect-[9/18.5] bg-[#000] border-[8px] border-neutral-800 rounded-[38px] shadow-[0_0_40px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col ring-4 ring-neutral-900 select-none">
      
      {/* Top Punch Hole & Speaker */}
      <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-28 h-5 bg-black rounded-full z-30 flex items-center justify-between px-3">
        <div className="w-1.5 h-1.5 rounded-full bg-blue-900 border border-blue-500/30" /> {/* Camera */}
        <div className="w-12 h-1 bg-neutral-800 rounded-full" /> {/* Speaker */}
        <div className="w-1 h-1 rounded-full bg-neutral-900" />
      </div>

      {/* OS Status Bar */}
      <div className="bg-black/95 pt-8 pb-1.5 px-6 flex justify-between items-center text-[10px] text-white font-medium z-20">
        <span className="font-semibold">{timeStr}</span>
        <div className="flex items-center gap-1.5">
          <Wifi className="w-3.5 h-3.5 text-gray-200" />
          <span className="font-mono text-[9px] font-bold text-gray-300">LTE</span>
          <Battery className="w-4 h-4 text-cyan-400 fill-cyan-500/20" />
          <span className="text-cyan-400 font-bold">85%</span>
        </div>
      </div>

      {/* Screen App Canvas */}
      <div className="flex-1 bg-neutral-950 text-white relative overflow-hidden flex flex-col z-10">
        
        {/* HOMESCREEN VIEW */}
        {activeApp === "home" && (
          <div
            className="flex-1 p-5 flex flex-col justify-between bg-cover bg-center"
            style={{
              backgroundImage: `url('https://images.unsplash.com/photo-1579546929518-9e396f3cc809?q=80&w=300&auto=format&fit=crop')`,
              backgroundColor: "#181824",
              backgroundBlendMode: "multiply"
            }}
          >
            {/* Widget Area */}
            <div className="bg-black/40 backdrop-blur-md rounded-2xl p-4 border border-white/5 shadow-lg space-y-2.5 mt-2">
              <div className="flex justify-between items-center">
                <span className="text-[10px] uppercase font-bold text-cyan-400 tracking-wider">Local AI Operating System</span>
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              </div>
              <h2 className="text-xl font-bold tracking-tight">Tosify <span className="text-cyan-400 text-xs font-semibold">V1</span></h2>
              <p className="text-[10px] text-gray-300 leading-normal font-medium">
                Try: <em>"Send a message to Hanan saying I will be late"</em> or <em>"Save a note saying buy milk tomorrow"</em>.
              </p>
            </div>

            {/* Standalone mobile layout redirection banner */}
            {isIframe && (
              <a
                href={window.location.href}
                target="_blank"
                rel="noreferrer noopener"
                className="bg-cyan-950/80 hover:bg-cyan-900/90 border border-cyan-500/30 rounded-2xl p-3 flex items-center justify-between gap-2.5 text-[9px] text-cyan-300 font-semibold leading-normal animate-pulse shadow-lg transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Smartphone className="w-5 h-5 text-cyan-400 animate-bounce shrink-0" />
                  <div className="text-left">
                    <span className="block text-white font-bold text-[10px]">Open in Real Mobile Mode</span>
                    <span>Enables hardware mic & voice synthesis natively!</span>
                  </div>
                </div>
                <Play className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              </a>
            )}

            {/* App Grid Launcher */}
            <div className="grid grid-cols-4 gap-y-5 gap-x-2 text-center py-4">
              <button
                onClick={() => { setActiveApp("whatsapp"); setLastAgentResult(null); }}
                className="flex flex-col items-center gap-1 group active:scale-95 transition-transform cursor-pointer"
              >
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#00a884] to-emerald-400 flex items-center justify-center shadow-lg border border-emerald-500/20">
                  <MessageSquare className="w-6.5 h-6.5 text-white fill-white/10" />
                </div>
                <span className="text-[9px] font-semibold tracking-wide text-gray-200">WhatsApp</span>
              </button>

              <button
                onClick={() => { setActiveApp("youtube"); setLastAgentResult(null); }}
                className="flex flex-col items-center gap-1 group active:scale-95 transition-transform cursor-pointer"
              >
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-red-600 to-red-500 flex items-center justify-center shadow-lg border border-red-500/20">
                  <Youtube className="w-6.5 h-6.5 text-white" />
                </div>
                <span className="text-[9px] font-semibold tracking-wide text-gray-200">YouTube</span>
              </button>

              <button
                onClick={() => { setActiveApp("contacts"); setLastAgentResult(null); }}
                className="flex flex-col items-center gap-1 group active:scale-95 transition-transform cursor-pointer"
              >
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-sky-400 flex items-center justify-center shadow-lg border border-blue-500/20">
                  <User className="w-6.5 h-6.5 text-white fill-white/10" />
                </div>
                <span className="text-[9px] font-semibold tracking-wide text-gray-200">Contacts</span>
              </button>

              <button
                onClick={() => { setActiveApp("notes"); setLastAgentResult(null); }}
                className="flex flex-col items-center gap-1 group active:scale-95 transition-transform cursor-pointer"
              >
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-yellow-600 to-amber-400 flex items-center justify-center shadow-lg border border-yellow-500/20">
                  <StickyNote className="w-6.5 h-6.5 text-white fill-white/10" />
                </div>
                <span className="text-[9px] font-semibold tracking-wide text-gray-200">Notes</span>
              </button>

              <button
                onClick={() => { setActiveApp("calculator"); setLastAgentResult(null); }}
                className="flex flex-col items-center gap-1 group active:scale-95 transition-transform cursor-pointer"
              >
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#2a2a30] to-neutral-600 flex items-center justify-center shadow-lg border border-neutral-700/20">
                  <Calculator className="w-6.5 h-6.5 text-white" />
                </div>
                <span className="text-[9px] font-semibold tracking-wide text-gray-200">Calculator</span>
              </button>

              <button
                onClick={() => { setActiveApp("dialer"); setLastAgentResult(null); }}
                className="flex flex-col items-center gap-1 group active:scale-95 transition-transform cursor-pointer"
              >
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-green-600 to-green-400 flex items-center justify-center shadow-lg border border-green-500/20">
                  <Phone className="w-6 h-6 text-white fill-white/10" />
                </div>
                <span className="text-[9px] font-semibold tracking-wide text-gray-200">Dialer</span>
              </button>

              <button
                onClick={() => { setActiveApp("settings"); setLastAgentResult(null); }}
                className="flex flex-col items-center gap-1 group active:scale-95 transition-transform cursor-pointer"
              >
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-600 to-teal-500 flex items-center justify-center shadow-lg border border-cyan-500/20">
                  <Settings className="w-6 h-6 text-white" />
                </div>
                <span className="text-[9px] font-semibold tracking-wide text-gray-200">Settings</span>
              </button>
            </div>
          </div>
        )}

        {/* APP SPECIFIC CONTAINER RENDERS */}
        {activeApp === "whatsapp" && (
          <MockWhatsApp
            contacts={contacts}
            onBack={() => setActiveApp("home")}
            agentCommandTrigger={whatsAppTrigger}
          />
        )}

        {activeApp === "youtube" && (
          <MockYouTube
            onBack={() => setActiveApp("home")}
            agentCommandTrigger={youTubeTrigger}
          />
        )}

        {activeApp === "contacts" && (
          <MockContacts
            contacts={contacts}
            onBack={() => setActiveApp("home")}
            onCall={startManualCall}
            onAddContact={onAddContact}
            agentCommandTrigger={contactsTrigger}
          />
        )}

        {activeApp === "notes" && (
          <MockNotes
            notes={notes}
            onBack={() => setActiveApp("home")}
            onAddNote={onAddNote}
            onDeleteNote={onDeleteNote}
            agentCommandTrigger={notesTrigger}
          />
        )}

        {activeApp === "calculator" && (
          <MockCalculator
            onBack={() => setActiveApp("home")}
          />
        )}

        {activeApp === "settings" && (
          <MockSettings
            memories={memories}
            sentLogs={sentLogs}
            onBack={() => setActiveApp("home")}
            onUpdateMemory={onUpdateMemory}
          />
        )}

        {/* DIALER / PHONE CALL VIEW */}
        {activeApp === "dialer" && (
          <div className="flex-1 flex flex-col bg-[#090a0f] text-white rounded-b-3xl overflow-hidden font-sans select-none">
            {activeCallContact ? (
              <div className="flex-1 flex flex-col justify-between items-center py-20 px-6 bg-gradient-to-b from-green-950/20 via-black to-black">
                <div className="text-center space-y-4">
                  <div className="w-24 h-24 rounded-full bg-green-700/85 border border-green-400/20 flex items-center justify-center text-3xl font-bold shadow-2xl mx-auto animate-pulse">
                    {activeCallContact.name.charAt(0)}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold tracking-tight text-white">{activeCallContact.name}</h2>
                    <p className="text-xs text-green-400 tracking-wider font-semibold uppercase mt-1">Tosify Phone call</p>
                  </div>
                  <div className="font-mono text-xs text-gray-400 bg-gray-900/60 px-3 py-1.5 rounded-full inline-block">
                    {Math.floor(callTimer / 60)}:{(callTimer % 60).toString().padStart(2, "0")}
                  </div>
                </div>

                <button
                  onClick={endCall}
                  className="w-14 h-14 rounded-full bg-red-600 hover:bg-red-500 text-white flex items-center justify-center cursor-pointer transition-colors active:scale-95"
                >
                  <Phone className="w-6 h-6 rotate-135 fill-white text-white" />
                </button>
              </div>
            ) : (
              <div className="flex-1 flex flex-col justify-between p-6">
                <div className="flex items-center gap-2 pb-4 border-b border-gray-900">
                  <button onClick={() => setActiveApp("home")} className="p-1 hover:bg-gray-800 rounded-full">
                    <ArrowLeft className="w-5 h-5 text-gray-400" />
                  </button>
                  <span className="text-sm font-bold text-gray-300">Phone Dialer</span>
                </div>
                
                <div className="text-center py-16 space-y-3">
                  <Phone className="w-12 h-12 mx-auto text-green-500 animate-pulse" />
                  <p className="text-sm text-gray-300">Select a contact from Contacts app or speak "Call [name]" to establish a secure calling line.</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* VOICE ASSISTANT BOTTOM PANEL OVERLAY */}
        {assistantActive && (
          <div className="absolute inset-x-0 bottom-0 bg-[#141416]/95 backdrop-blur-md border-t border-gray-800/80 rounded-t-[28px] p-4.5 space-y-4 shadow-[0_-10px_35px_rgba(0,0,0,0.6)] z-30 transition-all duration-300">
            {/* Assistant Status Line */}
            <div className="flex justify-between items-start border-b border-gray-800/50 pb-2.5">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
                <span className="text-[10px] font-bold tracking-wider text-cyan-400 uppercase">Tosify Engine</span>
              </div>
              <button
                onClick={() => { setAssistantActive(false); setLastAgentResult(null); setCurrentPlan([]); }}
                className="p-1 hover:bg-gray-800 rounded-full text-gray-500 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Transcript Area */}
            <div className="text-xs font-semibold leading-relaxed text-gray-100 max-h-16 overflow-y-auto italic">
              "{transcript || "Listening..."}"
            </div>

            {/* Premium Mobile interactive Speaker Playback Component */}
            {lastAgentResult?.spokenResponse && (
              <div className="flex items-center justify-between gap-3 bg-neutral-900/85 border border-gray-800/60 rounded-xl p-3">
                <div className="flex-1 text-left">
                  <span className="text-[8px] text-cyan-400 font-bold tracking-wider uppercase font-mono block mb-1">
                    Spoken Response
                  </span>
                  <p className="text-[11px] text-gray-200 font-sans italic leading-relaxed">
                    "{lastAgentResult.spokenResponse}"
                  </p>
                </div>
                <button
                  onClick={() => speakResponse(lastAgentResult.spokenResponse)}
                  className={`w-9 h-9 rounded-full transition-all flex items-center justify-center shrink-0 cursor-pointer ${
                    isSpeaking
                      ? "bg-cyan-500 text-black shadow-[0_0_15px_rgba(6,182,212,0.5)] animate-pulse"
                      : "bg-[#1f2937] hover:bg-[#374151] text-cyan-400"
                  }`}
                  title="Vocalize answer"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Step execution tracker list */}
            {currentPlan.length > 0 && (
              <div className="bg-black/40 border border-gray-800/60 rounded-xl p-3 max-h-40 overflow-y-auto space-y-2 text-[10px]">
                <div className="text-gray-400 font-bold uppercase text-[8px] tracking-widest border-b border-gray-800/40 pb-1 mb-1">
                  Active Execution Plan
                </div>
                {currentPlan.map((step, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    {idx < activeStepIndex ? (
                      <Check className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                    ) : idx === activeStepIndex ? (
                      <span className="w-3.5 h-3.5 rounded-full border border-yellow-500 border-t-transparent animate-spin shrink-0 mt-0.5" />
                    ) : (
                      <span className="w-3.5 h-3.5 rounded-full border border-gray-800 shrink-0 mt-0.5" />
                    )}
                    <span className={`leading-relaxed ${
                      idx < activeStepIndex ? "text-gray-500 line-through" : idx === activeStepIndex ? "text-yellow-400 font-bold" : "text-gray-400"
                    }`}>
                      {step}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Loading Indicator */}
            {isProcessing && !lastAgentResult && (
              <div className="flex justify-center items-center gap-2 py-4">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce" />
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce [animation-delay:0.2s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce [animation-delay:0.4s]" />
                <span className="text-[10px] text-gray-400 font-semibold tracking-wider uppercase">Orchestrating plan...</span>
              </div>
            )}
          </div>
        )}

      </div>

      {/* Bottom Physical Navigation Bar */}
      <div className="bg-black py-3 px-12 flex justify-between items-center border-t border-neutral-900 z-20">
        <button
          onClick={() => {
            if (activeApp !== "home") setActiveApp("home");
            setLastAgentResult(null);
          }}
          className="p-1 hover:bg-neutral-800 rounded text-neutral-400 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <button
          onClick={() => { setActiveApp("home"); setLastAgentResult(null); }}
          className="w-4 h-4 rounded-full border border-neutral-400 hover:bg-neutral-800"
        />
        <button className="w-3.5 h-3.5 border border-neutral-400 rounded-sm hover:bg-neutral-800" />
      </div>

      {/* Floating Center Voice Assistant Activation Trigger button */}
      <div className="absolute bottom-16 left-1/2 -translate-x-1/2 z-20">
        <div className="relative flex items-center justify-center">
          {(isListening || isProcessing) && (
            <div className="absolute w-20 h-20 bg-cyan-500/20 rounded-full blur-xl animate-pulse" />
          )}
          <button
            onClick={toggleListening}
            className={`relative w-14 h-14 rounded-full flex items-center justify-center cursor-pointer transition-all duration-300 shadow-2xl ${
              isListening
                ? "bg-red-600 text-white ring-4 ring-red-600/30 animate-pulse scale-105"
                : isProcessing
                ? "bg-yellow-500 text-white scale-105"
                : "bg-cyan-600 hover:bg-cyan-500 text-white ring-4 ring-cyan-500/20 hover:scale-105 active:scale-95"
            }`}
          >
            {isListening ? (
              <Mic className="w-5 h-5 animate-bounce" />
            ) : (
              <Mic className="w-5 h-5 fill-current" />
            )}

            {/* Glowing Ripple Circles */}
            {isListening && (
              <>
                <span className="absolute inset-0 rounded-full border-4 border-red-500 animate-ping opacity-60" />
                <span className="absolute inset-0 rounded-full border border-red-400 animate-ping opacity-30 [animation-delay:0.3s]" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Text Command Input voice overlay bottom bar */}
      <form
        onSubmit={handleTextSubmit}
        className="absolute bottom-[72px] inset-x-4 bg-[#141416]/95 border border-gray-800/80 rounded-full flex items-center px-3.5 py-2 z-10 shadow-lg"
      >
        <input
          type="text"
          value={typedInput}
          onChange={e => setTypedInput(e.target.value)}
          placeholder="Speak or type command..."
          className="flex-1 bg-transparent text-white text-[11px] font-semibold pl-2 outline-none placeholder-gray-500"
        />
        <button type="submit" className="text-cyan-400 hover:text-cyan-300 p-1">
          <Send className="w-3.5 h-3.5 fill-current" />
        </button>
      </form>
    </div>
  );
}
