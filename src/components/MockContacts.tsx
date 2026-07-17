import React, { useState, useEffect } from "react";
import { ArrowLeft, Search, Plus, Phone, User, MessageSquare, Briefcase, Heart, Users } from "lucide-react";
import { Contact } from "../types";

interface MockContactsProps {
  contacts: Contact[];
  onBack: () => void;
  onCall: (contact: Contact) => void;
  onAddContact: (name: string, phone: string, relationship?: string) => Promise<void>;
  agentCommandTrigger?: {
    searchQuery?: string;
    callContact?: boolean;
    onComplete: () => void;
  } | null;
}

export default function MockContacts({
  contacts,
  onBack,
  onCall,
  onAddContact,
  agentCommandTrigger
}: MockContactsProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredContacts, setFilteredContacts] = useState<Contact[]>(contacts);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newRelation, setNewRelation] = useState("");

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    const q = query.toLowerCase();
    setFilteredContacts(
      contacts.filter(
        c => c.name.toLowerCase().includes(q) || (c.relationship && c.relationship.toLowerCase().includes(q))
      )
    );
  };

  useEffect(() => {
    setFilteredContacts(
      contacts.filter(
        c => c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
             (c.relationship && c.relationship.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    );
  }, [contacts]);

  // Handle agent trigger (e.g., "Search contact Ahmad")
  useEffect(() => {
    if (agentCommandTrigger) {
      const { searchQuery: agentSearch, callContact, onComplete } = agentCommandTrigger;

      if (agentSearch) {
        setSearchQuery(agentSearch);
        const searchTimer = setTimeout(() => {
          handleSearch(agentSearch);
          
          if (callContact) {
            const matched = contacts.find(c => c.name.toLowerCase() === agentSearch.toLowerCase());
            if (matched) {
              const callTimer = setTimeout(() => {
                onCall(matched);
                onComplete();
              }, 1200);
              return () => clearTimeout(callTimer);
            }
          }
          
          // completed search
          onComplete();
        }, 1200);

        return () => clearTimeout(searchTimer);
      }
    }
  }, [agentCommandTrigger]);

  const handleSaveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim()) return;

    await onAddContact(newName, newPhone, newRelation);
    setNewName("");
    setNewPhone("");
    setNewRelation("");
    setShowAddModal(false);
  };

  return (
    <div className="flex flex-col h-full bg-[#121212] text-white select-none rounded-b-3xl overflow-hidden font-sans relative">
      {/* Header */}
      <div className="bg-[#1e1e1e] p-4 flex justify-between items-center border-b border-gray-800">
        <div className="flex items-center gap-2">
          <button onClick={onBack} className="p-1 hover:bg-[#2e2e2e] rounded-full transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-300" />
          </button>
          <h1 className="text-lg font-bold text-gray-200">Contacts</h1>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="p-1.5 bg-blue-600 hover:bg-blue-500 rounded-full text-white cursor-pointer transition-colors active:scale-95"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Search Input */}
      <div className="p-3 bg-[#181818] border-b border-gray-900 relative">
        <input
          type="text"
          value={searchQuery}
          onChange={e => handleSearch(e.target.value)}
          placeholder="Search contacts..."
          className="w-full bg-[#2a2a2a] text-white text-xs px-3 py-2.5 pl-9 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 placeholder-gray-400"
        />
        <Search className="w-4 h-4 text-gray-400 absolute left-6 top-6" />
      </div>

      {/* Contacts List */}
      <div className="flex-1 overflow-y-auto divide-y divide-[#1e1e1e]">
        {filteredContacts.length === 0 ? (
          <div className="text-center py-24 text-gray-500">
            <User className="w-10 h-10 mx-auto text-gray-600 mb-2" />
            <p className="text-sm">No contacts found.</p>
          </div>
        ) : (
          filteredContacts.map(c => (
            <div
              key={c.id}
              className="flex items-center justify-between p-3.5 hover:bg-[#1a1a1a] transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-blue-700/80 border border-blue-500/30 flex items-center justify-center font-bold text-white text-sm">
                  {c.name.charAt(0)}
                </div>
                <div className="min-w-0">
                  <h3 className="text-xs font-bold text-gray-200 truncate flex items-center gap-1.5">
                    {c.name}
                    {c.relationship && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-950/80 text-blue-300 font-semibold border border-blue-900/40">
                        {c.relationship}
                      </span>
                    )}
                  </h3>
                  <p className="text-[10px] text-gray-400 mt-0.5 font-mono">{c.phone}</p>
                </div>
              </div>

              <button
                onClick={() => onCall(c)}
                className="w-8 h-8 rounded-full bg-green-700/25 border border-green-600/40 hover:bg-green-600 flex items-center justify-center text-green-400 hover:text-white cursor-pointer transition-colors active:scale-95"
              >
                <Phone className="w-3.5 h-3.5 fill-current" />
              </button>
            </div>
          ))
        )}
      </div>

      {/* Add Contact Modal Backdrop */}
      {showAddModal && (
        <div className="absolute inset-0 bg-black/75 flex items-center justify-center p-4 z-20 transition-opacity">
          <form
            onSubmit={handleSaveContact}
            className="bg-[#1e1e1e] border border-gray-800 rounded-2xl p-5 w-full max-w-xs space-y-4 shadow-2xl"
          >
            <h3 className="text-sm font-bold text-gray-100 flex items-center gap-1.5 border-b border-gray-800 pb-2">
              <User className="w-4 h-4 text-blue-500" /> Add New Contact
            </h3>
            
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-gray-400 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  placeholder="e.g. Ahmad"
                  className="w-full bg-[#2d2d2d] border border-gray-700 rounded-lg px-2.5 py-2 text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-gray-400 mb-1">Phone Number</label>
                <input
                  type="text"
                  required
                  value={newPhone}
                  onChange={e => setNewPhone(e.target.value)}
                  placeholder="e.g. +92 333 4567890"
                  className="w-full bg-[#2d2d2d] border border-gray-700 rounded-lg px-2.5 py-2 text-white focus:outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-gray-400 mb-1">Relationship (Optional)</label>
                <input
                  type="text"
                  value={newRelation}
                  onChange={e => setNewRelation(e.target.value)}
                  placeholder="e.g. Friend, Brother"
                  className="w-full bg-[#2d2d2d] border border-gray-700 rounded-lg px-2.5 py-2 text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2 text-xs">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="flex-1 bg-gray-800 hover:bg-gray-700 text-gray-300 py-2 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 bg-blue-600 hover:bg-blue-500 text-white py-2 rounded-lg font-semibold active:scale-95 transition-transform"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
