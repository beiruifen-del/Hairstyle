import React, { useState, useRef, useEffect, useCallback } from 'react';
import ControlPanel from './components/ControlPanel';
import { HairConfig, HAIR_STYLES } from './types';
import { captureFrame } from './utils/image';
import { generateModifiedHairstyle } from './services/gemini';

const App: React.FC = () => {
  const [config, setConfig] = useState<HairConfig>({
    style: 'shoulder-length',
    color: { h: 0, s: 0, b: 10 }, // Default Natural Black
    hasBangs: false,
    volume: 3,
  });

  const [activeTab, setActiveTab] = useState<'studio' | 'trends' | 'share'>('studio');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processedImageUrl, setProcessedImageUrl] = useState<string | null>(null);
  const [isRealtime, setIsRealtime] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const realtimeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const initCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } } 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Camera access denied:", err);
        setError("无法访问相机。请确保已授权并刷新页面。");
      }
    };
    initCamera();
    return () => {
      if (realtimeTimerRef.current) window.clearInterval(realtimeTimerRef.current);
    };
  }, []);

  const processImage = useCallback(async () => {
    if (!videoRef.current || isProcessing) return;

    setIsProcessing(true);
    setError(null);
    const frame = captureFrame(videoRef.current);
    
    if (frame) {
      try {
        const result = await generateModifiedHairstyle(frame, config);
        if (result) {
          setProcessedImageUrl(result);
        } else {
          setError("AI 渲染未返回结果，请重试。");
        }
      } catch (err: any) {
        setError(err.message || "服务暂时不可用，请稍后再试。");
        // If it's a quota error, turn off realtime to save remaining quota
        if (err.message?.includes("频率")) {
          setIsRealtime(false);
        }
      }
    }
    setIsProcessing(false);
  }, [config, isProcessing]);

  useEffect(() => {
    if (isRealtime && activeTab === 'studio') {
      processImage();
      realtimeTimerRef.current = window.setInterval(() => {
        if (!isProcessing) processImage();
      }, 10000); // Increased interval to 10s for better quota management
    } else {
      if (realtimeTimerRef.current) {
        window.clearInterval(realtimeTimerRef.current);
        realtimeTimerRef.current = null;
      }
    }
    return () => {
      if (realtimeTimerRef.current) window.clearInterval(realtimeTimerRef.current);
    };
  }, [isRealtime, activeTab, config, isProcessing, processImage]);

  const toggleRealtime = () => {
    setIsRealtime(!isRealtime);
  };

  return (
    <div className="flex h-screen bg-[#020617] overflow-hidden">
      <div className="w-80 h-full z-20 flex-shrink-0">
        <ControlPanel 
          config={config} 
          onChange={setConfig} 
          isProcessing={isProcessing}
          isRealtime={isRealtime}
          onToggleRealtime={toggleRealtime}
          onRefresh={processImage}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />
      </div>

      <main className="flex-1 relative flex flex-col items-center justify-center p-6 lg:p-12 overflow-hidden bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-900 to-black">
        
        {activeTab === 'studio' && (
          <div className="relative w-full max-w-5xl h-full flex flex-col gap-6 animate-in slide-in-from-right-4 duration-500">
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-0">
              <div className="relative group rounded-3xl overflow-hidden border border-white/5 bg-slate-950 shadow-2xl">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-4 left-4 flex items-center gap-2 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
                  <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  <span className="text-[10px] font-bold text-white uppercase tracking-widest">LIVE MIRROR</span>
                </div>
              </div>

              <div className="relative group rounded-3xl overflow-hidden border border-white/5 bg-slate-950 shadow-2xl">
                {!processedImageUrl && !isProcessing && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 text-center px-8">
                    <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
                      <svg className="w-8 h-8 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <h4 className="text-white text-sm font-medium">准备好尝试新造型了吗？</h4>
                    <p className="text-xs mt-1">点击侧边栏的“应用方案”开始您的虚拟试戴体验</p>
                  </div>
                )}

                {processedImageUrl && (
                  <img 
                    src={processedImageUrl} 
                    alt="AI Modified"
                    className={`w-full h-full object-cover transition-all duration-700 ${isProcessing ? 'blur-md grayscale opacity-50' : 'blur-0'}`}
                  />
                )}

                <div className="absolute top-4 left-4 flex items-center gap-2 bg-indigo-500/20 backdrop-blur-md px-3 py-1.5 rounded-full border border-indigo-500/30">
                  <div className={`w-2 h-2 rounded-full ${isProcessing ? 'bg-amber-500' : 'bg-indigo-400'}`} />
                  <span className="text-[10px] font-bold text-white uppercase tracking-widest">
                    {isProcessing ? 'GENERATING' : 'AI PREVIEW'}
                  </span>
                </div>

                {isProcessing && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center z-10 bg-black/20 backdrop-blur-sm">
                    <div className="w-12 h-12 border-4 border-indigo-500/10 border-t-indigo-500 rounded-full animate-spin" />
                  </div>
                )}
              </div>
            </div>

            <div className="h-16 flex items-center justify-between px-8 bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2rem]">
              <div className="text-left">
                <div className="text-[10px] text-slate-400 uppercase">当前配置 / Active Design</div>
                <div className="text-xs font-bold text-white">
                  {HAIR_STYLES.find(s => s.id === config.style)?.name} / H:{config.color.h} S:{config.color.s} B:{config.color.b}
                </div>
              </div>
              <div className="flex gap-4">
                <div className="text-[10px] text-slate-500 flex items-center gap-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  HD 渲染引擎
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'trends' && (
          <div className="w-full max-w-5xl h-full overflow-y-auto animate-in slide-in-from-bottom-4 duration-500 pr-4 custom-scrollbar">
            <h1 className="text-3xl font-bold text-white mb-8 tracking-tight">全球美发趋势直击</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-20">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="group relative aspect-[3/4] rounded-3xl overflow-hidden border border-white/5 bg-slate-900 transition-all hover:scale-[1.02]">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent z-10" />
                  <div className="absolute inset-0 bg-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="absolute bottom-6 left-6 right-6 z-20">
                    <div className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest">Trend Spotlight</div>
                    <div className="text-lg font-bold text-white mt-1">
                      {['极简银灰', '赛博朋克紫', '法式慵懒卷', '超短酷飒头', '蜜桃元气粉', '自然锁骨发'][i]}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'share' && (
          <div className="w-full max-w-3xl flex flex-col items-center animate-in zoom-in-95 duration-500">
             <div className="relative w-full aspect-[4/5] rounded-[3rem] overflow-hidden border border-white/10 shadow-[0_0_80px_rgba(79,70,229,0.15)] bg-slate-950">
                {processedImageUrl ? (
                  <img src={processedImageUrl} className="w-full h-full object-cover" alt="Shareable Result" />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 gap-4">
                    <svg className="w-16 h-16 opacity-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <p className="text-sm">尚未生成造型结果</p>
                  </div>
                )}
                <div className="absolute bottom-10 left-10 right-10 flex flex-col gap-2 pointer-events-none">
                  <h2 className="text-3xl font-black text-white italic tracking-tighter opacity-80 uppercase">AI Virtual Salon</h2>
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-white/40 uppercase tracking-widest">Designed with Gemini AI</span>
                  </div>
                </div>
             </div>
             
             <div className="mt-12 flex gap-4 w-full">
                <button className="flex-1 py-4 rounded-2xl bg-white/5 border border-white/10 text-white font-bold text-sm hover:bg-white/10 active:scale-95 transition-all">
                  下载本地
                </button>
                <button className="flex-1 py-4 rounded-2xl bg-indigo-600 text-white font-bold text-sm shadow-xl shadow-indigo-600/20 active:scale-95 transition-all">
                  分享到社区
                </button>
             </div>
          </div>
        )}

        {error && (activeTab === 'studio') && (
          <div className="absolute top-8 left-1/2 -translate-x-1/2 px-6 py-3 bg-red-500/80 backdrop-blur-md text-white rounded-2xl text-xs font-medium border border-red-400/50 shadow-xl z-30 animate-bounce">
            {error}
          </div>
        )}
      </main>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(255, 255, 255, 0.05); }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(99, 102, 241, 0.3); border-radius: 10px; }
      `}</style>
    </div>
  );
};

export default App;