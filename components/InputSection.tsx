import React, { useState, useRef } from 'react';
import { TransactionInput } from '../services/geminiService';

interface InputSectionProps {
  onAnalyze: (input: TransactionInput) => Promise<void>;
  isLoading: boolean;
}

export const InputSection: React.FC<InputSectionProps> = ({ onAnalyze, isLoading }) => {
  const [text, setText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDemo = () => {
    const demoText = `
Transaction Statement for 7709814359
Nov 20, 2025 Paid to EKART DEBIT ₹774
Nov 19, 2025 Paid to Maa Santoshi Enterprises DEBIT ₹300
Nov 17, 2025 Paid to UPSTOX SECURITIES PVT LTD DEBIT ₹2,500
Nov 16, 2025 Paid to Chaitrali Cook DEBIT ₹1,500
Nov 12, 2025 Received from Nachiket CREDIT ₹10,000
Nov 12, 2025 Received from Pappa CREDIT ₹5,000
Nov 08, 2025 Paid to Buntya Airtel DEBIT ₹110
Oct 30, 2025 Paid to MYJIO DEBIT ₹299
    `;
    setText(demoText.trim());
    setFile(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setText(''); // Clear text if file is selected
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      // Accept PDF and common image formats
      if (['application/pdf', 'image/jpeg', 'image/png', 'image/webp'].includes(droppedFile.type)) {
        setFile(droppedFile);
        setText('');
      } else {
        alert("Please upload a PDF or Image file.");
      }
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          // Remove data URL prefix (e.g., "data:application/pdf;base64,")
          const base64 = reader.result.split(',')[1];
          resolve(base64);
        } else {
          reject(new Error("Failed to convert file to base64"));
        }
      };
      reader.onerror = error => reject(error);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() && !file) return;

    try {
      if (file) {
        const base64Data = await fileToBase64(file);
        await onAnalyze({
          data: base64Data,
          mimeType: file.type
        });
      } else {
        await onAnalyze(text);
      }
    } catch (error) {
      console.error("Submission error:", error);
    }
  };

  return (
    <div className="glass-panel p-8 rounded-2xl max-w-4xl mx-auto mb-10 border border-cyan-900/50 shadow-2xl shadow-cyan-900/20">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-purple-400 mb-2">
          Track Your Spending
        </h2>
        <p className="text-gray-400 max-w-md mx-auto">
          Upload your PDF statement, Image, or paste OCR text. Gemini will extract and categorize your expenses automatically.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* File Upload Area */}
        <div 
          className={`relative border-2 border-dashed rounded-xl p-8 transition-all text-center cursor-pointer group
            ${file 
              ? 'border-cyan-500/50 bg-cyan-900/10' 
              : isDragging 
                ? 'border-cyan-400 bg-cyan-900/20 scale-[1.02]'
                : 'border-slate-700 hover:border-cyan-400/50 hover:bg-slate-800/50'
            }`}
          onClick={() => fileInputRef.current?.click()}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept=".pdf, .jpg, .jpeg, .png, .webp"
            onChange={handleFileChange}
          />
          
          {file ? (
            <div className="flex items-center justify-center gap-4">
              <div className="p-3 bg-red-500/20 rounded-lg">
                {file.type === 'application/pdf' ? (
                  <svg className="w-8 h-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                ) : (
                  <svg className="w-8 h-8 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                )}
              </div>
              <div className="text-left">
                <p className="text-white font-medium">{file.name}</p>
                <p className="text-sm text-gray-400">{(file.size / 1024).toFixed(2)} KB</p>
              </div>
              <button 
                type="button"
                onClick={(e) => { e.stopPropagation(); setFile(null); }}
                className="ml-4 p-2 hover:bg-white/10 rounded-full text-gray-400 hover:text-white transition-colors"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ) : (
            <div className="space-y-2 pointer-events-none">
              <svg className={`w-10 h-10 mx-auto transition-colors ${isDragging ? 'text-cyan-400' : 'text-gray-400 group-hover:text-cyan-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className={`font-medium transition-colors ${isDragging ? 'text-cyan-200' : 'text-gray-300'}`}>
                {isDragging ? 'Drop File here' : 'Click or Drag to upload Statement'}
              </p>
              <p className="text-xs text-gray-500">Supports PDF, JPG, PNG (Max 10MB)</p>
            </div>
          )}
        </div>

        <div className="flex items-center gap-4">
          <div className="h-[1px] flex-1 bg-slate-700"></div>
          <span className="text-slate-500 text-sm font-medium uppercase">OR</span>
          <div className="h-[1px] flex-1 bg-slate-700"></div>
        </div>

        {/* Text Area */}
        <div className={`relative transition-opacity ${file ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste copied transaction text here..."
            disabled={!!file}
            className="w-full h-32 bg-slate-900/50 border border-slate-700 rounded-xl p-4 text-gray-200 focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none resize-none font-mono text-sm transition-all placeholder-slate-600 disabled:cursor-not-allowed"
          />
          {!file && (
            <div className="absolute bottom-3 right-3">
              <button
                type="button"
                onClick={handleDemo}
                className="px-3 py-1.5 text-xs text-cyan-400 hover:text-cyan-300 bg-cyan-900/20 hover:bg-cyan-900/40 rounded-lg transition-colors"
              >
                Try Demo Data
              </button>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoading || (!text && !file)}
          className={`w-full py-4 rounded-xl font-bold text-white tracking-wide transition-all shadow-lg
            ${isLoading || (!text && !file)
              ? 'bg-slate-700 cursor-not-allowed opacity-50' 
              : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 hover:shadow-cyan-500/25 active:scale-[0.99]'
            } flex justify-center items-center gap-2`}
        >
          {isLoading ? (
            <>
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Processing Statement...
            </>
          ) : (
            <>
              Analyze Spending
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </>
          )}
        </button>
      </form>
    </div>
  );
};