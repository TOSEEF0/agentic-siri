import React, { useState } from "react";
import { ArrowLeft, Sliders, Shield, Sparkles, Check, RefreshCw, FileText, Settings, Heart, AlertCircle } from "lucide-react";
import { Memory } from "../types";

export interface SentLog {
  timestamp: string;
  contactName: string;
  originalText: string;
  sentText: string;
  status: string;
}

interface MockSettingsProps {
  memories: Memory[];
  sentLogs: SentLog[];
  onBack: () => void;
  onUpdateMemory: (category: string, key: string, value: string) => Promise<void>;
}

export default function MockSettings({
  memories,
  sentLogs,
  onBack,
  onUpdateMemory
}: MockSettingsProps) {
  const [activeTab, setActiveTab] = useState<"personalization" | "audit">("personalization");
  const [isUpdating, setIsUpdating] = useState(false);

  // Retrieve current configurations from memories
  const preferredGreeting = memories.find(m => m.key === "preferred_greeting")?.value || "Assalamu Alaikum";
  const messageTone = memories.find(m => m.key === "message_tone")?.value || "Polite & Respectful";
  const refinementEnabled = (memories.find(m => m.key === "message_refinement")?.value || "true") === "true";

  const handleToggleRefinement = async () => {
    setIsUpdating(true);
    const newVal = refinementEnabled ? "false" : "true";
    await onUpdateMemory("preference", "message_refinement", newVal);
    setIsUpdating(false);
  };

  const handleGreetingChange = async (greeting: string) => {
    setIsUpdating(true);
    await onUpdateMemory("preference", "preferred_greeting", greeting);
    setIsUpdating(false);
  };

  const handleToneChange = async (tone: string) => {
    setIsUpdating(true);
    await onUpdateMemory("preference", "message_tone", tone);
    setIsUpdating(false);
  };

  return (
    <div className="flex flex-col h-full bg-[#111214] text-white select-none rounded-b-3xl overflow-hidden font-sans">
      {/* Header */}
      <div className="bg-[#1a1b1e] p-4 flex justify-between items-center border-b border-gray-800">
        <div className="flex items-center gap-2">
          <button onClick={onBack} className="p-1 hover:bg-[#2c2d31] rounded-full transition-colors cursor-pointer">
            <ArrowLeft className="w-5 h-5 text-gray-300" />
          </button>
          <h1 className="text-sm font-bold text-cyan-400 flex items-center gap-1.5">
            <Settings className="w-4 h-4 text-cyan-400" /> OS Personalization
          </h1>
        </div>
        {isUpdating && (
          <span className="text-[10px] text-cyan-400 animate-pulse font-mono font-semibold flex items-center gap-1">
            <RefreshCw className="w-3 h-3 animate-spin" /> saving...
          </span>
        )}
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-2 bg-[#1a1b1e] border-b border-gray-900/60 text-xs font-semibold">
        <button
          onClick={() => setActiveTab("personalization")}
          className={`py-3 text-center border-b-2 transition-colors cursor-pointer ${
            activeTab === "personalization"
              ? "border-cyan-500 text-cyan-400 bg-cyan-950/10"
              : "border-transparent text-gray-400 hover:text-white"
          }`}
        >
          ⚙️ AI Personalization
        </button>
        <button
          onClick={() => setActiveTab("audit")}
          className={`py-3 text-center border-b-2 transition-colors cursor-pointer ${
            activeTab === "audit"
              ? "border-cyan-500 text-cyan-400 bg-cyan-950/10"
              : "border-transparent text-gray-400 hover:text-white"
          }`}
        >
          📋 Refinement Logs ({sentLogs.length})
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#0c0d0f]">
        {activeTab === "personalization" ? (
          <div className="space-y-4 animate-in fade-in duration-200">
            {/* Explainer card */}
            <div className="bg-cyan-950/10 border border-cyan-500/20 rounded-xl p-3.5 space-y-2">
              <div className="flex items-center gap-1.5 text-cyan-400 text-xs font-bold">
                <Shield className="w-4 h-4" /> Local-First Private Brain
              </div>
              <p className="text-[10px] text-gray-400 leading-relaxed font-medium">
                Your writing habits, preferred greetings, and settings are analyzed and processed strictly inside the device sandbox. No data ever leaves the local environment.
              </p>
            </div>

            {/* Toggle Refinement Switch */}
            <div className="bg-[#18191c] rounded-xl p-3.5 border border-gray-800 flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-gray-200">Enable Message Refinement</h3>
                <p className="text-[10px] text-gray-500 mt-1 max-w-[190px] leading-relaxed">
                  Automatically polish raw voice commands to polite, warm, and structured texts before delivering.
                </p>
              </div>
              <button
                onClick={handleToggleRefinement}
                className={`w-11 h-6 rounded-full p-0.5 transition-colors duration-200 focus:outline-none cursor-pointer ${
                  refinementEnabled ? "bg-cyan-600" : "bg-gray-700"
                }`}
              >
                <div
                  className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform duration-200 ${
                    refinementEnabled ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            {/* Configs parameters */}
            {refinementEnabled && (
              <div className="space-y-4.5 animate-in slide-in-from-top-3 duration-200">
                {/* Greeting select */}
                <div className="bg-[#18191c] rounded-xl p-3.5 border border-gray-800 space-y-2.5">
                  <label className="text-[10px] font-bold text-gray-400 tracking-wider block uppercase">
                    Preferred Greeting Style
                  </label>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {["Assalamu Alaikum", "Salam", "Hey there", "Greetings"].map(greeting => (
                      <button
                        key={greeting}
                        onClick={() => handleGreetingChange(greeting)}
                        className={`py-2 px-3 rounded-lg border text-left flex justify-between items-center cursor-pointer transition-all ${
                          preferredGreeting === greeting
                            ? "bg-cyan-950/20 border-cyan-500/50 text-cyan-400"
                            : "bg-[#111214] border-gray-800 text-gray-400 hover:border-gray-700"
                        }`}
                      >
                        <span className="font-semibold">{greeting}</span>
                        {preferredGreeting === greeting && <Check className="w-3.5 h-3.5" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tone Select */}
                <div className="bg-[#18191c] rounded-xl p-3.5 border border-gray-800 space-y-2.5">
                  <label className="text-[10px] font-bold text-gray-400 tracking-wider block uppercase">
                    Communication Tone
                  </label>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {["Polite & Respectful", "Casual & Friendly", "Formal & Direct", "Brief & Precise"].map(tone => (
                      <button
                        key={tone}
                        onClick={() => handleToneChange(tone)}
                        className={`py-2 px-3 rounded-lg border text-left flex justify-between items-center cursor-pointer transition-all ${
                          messageTone === tone
                            ? "bg-cyan-950/20 border-cyan-500/50 text-cyan-400"
                            : "bg-[#111214] border-gray-800 text-gray-400 hover:border-gray-700"
                        }`}
                      >
                        <span className="font-semibold">{tone}</span>
                        {messageTone === tone && <Check className="w-3.5 h-3.5" />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3.5 animate-in fade-in duration-200">
            {/* Audit log explanation */}
            <div className="text-[10px] text-gray-500 leading-relaxed bg-[#18191c] p-3 rounded-xl border border-gray-800/80">
              📋 Audit trail of message translation showing how your voice commands were polished before actual transmission.
            </div>

            {sentLogs.length === 0 ? (
              <div className="text-center py-24 text-gray-600">
                <FileText className="w-10 h-10 mx-auto text-gray-700 mb-2" />
                <p className="text-xs font-semibold">No refined messages sent yet.</p>
                <p className="text-[10px] text-gray-500 mt-1">Try telling the assistant: "Message Rayyan that I am busy."</p>
              </div>
            ) : (
              <div className="space-y-3">
                {sentLogs.map((log, idx) => (
                  <div key={idx} className="bg-[#18191c] rounded-xl border border-gray-800 p-3.5 space-y-3 relative overflow-hidden">
                    <div className="flex justify-between items-center text-[10px] font-bold text-gray-400 pb-1.5 border-b border-gray-900">
                      <span className="text-cyan-400 flex items-center gap-1">
                        💬 WhatsApp to {log.contactName}
                      </span>
                      <span className="font-mono text-gray-500">{log.timestamp}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-[10px]">
                      <div className="space-y-1">
                        <span className="text-gray-500 font-bold uppercase tracking-wider text-[8px]">Original Command Voice</span>
                        <div className="bg-[#111214] p-2 rounded-lg border border-gray-800 italic text-gray-400 min-h-12 leading-normal">
                          "{log.originalText}"
                        </div>
                      </div>

                      <div className="space-y-1">
                        <span className="text-green-500 font-bold uppercase tracking-wider text-[8px]">Delivered message</span>
                        <div className="bg-green-950/15 p-2 rounded-lg border border-green-900/30 text-green-300 font-semibold min-h-12 leading-normal">
                          "{log.sentText}"
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
