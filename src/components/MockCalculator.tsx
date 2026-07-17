import React, { useState } from "react";
import { ArrowLeft, Delete } from "lucide-react";

interface MockCalculatorProps {
  onBack: () => void;
}

export default function MockCalculator({ onBack }: MockCalculatorProps) {
  const [display, setDisplay] = useState("0");
  const [equation, setEquation] = useState("");

  const handleNum = (num: string) => {
    if (display === "0") {
      setDisplay(num);
    } else {
      setDisplay(display + num);
    }
  };

  const handleOp = (op: string) => {
    setEquation(display + " " + op + " ");
    setDisplay("0");
  };

  const handleClear = () => {
    setDisplay("0");
    setEquation("");
  };

  const handleEqual = () => {
    if (!equation) return;
    try {
      const fullEq = equation + display;
      // Use basic safe eval for simple maths
      const sanitized = fullEq.replace(/x/g, "*").replace(/÷/g, "/");
      // basic validation to only allow digits, spaces, and standard operators
      if (/^[0-9+\-*/.\s]+$/.test(sanitized)) {
        const result = Function(`"use strict"; return (${sanitized})`)();
        setDisplay(Number(result).toString());
        setEquation("");
      }
    } catch (e) {
      setDisplay("Error");
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#17171c] text-white select-none rounded-b-3xl overflow-hidden font-sans">
      <div className="p-4 flex items-center gap-2 border-b border-gray-900 bg-[#212124]">
        <button onClick={onBack} className="p-1 hover:bg-gray-800 rounded-full">
          <ArrowLeft className="w-5 h-5 text-gray-400" />
        </button>
        <span className="text-sm font-bold text-gray-300">Calculator</span>
      </div>

      {/* Screen */}
      <div className="flex-1 flex flex-col justify-end p-6 text-right space-y-1 bg-[#17171c]">
        <div className="text-gray-500 text-sm font-semibold tracking-wide h-6">{equation}</div>
        <div className="text-4xl font-bold tracking-tight text-white truncate">{display}</div>
      </div>

      {/* Buttons */}
      <div className="grid grid-cols-4 gap-2.5 p-4 bg-[#212124] border-t border-gray-900">
        <button onClick={handleClear} className="col-span-2 bg-[#ff9f0a] text-white font-bold p-4 rounded-xl text-center cursor-pointer active:scale-95 transition-transform">
          AC
        </button>
        <button onClick={() => setDisplay(display.slice(0, -1) || "0")} className="bg-[#2a2a30] font-bold p-4 rounded-xl text-center cursor-pointer active:scale-95 transition-transform flex items-center justify-center">
          <Delete className="w-5 h-5" />
        </button>
        <button onClick={() => handleOp("/")} className="bg-[#ff9f0a] font-bold p-4 rounded-xl text-center cursor-pointer active:scale-95 transition-transform text-lg">
          ÷
        </button>

        <button onClick={() => handleNum("7")} className="bg-[#2a2a30] font-bold p-4 rounded-xl text-center cursor-pointer active:scale-95 transition-transform text-lg">
          7
        </button>
        <button onClick={() => handleNum("8")} className="bg-[#2a2a30] font-bold p-4 rounded-xl text-center cursor-pointer active:scale-95 transition-transform text-lg">
          8
        </button>
        <button onClick={() => handleNum("9")} className="bg-[#2a2a30] font-bold p-4 rounded-xl text-center cursor-pointer active:scale-95 transition-transform text-lg">
          9
        </button>
        <button onClick={() => handleOp("*")} className="bg-[#ff9f0a] font-bold p-4 rounded-xl text-center cursor-pointer active:scale-95 transition-transform text-lg">
          x
        </button>

        <button onClick={() => handleNum("4")} className="bg-[#2a2a30] font-bold p-4 rounded-xl text-center cursor-pointer active:scale-95 transition-transform text-lg">
          4
        </button>
        <button onClick={() => handleNum("5")} className="bg-[#2a2a30] font-bold p-4 rounded-xl text-center cursor-pointer active:scale-95 transition-transform text-lg">
          5
        </button>
        <button onClick={() => handleNum("6")} className="bg-[#2a2a30] font-bold p-4 rounded-xl text-center cursor-pointer active:scale-95 transition-transform text-lg">
          6
        </button>
        <button onClick={() => handleOp("-")} className="bg-[#ff9f0a] font-bold p-4 rounded-xl text-center cursor-pointer active:scale-95 transition-transform text-lg">
          -
        </button>

        <button onClick={() => handleNum("1")} className="bg-[#2a2a30] font-bold p-4 rounded-xl text-center cursor-pointer active:scale-95 transition-transform text-lg">
          1
        </button>
        <button onClick={() => handleNum("2")} className="bg-[#2a2a30] font-bold p-4 rounded-xl text-center cursor-pointer active:scale-95 transition-transform text-lg">
          2
        </button>
        <button onClick={() => handleNum("3")} className="bg-[#2a2a30] font-bold p-4 rounded-xl text-center cursor-pointer active:scale-95 transition-transform text-lg">
          3
        </button>
        <button onClick={() => handleOp("+")} className="bg-[#ff9f0a] font-bold p-4 rounded-xl text-center cursor-pointer active:scale-95 transition-transform text-lg">
          +
        </button>

        <button onClick={() => handleNum("0")} className="col-span-2 bg-[#2a2a30] font-bold p-4 rounded-xl text-center cursor-pointer active:scale-95 transition-transform text-lg">
          0
        </button>
        <button onClick={() => handleNum(".")} className="bg-[#2a2a30] font-bold p-4 rounded-xl text-center cursor-pointer active:scale-95 transition-transform text-lg">
          .
        </button>
        <button onClick={handleEqual} className="bg-[#ff9f0a] font-bold p-4 rounded-xl text-center cursor-pointer active:scale-95 transition-transform text-lg">
          =
        </button>
      </div>
    </div>
  );
}
