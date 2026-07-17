import React, { useState, useEffect } from "react";
import { ArrowLeft, Search, Plus, Trash2, StickyNote, Calendar, FileText } from "lucide-react";
import { Note } from "../types";

interface MockNotesProps {
  notes: Note[];
  onBack: () => void;
  onAddNote: (content: string) => Promise<void>;
  onDeleteNote: (id: string) => Promise<void>;
  agentCommandTrigger?: {
    action: "save" | "read" | "search";
    noteContent?: string;
    onComplete: () => void;
  } | null;
}

export default function MockNotes({
  notes,
  onBack,
  onAddNote,
  onDeleteNote,
  agentCommandTrigger
}: MockNotesProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredNotes, setFilteredNotes] = useState<Note[]>(notes);
  const [showAddForm, setShowAddForm] = useState(false);
  const [noteText, setNoteText] = useState("");

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    const q = query.toLowerCase();
    setFilteredNotes(notes.filter(n => n.content.toLowerCase().includes(q)));
  };

  useEffect(() => {
    setFilteredNotes(notes.filter(n => n.content.toLowerCase().includes(searchQuery.toLowerCase())));
  }, [notes]);

  // Handle agent commands
  useEffect(() => {
    if (agentCommandTrigger) {
      const { action, noteContent, onComplete } = agentCommandTrigger;
      
      if (action === "save" && noteContent) {
        // Visual simulation of writing note
        setShowAddForm(true);
        let typed = "";
        let charIndex = 0;
        
        const typeInterval = setInterval(() => {
          if (charIndex < noteContent.length) {
            typed += noteContent.charAt(charIndex);
            setNoteText(typed);
            charIndex++;
          } else {
            clearInterval(typeInterval);
            
            // Auto submit
            setTimeout(async () => {
              await onAddNote(noteContent);
              setNoteText("");
              setShowAddForm(false);
              onComplete();
            }, 800);
          }
        }, 30);

        return () => clearInterval(typeInterval);
      } else if (action === "read") {
        // Reading the latest note visually
        if (notes.length > 0) {
          // Highlight the first note element
          const timer = setTimeout(() => {
            onComplete();
          }, 2000);
          return () => clearTimeout(timer);
        } else {
          onComplete();
        }
      }
    }
  }, [agentCommandTrigger]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;

    await onAddNote(noteText);
    setNoteText("");
    setShowAddForm(false);
  };

  return (
    <div className="flex flex-col h-full bg-[#1e1e1e] text-white select-none rounded-b-3xl overflow-hidden font-sans relative">
      {/* Header */}
      <div className="bg-[#2d2d2d] p-4 flex justify-between items-center border-b border-gray-800">
        <div className="flex items-center gap-2">
          <button onClick={onBack} className="p-1 hover:bg-[#3d3d3d] rounded-full transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-300" />
          </button>
          <h1 className="text-lg font-bold text-yellow-500 flex items-center gap-1.5">
            <StickyNote className="w-5 h-5 text-yellow-500 fill-current" /> Notes
          </h1>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="p-1.5 bg-yellow-600 hover:bg-yellow-500 rounded-full text-white cursor-pointer transition-colors active:scale-95"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Main Panel */}
      {!showAddForm ? (
        <>
          {/* Search */}
          <div className="p-3 bg-[#1e1e1e] border-b border-gray-900 relative">
            <input
              type="text"
              value={searchQuery}
              onChange={e => handleSearch(e.target.value)}
              placeholder="Search notes..."
              className="w-full bg-[#2a2a2a] text-white text-xs px-3 py-2.5 pl-9 rounded-xl focus:outline-none focus:ring-1 focus:ring-yellow-500 placeholder-gray-500 border border-gray-800"
            />
            <Search className="w-4 h-4 text-gray-500 absolute left-6 top-6" />
          </div>

          {/* Notes Grid */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#151515]">
            {filteredNotes.length === 0 ? (
              <div className="text-center py-24 text-gray-600">
                <FileText className="w-10 h-10 mx-auto text-gray-700 mb-2" />
                <p className="text-xs font-semibold">No Notes available</p>
              </div>
            ) : (
              filteredNotes.map((n, idx) => {
                const dateString = new Date(n.timestamp).toLocaleDateString([], {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit"
                });
                
                const isLatestReadHighlight = agentCommandTrigger?.action === "read" && idx === 0;

                return (
                  <div
                    key={n.id}
                    className={`p-3.5 rounded-xl border relative transition-all duration-300 ${
                      isLatestReadHighlight
                        ? "bg-yellow-950/40 border-yellow-500 ring-2 ring-yellow-500/40 shadow-[0_0_15px_rgba(234,179,8,0.2)]"
                        : "bg-[#242424] border-gray-800 hover:bg-[#2c2c2c]"
                    }`}
                  >
                    <p className="text-xs text-gray-200 leading-relaxed pr-8 whitespace-pre-wrap">{n.content}</p>
                    <div className="flex justify-between items-center mt-3 pt-2.5 border-t border-gray-800/40 text-[9px] text-gray-500 font-semibold">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-gray-500" /> {dateString}
                      </span>
                      <button
                        onClick={() => onDeleteNote(n.id)}
                        className="text-gray-500 hover:text-red-400 p-1 hover:bg-gray-800 rounded transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </>
      ) : (
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col p-4 bg-[#151515] space-y-4">
          <div className="flex-1 flex flex-col">
            <label className="text-[11px] font-bold text-gray-400 tracking-wider mb-2">NOTE MESSAGE</label>
            <textarea
              value={noteText}
              onChange={e => setNoteText(e.target.value)}
              placeholder="Start typing your note saying buy milk..."
              className="flex-1 w-full bg-[#242424] border border-gray-800 text-white text-xs p-3.5 rounded-xl outline-none focus:border-yellow-500 resize-none leading-relaxed placeholder-gray-600"
              required
              autoFocus
            />
          </div>
          
          <div className="flex gap-2 text-xs">
            <button
              type="button"
              onClick={() => { setNoteText(""); setShowAddForm(false); }}
              className="flex-1 bg-gray-800 text-gray-300 py-3 rounded-xl font-bold hover:bg-gray-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 bg-yellow-600 hover:bg-yellow-500 text-white py-3 rounded-xl font-bold active:scale-95 transition-transform"
            >
              Save Note
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
