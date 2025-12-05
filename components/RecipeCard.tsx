
import React, { useState, useRef, useEffect } from 'react';
import { Recipe, ThemeId, THEMES } from '../types';

interface RecipeCardProps {
  recipe: Recipe;
  theme: ThemeId;
  onRate: (id: string, isGood: boolean) => void;
  onClose?: () => void;
}

const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, theme, onRate, onClose }) => {
  const [speaking, setSpeaking] = useState(false);
  const [highlightedWordIndex, setHighlightedWordIndex] = useState<number>(-1);
  const [currentBlockId, setCurrentBlockId] = useState<string | null>(null);
  
  const themeConfig = THEMES[theme];
  const recipeRef = useRef<HTMLDivElement>(null);
  const synth = window.speechSynthesis;

  // Cleanup speech on unmount
  useEffect(() => {
    return () => {
      synth.cancel();
    };
  }, []);

  const speakText = (text: string, blockId: string) => {
    synth.cancel();
    setHighlightedWordIndex(-1);
    
    if (speaking && currentBlockId === blockId) {
      setSpeaking(false);
      setCurrentBlockId(null);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    const voices = synth.getVoices();
    const preferredVoice = voices.find(v => v.name.includes('Google') && v.lang.startsWith('en')) || voices[0];
    if (preferredVoice) utterance.voice = preferredVoice;

    utterance.onstart = () => {
      setSpeaking(true);
      setCurrentBlockId(blockId);
    };

    utterance.onend = () => {
      setSpeaking(false);
      setHighlightedWordIndex(-1);
      setCurrentBlockId(null);
    };

    utterance.onboundary = (event) => {
      if (event.name === 'word') {
        const textBefore = text.slice(0, event.charIndex);
        const wordCount = textBefore.trim().split(/\s+/).length;
        setHighlightedWordIndex(wordCount);
      }
    };

    synth.speak(utterance);
  };

  const handleDownload = async () => {
    if (!recipeRef.current) return;
    try {
        const canvas = await (window as any).html2canvas(recipeRef.current, {
            useCORS: true,
            scale: 2, 
            backgroundColor: null,
        });
        
        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.font = '30px "Patrick Hand"';
            ctx.fillStyle = '#4a3b32'; 
            
            const text = "A recipe by Kema 🔥";
            const textMetrics = ctx.measureText(text);
            const x = canvas.width - textMetrics.width - 40;
            const y = canvas.height - 40;
            
            ctx.globalAlpha = 0.8;
            ctx.fillText(text, x, y);
        }

        const link = document.createElement('a');
        link.download = `${recipe.title.replace(/\s+/g, '_')}_Kema.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
    } catch (err) {
        console.error("Download failed", err);
        alert("Could not save image. Please try again.");
    }
  };

  const RenderTextWithHighlight = ({ text, blockId }: { text: string, blockId: string }) => {
    if (currentBlockId !== blockId) return <span>{text}</span>;

    const words = text.split(/\s+/);
    return (
      <span>
        {words.map((word, index) => (
          <span 
            key={index} 
            className={`transition-colors duration-200 ${index === highlightedWordIndex ? 'bg-yellow-400/50 text-black px-1 rounded' : ''}`}
          >
            {word}{' '}
          </span>
        ))}
      </span>
    );
  };

  return (
    <div className={`relative w-full max-w-4xl mx-auto pb-24 font-sans`}>
       {/* Actions Bar - Font Sans */}
      <div className="sticky top-0 z-20 flex justify-between items-center p-4 bg-white/90 backdrop-blur-sm shadow-sm rounded-b-xl mb-6 mx-4">
        <button onClick={onClose} className="p-2 rounded-full hover:bg-black/5 text-gray-700">
           <i className="fa-solid fa-arrow-left text-xl"></i>
        </button>
        <div className="flex gap-4">
             <button onClick={() => onRate(recipe.id, true)} className={`p-2 rounded-full transition-transform active:scale-90 ${recipe.rating === 'good' ? 'text-green-600' : 'text-gray-400'}`}>
               <i className="fa-solid fa-thumbs-up text-xl"></i>
             </button>
             <button onClick={() => onRate(recipe.id, false)} className={`p-2 rounded-full transition-transform active:scale-90 ${recipe.rating === 'bad' ? 'text-red-600' : 'text-gray-400'}`}>
               <i className="fa-solid fa-thumbs-down text-xl"></i>
             </button>
             <button onClick={handleDownload} className="p-2 rounded-full hover:bg-black/5 text-gray-700">
               <i className="fa-solid fa-download text-xl"></i>
             </button>
        </div>
      </div>

      {/* Main Content Area - Font Hand */}
      <div 
        ref={recipeRef} 
        className={`p-6 md:p-10 rounded-xl shadow-2xl mx-4 min-h-[80vh] transition-colors duration-500 relative overflow-hidden text-[#4a3b32]`}
        style={{ 
            backgroundColor: themeConfig.cardBg,
            color: '#2d3436'
        }}
      >
        {/* Card Texture Overlay */}
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: themeConfig.bgPattern }}></div>

        <div className="relative z-10 flex flex-col md:flex-row gap-8 items-start">
            {/* Sticky Image Section */}
            <div className="w-full md:w-1/2 md:sticky md:top-8 z-10">
                <div className="relative group">
                    {/* Tape effect */}
                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 w-32 h-8 tape rotate-1 z-20"></div>
                    
                    <div className="relative transform rotate-[-2deg] bg-white p-3 shadow-xl transition-transform duration-500 hover:rotate-0">
                         {recipe.imageBase64 ? (
                            <img 
                                src={recipe.imageBase64} 
                                alt={recipe.title} 
                                className="w-full h-auto object-cover aspect-square sepia-[0.1]"
                                crossOrigin="anonymous" 
                            />
                         ) : (
                            <div className="w-full aspect-square bg-gray-100 flex items-center justify-center">
                                <span className="text-gray-400 font-sans">No Image</span>
                            </div>
                         )}
                         <div className="absolute bottom-4 right-4 bg-white/90 p-1.5 rounded-full px-2.5 shadow-sm">
                             <i className="fa-solid fa-fire text-orange-500"></i>
                         </div>
                    </div>
                </div>
                
                {/* Meta info */}
                <div className="mt-8 flex justify-center gap-6 font-sans text-sm font-medium text-gray-600">
                    <div className="bg-black/5 px-4 py-2 rounded-lg flex items-center">
                        <i className="fa-solid fa-clock mr-2 opacity-60"></i> {recipe.cookTime}
                    </div>
                    <div className="bg-black/5 px-4 py-2 rounded-lg flex items-center">
                        <i className="fa-solid fa-utensils mr-2 opacity-60"></i> {recipe.servings}
                    </div>
                </div>
            </div>

            {/* Scrollable Text Section */}
            <div className="w-full md:w-1/2 space-y-8 font-hand text-xl leading-relaxed">
                
                <div className="border-b-2 border-current pb-6 border-opacity-10">
                    <h1 className="text-4xl md:text-6xl font-bold mb-4 leading-tight">{recipe.title}</h1>
                    <p className="italic opacity-80 text-xl">
                        <RenderTextWithHighlight text={recipe.description} blockId="desc" />
                        <button onClick={() => speakText(recipe.description, 'desc')} className="ml-3 opacity-40 hover:opacity-100 transition-opacity">
                             <i className={`fa-solid ${speaking && currentBlockId === 'desc' ? 'fa-stop' : 'fa-volume-high'} text-sm`}></i>
                        </button>
                    </p>
                </div>

                <div>
                    <h2 className="text-2xl font-bold mb-6 uppercase tracking-widest border-b border-current border-opacity-10 inline-block">Ingredients</h2>
                    <ul className="space-y-3 list-none">
                        {recipe.ingredients.map((ing, i) => (
                            <li key={i} className="flex items-start group">
                                <span className="mr-3 mt-1.5 text-[10px] opacity-40 group-hover:text-orange-500 transition-colors"><i className="fa-solid fa-circle"></i></span>
                                <span>{ing}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                <div>
                    <h2 className="text-2xl font-bold mb-6 uppercase tracking-widest border-b border-current border-opacity-10 inline-block">Instructions</h2>
                    <div className="space-y-8">
                        {recipe.instructions.map((step, i) => (
                            <div key={i} className="relative pl-10">
                                <span className="absolute left-0 top-0 font-bold text-3xl opacity-20 font-sans">{i + 1}</span>
                                <p>
                                    <RenderTextWithHighlight text={step} blockId={`step-${i}`} />
                                    <button onClick={() => speakText(step, `step-${i}`)} className="ml-2 opacity-20 hover:opacity-100 inline-block align-middle transition-opacity">
                                         <i className={`fa-solid ${speaking && currentBlockId === `step-${i}` ? 'fa-stop' : 'fa-play'} text-xs`}></i>
                                    </button>
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
                
                <div className="pt-12 text-center opacity-30 font-sans text-[10px] uppercase tracking-widest">
                    Generated by Kema AI
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default RecipeCard;
