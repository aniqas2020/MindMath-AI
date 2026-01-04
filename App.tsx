
import React, { useState, useRef, useEffect } from 'react';
import { Camera, Type, Image as ImageIcon, Send, History, Trash2, Github, BrainCircuit, Loader2, Sparkles, X, ChevronRight } from 'lucide-react';
import { InputMode, MathSolution, HistoryItem } from './types';
import { solveMathProblem } from './services/geminiService';
import SolutionView from './components/SolutionView';

const App: React.FC = () => {
  const [inputMode, setInputMode] = useState<InputMode>(InputMode.TEXT);
  const [inputText, setInputText] = useState('');
  const [imageData, setImageData] = useState<string | null>(null);
  const [isSolving, setIsSolving] = useState(false);
  const [solution, setSolution] = useState<MathSolution | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);

  // Load history from local storage
  useEffect(() => {
    const saved = localStorage.getItem('math_history');
    if (saved) setHistory(JSON.parse(saved));
  }, []);

  // Save history
  useEffect(() => {
    localStorage.setItem('math_history', JSON.stringify(history));
  }, [history]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImageData(event.target?.result as string);
        setInputMode(InputMode.IMAGE);
      };
      reader.readAsDataURL(file);
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraActive(true);
      }
    } catch (err) {
      setError("Unable to access camera. Please check permissions.");
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        const data = canvasRef.current.toDataURL('image/jpeg');
        setImageData(data);
        stopCamera();
      }
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
      setIsCameraActive(false);
    }
  };

  const handleSubmit = async () => {
    if (!inputText && !imageData) return;

    setIsSolving(true);
    setError(null);
    setSolution(null);

    try {
      const result = await solveMathProblem(inputText, imageData || undefined);
      setSolution(result);
      
      const newHistoryItem: HistoryItem = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        problem: inputText || result.detectedProblem,
        solution: result
      };
      setHistory(prev => [newHistoryItem, ...prev].slice(0, 20));
    } catch (err: any) {
      setError(err.message || "An error occurred while solving the problem. Please try again.");
    } finally {
      setIsSolving(false);
    }
  };

  const reset = () => {
    setInputText('');
    setImageData(null);
    setSolution(null);
    setError(null);
    setInputMode(InputMode.TEXT);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0f172a] text-slate-100">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-[#0f172a]/80 backdrop-blur-md border-b border-slate-800 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2 cursor-pointer" onClick={reset}>
          <div className="p-2 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-500/20">
            <BrainCircuit size={24} className="text-white" />
          </div>
          <span className="font-bold text-xl tracking-tight hidden sm:block">MathMind <span className="text-indigo-400">AI</span></span>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowHistory(!showHistory)}
            className="p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-400"
            title="History"
          >
            <History size={20} />
          </button>
          <a href="#" className="p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-400">
            <Github size={20} />
          </a>
          <button className="bg-indigo-600 hover:bg-indigo-500 px-4 py-1.5 rounded-lg text-sm font-semibold transition-all shadow-lg shadow-indigo-600/20">
            Sign In
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8 max-w-5xl">
        {!solution && !isSolving && (
          <div className="max-w-2xl mx-auto space-y-12 py-12">
            <div className="text-center space-y-4">
              <h1 className="text-4xl md:text-5xl font-black text-white leading-tight">
                Unlock Every Equation with <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">AI Insight.</span>
              </h1>
              <p className="text-slate-400 text-lg max-w-lg mx-auto">
                Snap a photo or type your problem. Get instant, step-by-step human-like explanations.
              </p>
            </div>

            {/* Input Options */}
            <div className="bg-slate-800/40 border border-slate-700/50 rounded-3xl p-2 shadow-2xl backdrop-blur-xl">
              <div className="flex gap-2 p-1 bg-slate-900/50 rounded-2xl mb-4">
                <button 
                  onClick={() => setInputMode(InputMode.TEXT)}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl transition-all ${inputMode === InputMode.TEXT ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  <Type size={18} />
                  <span className="font-medium">Text Input</span>
                </button>
                <button 
                  onClick={() => setInputMode(InputMode.IMAGE)}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl transition-all ${inputMode === InputMode.IMAGE ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  <Camera size={18} />
                  <span className="font-medium">Snap Photo</span>
                </button>
              </div>

              <div className="p-4 space-y-4">
                {inputMode === InputMode.TEXT ? (
                  <textarea 
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="e.g., Solve x^2 + 5x + 6 = 0 or 'What is the derivative of sin(x)?'"
                    className="w-full h-32 bg-transparent text-slate-100 placeholder:text-slate-500 resize-none outline-none text-lg"
                  />
                ) : (
                  <div className="space-y-4">
                    {!imageData && !isCameraActive && (
                      <div className="flex flex-col items-center justify-center border-2 border-dashed border-slate-700 rounded-2xl py-12 hover:border-indigo-500/50 transition-colors group">
                        <div className="p-4 bg-slate-800 rounded-full text-slate-400 group-hover:text-indigo-400 transition-colors mb-4">
                          <ImageIcon size={32} />
                        </div>
                        <p className="text-slate-400 text-sm mb-4">Upload an image of the problem</p>
                        <div className="flex gap-3">
                          <button 
                            onClick={() => fileInputRef.current?.click()}
                            className="bg-slate-700 hover:bg-slate-600 px-4 py-2 rounded-lg text-sm font-medium"
                          >
                            Browse Files
                          </button>
                          <button 
                            onClick={startCamera}
                            className="bg-indigo-600 hover:bg-indigo-500 px-4 py-2 rounded-lg text-sm font-medium"
                          >
                            Use Camera
                          </button>
                        </div>
                        <input 
                          type="file" 
                          ref={fileInputRef} 
                          className="hidden" 
                          accept="image/*"
                          onChange={handleImageUpload}
                        />
                      </div>
                    )}

                    {isCameraActive && (
                      <div className="relative rounded-2xl overflow-hidden bg-black aspect-video">
                        <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                        <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-4">
                          <button 
                            onClick={capturePhoto}
                            className="w-14 h-14 bg-white rounded-full border-4 border-slate-300 active:scale-95 transition-transform"
                          />
                          <button 
                            onClick={stopCamera}
                            className="absolute right-6 bottom-0 p-2 bg-slate-900/50 rounded-full text-white"
                          >
                            <X size={20} />
                          </button>
                        </div>
                      </div>
                    )}

                    {imageData && (
                      <div className="relative rounded-2xl overflow-hidden bg-slate-900">
                        <img src={imageData} alt="Problem" className="w-full h-auto max-h-[400px] object-contain" />
                        <button 
                          onClick={() => setImageData(null)}
                          className="absolute top-4 right-4 p-2 bg-slate-900/80 rounded-full text-white hover:bg-red-500 transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <button 
                  onClick={handleSubmit}
                  disabled={isSolving || (!inputText && !imageData)}
                  className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:opacity-50 text-white font-bold rounded-2xl flex items-center justify-center gap-3 transition-all shadow-xl shadow-indigo-600/10 active:scale-[0.98]"
                >
                  {isSolving ? (
                    <>
                      <Loader2 size={20} className="animate-spin" />
                      Solving with AI...
                    </>
                  ) : (
                    <>
                      <Sparkles size={20} />
                      Solve Problem
                    </>
                  )}
                </button>
              </div>
            </div>
            
            {error && (
              <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-center text-sm">
                {error}
              </div>
            )}

            {/* Feature Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12">
              {[
                { title: 'Any Math Topic', desc: 'From basic arithmetic to complex multi-variable calculus.' },
                { title: 'Step-by-Step', desc: 'Detailed explanations that teach you how to solve it yourself.' },
                { title: 'Smart Visuals', desc: 'Interactive graphs for functions and geometry visualization.' }
              ].map((f, i) => (
                <div key={i} className="bg-slate-800/30 p-6 rounded-2xl border border-slate-700/50">
                  <h3 className="font-bold text-slate-200 mb-2">{f.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {isSolving && (
          <div className="flex flex-col items-center justify-center py-20 space-y-6">
            <div className="relative">
              <div className="w-24 h-24 border-4 border-indigo-500/20 rounded-full animate-pulse" />
              <div className="absolute top-0 left-0 w-24 h-24 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
              <BrainCircuit className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-indigo-400" size={32} />
            </div>
            <div className="text-center">
              <h2 className="text-2xl font-bold text-white mb-2">Analyzing your problem</h2>
              <p className="text-slate-400 max-w-xs mx-auto">Gemini is processing the logic and calculating steps...</p>
            </div>
          </div>
        )}

        {solution && !isSolving && (
          <div className="py-6">
            <button 
              onClick={reset}
              className="mb-8 flex items-center gap-2 text-slate-400 hover:text-slate-200 font-medium transition-colors"
            >
              <X size={18} />
              Start New Problem
            </button>
            <SolutionView solution={solution} />
          </div>
        )}
      </main>

      {/* History Sidebar Overlay */}
      {showHistory && (
        <>
          <div className="fixed inset-0 bg-black/60 z-[60] backdrop-blur-sm" onClick={() => setShowHistory(false)} />
          <aside className="fixed right-0 top-0 bottom-0 w-full max-w-sm bg-[#0f172a] z-[70] border-l border-slate-800 p-6 overflow-y-auto animate-in slide-in-from-right duration-300">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <History className="text-indigo-400" size={24} />
                Recent Solves
              </h2>
              <button onClick={() => setShowHistory(false)} className="p-2 hover:bg-slate-800 rounded-full">
                <X size={20} />
              </button>
            </div>

            {history.length === 0 ? (
              <div className="text-center py-20 opacity-40">
                <p>No history yet.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {history.map(item => (
                  <button 
                    key={item.id}
                    onClick={() => {
                      setSolution(item.solution);
                      setShowHistory(false);
                    }}
                    className="w-full text-left p-4 bg-slate-800/40 border border-slate-700/50 rounded-xl hover:bg-slate-700/50 transition-all group"
                  >
                    <p className="text-xs text-indigo-400 font-medium mb-1 uppercase tracking-wider">{item.solution.topic}</p>
                    <p className="text-slate-200 line-clamp-2 text-sm font-medium mb-2">{item.problem}</p>
                    <div className="flex items-center justify-between text-[10px] text-slate-500">
                      <span>{new Date(item.timestamp).toLocaleDateString()}</span>
                      <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
                    </div>
                  </button>
                ))}
                <button 
                  onClick={() => {
                    setHistory([]);
                    localStorage.removeItem('math_history');
                  }}
                  className="w-full py-3 text-red-400 text-sm font-medium hover:bg-red-500/10 rounded-xl transition-colors mt-4 flex items-center justify-center gap-2"
                >
                  <Trash2 size={16} />
                  Clear All History
                </button>
              </div>
            )}
          </aside>
        </>
      )}

      {/* Canvas for OCR capture */}
      <canvas ref={canvasRef} className="hidden" />
      
      {/* Footer */}
      <footer className="mt-auto border-t border-slate-800/50 py-8 px-4 text-center">
        <p className="text-slate-500 text-sm">Powered by Gemini Pro & Google Vision • Designed for Learners</p>
      </footer>
    </div>
  );
};

export default App;
