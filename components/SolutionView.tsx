
import React, { useState } from 'react';
import { MathSolution } from '../types';
import MathRenderer from './MathRenderer';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Play, Volume2, HelpCircle, ChevronRight, ChevronDown } from 'lucide-react';
import { generateSpeech, decodeAudioData } from '../services/geminiService';

interface SolutionViewProps {
  solution: MathSolution;
}

const SolutionView: React.FC<SolutionViewProps> = ({ solution }) => {
  const [showHint, setShowHint] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [expandedSteps, setExpandedSteps] = useState<number[]>([0]);

  const toggleStep = (index: number) => {
    setExpandedSteps(prev => 
      prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]
    );
  };

  const handleSpeak = async (text: string) => {
    if (playing) return;
    try {
      setPlaying(true);
      const audioData = await generateSpeech(text);
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const buffer = await decodeAudioData(new Uint8Array(audioData), ctx, 24000, 1);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.onended = () => setPlaying(false);
      source.start();
    } catch (e) {
      console.error(e);
      setPlaying(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header Info */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
        <div className="flex justify-between items-start mb-4">
          <div>
            <span className="px-3 py-1 bg-indigo-500/20 text-indigo-300 text-xs font-bold rounded-full uppercase tracking-wider">
              {solution.topic}
            </span>
            <h2 className="text-xl font-bold mt-2 text-slate-100">
              Problem Detected
            </h2>
            <div className="mt-2 text-slate-300">
              <MathRenderer content={solution.detectedProblem} displayMode={true} />
            </div>
          </div>
          <button 
            onClick={() => handleSpeak(`The problem is ${solution.detectedProblem}. Let's solve it.`)}
            disabled={playing}
            className="p-2 bg-slate-700 hover:bg-slate-600 rounded-full transition-colors disabled:opacity-50"
          >
            <Volume2 size={20} className={playing ? 'animate-pulse text-indigo-400' : ''} />
          </button>
        </div>

        {/* Hint Section */}
        <div className="border-t border-slate-700 pt-4 mt-4">
          <button 
            onClick={() => setShowHint(!showHint)}
            className="flex items-center gap-2 text-indigo-400 hover:text-indigo-300 font-medium text-sm transition-colors"
          >
            <HelpCircle size={16} />
            {showHint ? 'Hide Hint' : 'Need a Hint?'}
          </button>
          {showHint && (
            <p className="mt-2 text-slate-400 text-sm italic bg-slate-900/50 p-3 rounded-lg border border-indigo-500/20">
              {solution.hint}
            </p>
          )}
        </div>
      </div>

      {/* Steps Section */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-slate-200 px-2 flex items-center gap-2">
          <Play size={18} className="text-indigo-400" />
          Step-by-Step Solution
        </h3>
        
        {solution.steps.map((step, idx) => (
          <div 
            key={idx} 
            className="bg-slate-800/30 border border-slate-700/50 rounded-xl overflow-hidden hover:border-slate-600 transition-all"
          >
            <button 
              onClick={() => toggleStep(idx)}
              className="w-full flex items-center justify-between p-4 text-left hover:bg-slate-700/20 transition-colors"
            >
              <div className="flex items-center gap-4">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-slate-700 text-xs font-bold text-slate-300">
                  {idx + 1}
                </span>
                <span className="font-medium text-slate-200">{step.title}</span>
              </div>
              {expandedSteps.includes(idx) ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
            </button>
            
            {expandedSteps.includes(idx) && (
              <div className="px-4 pb-4 pt-0 space-y-3 animate-in slide-in-from-top-2 duration-200">
                <p className="text-slate-400 text-sm leading-relaxed">{step.explanation}</p>
                <div className="bg-slate-900/40 p-3 rounded-lg border border-slate-700/30">
                  <MathRenderer content={step.expression} displayMode={true} />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Graph Section (if available) */}
      {solution.graphData && solution.graphData.length > 0 && (
        <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 shadow-xl">
          <h3 className="text-lg font-semibold text-slate-200 mb-4">Function Visualization</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={solution.graphData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="x" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px' }}
                  itemStyle={{ color: '#818cf8' }}
                />
                <Line type="monotone" dataKey="y" stroke="#6366f1" strokeWidth={3} dot={{ fill: '#6366f1', r: 4 }} activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="text-center text-xs text-slate-500 mt-2">Interactive 2D visualization of the problem's function.</p>
        </div>
      )}

      {/* Final Answer */}
      <div className="bg-indigo-600 rounded-2xl p-8 shadow-2xl shadow-indigo-500/20 text-center transform hover:scale-[1.02] transition-transform">
        <h3 className="text-indigo-100 font-bold text-sm uppercase tracking-[0.2em] mb-4">Final Result</h3>
        <div className="text-3xl font-bold text-white mb-4">
          <MathRenderer content={solution.finalAnswer} displayMode={true} />
        </div>
        <button 
          onClick={() => handleSpeak(`The final answer is ${solution.finalAnswer}`)}
          disabled={playing}
          className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-full text-white text-sm font-medium transition-all"
        >
          <Volume2 size={16} />
          Read Result
        </button>
      </div>
    </div>
  );
};

export default SolutionView;
