import React, { useState, useEffect, useRef } from "react";
import { Send, ArrowLeft, Check, CheckCheck, Phone, Video, Search, MessageSquare, Plus } from "lucide-react";
import { Contact } from "../types";

interface Message {
  id: string;
  sender: "me" | "them";
  text: string;
  timestamp: string;
  status: "sending" | "sent" | "delivered" | "read";
}

interface MockWhatsAppProps {
  contacts: Contact[];
  onBack: () => void;
  agentCommandTrigger?: {
    contactName: string;
    messageContent: string;
    originalMessage?: string;
    refinedMessage?: string;
    refinementEnabled?: boolean;
    onComplete: (actualSent: string) => void;
  } | null;
}

export default function MockWhatsApp({ contacts, onBack, agentCommandTrigger }: MockWhatsAppProps) {
  const [activeChat, setActiveChat] = useState<Contact | null>(null);
  const [messages, setMessages] = useState<Record<string, Message[]>>({
    "1": [ // Hanan
      { id: "101", sender: "them", text: "Hey! Are we still on for the project review?", timestamp: "09:30 AM", status: "read" },
      { id: "102", sender: "me", text: "Yes, I'll be there in 15 mins.", timestamp: "09:32 AM", status: "read" }
    ],
    "2": [ // Muhammad
      { id: "201", sender: "them", text: "Did you buy the milk?", timestamp: "Yesterday", status: "read" },
      { id: "202", sender: "me", text: "No, forgot. Will get it tomorrow.", timestamp: "Yesterday", status: "read" }
    ],
    "3": [ // Ahmad
      { id: "301", sender: "them", text: "Let's prepare for the interview tomorrow.", timestamp: "Yesterday", status: "read" }
    ],
    "6": [ // Rayyan
      { id: "601", sender: "them", text: "Salam! Let me know when you are free.", timestamp: "09:15 AM", status: "read" }
    ]
  });

  const [inputText, setInputText] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Draft approval flow state
  const [showApprovalSheet, setShowApprovalSheet] = useState(false);
  const [selectedDraft, setSelectedDraft] = useState("");
  const [countdown, setCountdown] = useState(5);
  const [isPaused, setIsPaused] = useState(false);
  const [typingInProgress, setTypingInProgress] = useState(false);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, activeChat]);

  // Handle countdown for auto-send
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (showApprovalSheet && !isPaused && countdown > 0) {
      timer = setTimeout(() => {
        setCountdown(prev => prev - 1);
      }, 1000);
    } else if (showApprovalSheet && !isPaused && countdown === 0) {
      handleApproveAndSend();
    }
    return () => clearTimeout(timer);
  }, [showApprovalSheet, isPaused, countdown]);

  // Handle agent trigger (e.g. "Send Hanan a WhatsApp message saying I am busy")
  useEffect(() => {
    if (agentCommandTrigger) {
      const { contactName, messageContent, originalMessage, refinedMessage, refinementEnabled } = agentCommandTrigger;
      // Find matching contact
      const matched = contacts.find(
        c => c.name.toLowerCase() === contactName.toLowerCase()
      ) || contacts[0]; // fallback to first

      if (matched) {
        setActiveChat(matched);
        
        // Populate draft approval sheet
        const draftToUse = refinementEnabled ? (refinedMessage || messageContent) : (originalMessage || messageContent);
        setSelectedDraft(draftToUse);
        setShowApprovalSheet(true);
        setCountdown(5);
        setIsPaused(false);
      }
    }
  }, [agentCommandTrigger]);

  const handleApproveAndSend = () => {
    if (!activeChat) return;
    setShowApprovalSheet(false);
    setTypingInProgress(true);

    // Simulate typewriting of approved text
    let typed = "";
    let charIndex = 0;
    const messageToSend = selectedDraft;

    const typingInterval = setInterval(() => {
      if (charIndex < messageToSend.length) {
        typed += messageToSend.charAt(charIndex);
        setInputText(typed);
        charIndex++;
      } else {
        clearInterval(typingInterval);
        setTypingInProgress(false);
        
        // Now "Send" the message
        setTimeout(() => {
          const msgId = Date.now().toString();
          const newMsg: Message = {
            id: msgId,
            sender: "me",
            text: messageToSend,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            status: "sending"
          };

          setMessages(prev => ({
            ...prev,
            [activeChat.id]: [...(prev[activeChat.id] || []), newMsg]
          }));
          setInputText("");

          // Simulate delivery status transitions and invoke agent completion
          setTimeout(() => {
            setMessages(prev => ({
              ...prev,
              [activeChat.id]: (prev[activeChat.id] || []).map(m => m.id === msgId ? { ...m, status: "sent" } : m)
            }));
          }, 600);

          setTimeout(() => {
            setMessages(prev => ({
              ...prev,
              [activeChat.id]: (prev[prev.id] || (prev[activeChat.id] || [])).map(m => m.id === msgId ? { ...m, status: "delivered" } : m)
            }));
          }, 1200);

          setTimeout(() => {
            setMessages(prev => ({
              ...prev,
              [activeChat.id]: (prev[activeChat.id] || []).map(m => m.id === msgId ? { ...m, status: "read" } : m)
            }));
            
            // Complete callback and let agent know the text actually sent!
            if (agentCommandTrigger) {
              agentCommandTrigger.onComplete(messageToSend);
            }
          }, 1800);

        }, 400);
      }
    }, 25); // typing speed
  };

  const handleSend = () => {
    if (!inputText.trim() || !activeChat) return;

    const newMsg: Message = {
      id: Date.now().toString(),
      sender: "me",
      text: inputText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: "sent"
    };

    setMessages(prev => ({
      ...prev,
      [activeChat.id]: [...(prev[activeChat.id] || []), newMsg]
    }));
    setInputText("");

    // Mock quick reply
    setTimeout(() => {
      const replies = [
        "Received!",
        "Thanks for letting me know.",
        "Okay, cool.",
        "Got it!",
        "See you soon."
      ];
      const randomReply = replies[Math.floor(Math.random() * replies.length)];
      const replyMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: "them",
        text: randomReply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: "read"
      };

      setMessages(prev => ({
        ...prev,
        [activeChat.id]: [...(prev[activeChat.id] || []), replyMsg]
      }));
    }, 1500);
  };

  return (
    <div className="flex flex-col h-full bg-[#0b141a] text-white select-none rounded-b-3xl overflow-hidden font-sans">
      {/* WhatsApp Header */}
      {!activeChat ? (
        <div className="bg-[#1f2c34] p-4 flex justify-between items-center border-b border-gray-800">
          <div className="flex items-center gap-2">
            <button onClick={onBack} className="p-1 hover:bg-[#2a3942] rounded-full transition-colors">
              <ArrowLeft className="w-5 h-5 text-gray-300" />
            </button>
            <h1 className="text-xl font-medium tracking-wide text-green-400 flex items-center gap-1.5">
              <MessageSquare className="w-5 h-5 fill-green-400 text-green-400" /> WhatsApp
            </h1>
          </div>
          <div className="flex gap-4 text-gray-300">
            <Search className="w-5 h-5 cursor-pointer hover:text-white" />
          </div>
        </div>
      ) : (
        <div className="bg-[#1f2c34] p-3 flex justify-between items-center border-b border-gray-800">
          <div className="flex items-center gap-2">
            <button onClick={() => setActiveChat(null)} className="p-1 hover:bg-[#2a3942] rounded-full">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="w-9 h-9 rounded-full bg-green-700 flex items-center justify-center font-bold text-white text-sm">
              {activeChat.name.charAt(0)}
            </div>
            <div>
              <div className="text-sm font-semibold">{activeChat.name}</div>
              <div className="text-[10px] text-green-400">online</div>
            </div>
          </div>
          <div className="flex gap-4 text-gray-300">
            <Video className="w-5 h-5 cursor-pointer hover:text-white" />
            <Phone className="w-5 h-5 cursor-pointer hover:text-white" />
          </div>
        </div>
      )}

      {/* Main Area */}
      {!activeChat ? (
        <div className="flex-1 overflow-y-auto divide-y divide-[#233138]">
          <div className="px-4 py-2 text-xs text-gray-400 bg-[#121b22] font-semibold tracking-wider">
            RECENT CHATS
          </div>
          {contacts.map(contact => {
            const lastMsgs = messages[contact.id] || [];
            const lastMsg = lastMsgs[lastMsgs.length - 1];
            return (
              <div
                key={contact.id}
                onClick={() => setActiveChat(contact)}
                className="flex items-center gap-3 p-3 hover:bg-[#202c33] cursor-pointer transition-colors"
              >
                <div className="w-12 h-12 rounded-full bg-green-700 flex items-center justify-center font-bold text-white text-lg shadow-inner">
                  {contact.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline mb-1">
                    <h3 className="text-sm font-semibold truncate">{contact.name}</h3>
                    <span className="text-[10px] text-gray-400">{lastMsg ? lastMsg.timestamp : "Yesterday"}</span>
                  </div>
                  <p className="text-xs text-gray-400 truncate flex items-center gap-1">
                    {lastMsg && lastMsg.sender === "me" && (
                      <span>
                        {lastMsg.status === "read" ? (
                          <CheckCheck className="w-3.5 h-3.5 text-blue-400 inline" />
                        ) : lastMsg.status === "delivered" ? (
                          <CheckCheck className="w-3.5 h-3.5 text-gray-400 inline" />
                        ) : (
                          <Check className="w-3.5 h-3.5 text-gray-400 inline" />
                        )}
                      </span>
                    )}
                    {lastMsg ? lastMsg.text : `Tap to start secure chat...`}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div
          className="flex-1 flex flex-col p-3 overflow-y-auto bg-cover bg-center"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=300&auto=format&fit=crop')`,
            backgroundBlendMode: "multiply",
            backgroundColor: "rgba(11, 20, 26, 0.9)"
          }}
        >
          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            <div className="mx-auto text-[10px] text-gray-400 bg-[#182229] px-3 py-1 rounded-md text-center w-max self-center border border-gray-800">
              🔒 Messages are end-to-end encrypted. No data leaves this device.
            </div>

            {(messages[activeChat.id] || []).map(msg => (
              <div
                key={msg.id}
                className={`flex flex-col max-w-[80%] rounded-xl p-2.5 shadow-md text-xs relative ${
                  msg.sender === "me"
                    ? "bg-[#005c4b] text-white rounded-tr-none ml-auto"
                    : "bg-[#202c33] text-gray-100 rounded-tl-none mr-auto"
                }`}
              >
                <p className="break-words leading-relaxed pr-6">{msg.text}</p>
                <div className="absolute right-1.5 bottom-1 flex items-center gap-1">
                  <span className="text-[8px] text-gray-300 font-medium">{msg.timestamp}</span>
                  {msg.sender === "me" && (
                    <span>
                      {msg.status === "read" ? (
                        <CheckCheck className="w-3 h-3 text-blue-400" />
                      ) : msg.status === "delivered" ? (
                        <CheckCheck className="w-3 h-3 text-gray-400" />
                      ) : msg.status === "sent" ? (
                        <Check className="w-3 h-3 text-gray-400" />
                      ) : (
                        <span className="w-2 h-2 rounded-full border border-gray-400 border-t-transparent animate-spin inline-block" />
                      )}
                    </span>
                  )}
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {/* Typing indicator inside active chat */}
          {agentCommandTrigger && agentCommandTrigger.contactName.toLowerCase() === activeChat.name.toLowerCase() && !inputText && !showApprovalSheet && (
            <div className="text-[10px] text-green-400 font-semibold mb-2 ml-1 animate-pulse flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-bounce" />
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-bounce [animation-delay:0.2s]" />
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-bounce [animation-delay:0.4s]" />
              Tosify is typing...
            </div>
          )}

          {/* AI Refinement & Draft Preview bottom overlay */}
          {showApprovalSheet && (
            <div className="bg-[#1f2c34] rounded-2xl border border-green-500/30 p-3.5 mb-2.5 space-y-3 shadow-xl relative animate-in fade-in slide-in-from-bottom-5 duration-350">
              <div className="flex justify-between items-center pb-2 border-b border-[#2a3942]">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-[11px] font-bold tracking-wider text-green-400 uppercase font-sans">
                    🤖 Privacy-First Draft Refinement
                  </span>
                </div>
                <div className="text-[10px] text-gray-400 font-semibold bg-[#2a3942] px-2 py-0.5 rounded-full flex items-center gap-1">
                  <span>Auto-send:</span>
                  <span className="text-green-400 font-bold font-mono">{countdown}s</span>
                </div>
              </div>

              <div className="space-y-2.5">
                <div>
                  <div className="text-[9px] text-gray-400 font-semibold mb-1 uppercase tracking-wide">
                    Refined Message Draft
                  </div>
                  <textarea
                    value={selectedDraft}
                    onChange={(e) => {
                      setSelectedDraft(e.target.value);
                      setIsPaused(true); // pause auto-send if they edit
                    }}
                    className="w-full bg-[#121b22] text-xs text-white p-2.5 rounded-xl border border-gray-800 outline-none focus:border-green-500 font-sans leading-relaxed resize-none h-16"
                  />
                </div>

                {agentCommandTrigger?.refinementEnabled && (
                  <div className="flex items-center justify-between text-[10px] text-gray-400 font-medium">
                    <span className="truncate max-w-[180px]">Original: "{agentCommandTrigger.originalMessage}"</span>
                    <button
                      onClick={() => {
                        setSelectedDraft(selectedDraft === agentCommandTrigger.refinedMessage ? agentCommandTrigger.originalMessage || "" : agentCommandTrigger.refinedMessage || "");
                        setIsPaused(true);
                      }}
                      className="text-green-400 hover:underline cursor-pointer text-[10px] font-semibold"
                    >
                      {selectedDraft === agentCommandTrigger.refinedMessage ? "Use Original" : "Use Refined"}
                    </button>
                  </div>
                )}
              </div>

              <div className="flex gap-2 text-xs pt-1">
                <button
                  type="button"
                  onClick={() => setIsPaused(!isPaused)}
                  className="px-3 py-2.5 rounded-xl bg-[#2a3942] hover:bg-[#3d4f5c] text-white font-bold flex items-center gap-1 cursor-pointer"
                >
                  {isPaused ? "Resume" : "Pause"}
                </button>
                <button
                  type="button"
                  onClick={handleApproveAndSend}
                  className="flex-1 py-2.5 rounded-xl bg-green-600 hover:bg-green-500 text-white font-bold flex items-center justify-center gap-1.5 active:scale-95 transition-transform cursor-pointer"
                >
                  Approve & Send
                </button>
              </div>
            </div>
          )}

          {/* Chat Input */}
          <div className="flex gap-2 items-center mt-2">
            <input
              type="text"
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleSend()}
              placeholder="Type a message..."
              className="flex-1 bg-[#2a3942] text-white text-xs px-3.5 py-3 rounded-full outline-none placeholder-gray-400 border border-gray-700"
            />
            <button
              onClick={handleSend}
              className="w-10 h-10 rounded-full bg-[#00a884] hover:bg-[#008f72] flex items-center justify-center text-white cursor-pointer active:scale-95 transition-transform"
            >
              <Send className="w-4 h-4 text-white" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
