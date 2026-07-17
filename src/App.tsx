import React, { useState, useEffect } from "react";
import { Terminal, Shield, Sparkles, BookOpen, User, MessageSquare, Flame } from "lucide-react";
import { Contact, Note, Memory, AgentResponse } from "./types";
import PhoneMockup from "./components/PhoneMockup";
import DeveloperConsole from "./components/DeveloperConsole";

export default function App() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [memories, setMemories] = useState<Memory[]>([]);
  const [sttTranscript, setSttTranscript] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastAgentResponse, setLastAgentResponse] = useState<AgentResponse | null>(null);

  // Load database arrays from mock Express server on mount
  const loadDatabase = async () => {
    try {
      const [resContacts, resNotes, resMemories] = await Promise.all([
        fetch("/api/db/contacts").then(r => r.json()),
        fetch("/api/db/notes").then(r => r.json()),
        fetch("/api/db/memories").then(r => r.json())
      ]);
      setContacts(resContacts);
      setNotes(resNotes);
      setMemories(resMemories);
    } catch (e) {
      console.error("Failed loading data from mock device SQLite server:", e);
    }
  };

  useEffect(() => {
    loadDatabase();
  }, []);

  // SQLite Write handlers
  const handleAddNote = async (content: string) => {
    try {
      const res = await fetch("/api/db/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content })
      });
      if (res.ok) {
        await loadDatabase();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteNote = async (id: string) => {
    try {
      const res = await fetch(`/api/db/notes/${id}`, { method: "DELETE" });
      if (res.ok) {
        await loadDatabase();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddContact = async (name: string, phone: string, relationship?: string) => {
    try {
      const res = await fetch("/api/db/contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, relationship })
      });
      if (res.ok) {
        await loadDatabase();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateMemory = async (category: string, key: string, value: string) => {
    try {
      const res = await fetch("/api/db/memories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, key, value })
      });
      if (res.ok) {
        await loadDatabase();
      }
    } catch (e) {
      console.error("Failed to update memory in SQLite:", e);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-gray-300 flex flex-col font-sans selection:bg-cyan-500/30 selection:text-cyan-300">
      {/* Top Banner Area */}
      <header className="bg-[#0A0A0B]/90 border-b border-gray-800/60 sticky top-0 backdrop-blur-md z-30 px-6 py-4.5">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-500 flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.3)] border border-cyan-500/20">
              <Sparkles className="w-5.5 h-5.5 text-white" />
            </div>
            <div>
              <h1 className="text-sm font-display font-semibold tracking-wide text-white flex items-center gap-2">
                Tosify <span className="text-[9px] font-mono bg-cyan-950/40 border border-cyan-800/60 px-2 py-0.5 rounded text-cyan-400 font-bold uppercase tracking-wider">Prototype V1</span>
              </h1>
              <p className="text-[10px] text-gray-500 font-medium">Privacy-First Autonomous On-Device Voice Assistant OS Simulator</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="text-[10px] flex items-center gap-2 bg-blue-950/40 border border-blue-900/60 px-3.5 py-1.5 rounded-full text-blue-400 font-semibold">
              <Shield className="w-3.5 h-3.5" />
              <span>100% On-Device Privacy Guaranteed</span>
            </div>
            <div className="text-[10px] flex items-center gap-2 bg-[#141416] border border-gray-800 px-3.5 py-1.5 rounded-full text-gray-300 font-semibold">
              <Flame className="w-3.5 h-3.5 text-orange-500 fill-orange-500/20" />
              <span>Google Gemini Orchestrator</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Dashboard Grid */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* LEFT COLUMN: Smartphone Mockup Simulator */}
        <section className="lg:col-span-5 flex flex-col justify-center items-center py-6 bg-[#0F0F11] rounded-3xl p-6 border border-gray-800/50">
          <div className="text-center mb-6 space-y-1">
            <span className="text-[10px] uppercase tracking-[0.2em] text-cyan-400 font-bold">Interactive Device Mock</span>
            <p className="text-xs text-gray-500 font-medium font-sans">Allow microphone permissions or type commands directly into the prompt bar</p>
          </div>
          
          <PhoneMockup
            contacts={contacts}
            notes={notes}
            memories={memories}
            onAddNote={handleAddNote}
            onDeleteNote={handleDeleteNote}
            onAddContact={handleAddContact}
            onUpdateMemory={handleUpdateMemory}
            onAgentCommandStart={() => {
              setIsProcessing(true);
              setLastAgentResponse(null);
            }}
            onAgentCommandComplete={(res) => {
              setIsProcessing(false);
              setLastAgentResponse(res);
            }}
            onTranscriptUpdate={setSttTranscript}
            isProcessing={isProcessing}
          />
        </section>

        {/* RIGHT COLUMN: Pipeline and Specs Engine Console */}
        <section className="lg:col-span-7 flex flex-col">
          <DeveloperConsole
            lastResponse={lastAgentResponse}
            isProcessing={isProcessing}
            sttTranscript={sttTranscript}
            contacts={contacts}
            notes={notes}
            memories={memories}
          />
        </section>

      </main>

      {/* Footer Area */}
      <footer className="bg-[#0A0A0B] py-6 border-t border-gray-800/40 text-center text-gray-600 text-[10px] font-semibold tracking-wide">
        <p>© 2026 Tosify Operating System. Formulated under clean modular architecture paradigms.</p>
      </footer>
    </div>
  );
}
