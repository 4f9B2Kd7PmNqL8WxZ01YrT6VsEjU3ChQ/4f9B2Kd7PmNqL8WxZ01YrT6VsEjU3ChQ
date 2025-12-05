
import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { Recipe, SettingsState, THEMES, ThemeId } from './types';
import { validateIngredients, generateRecipeText, generateRecipeImage } from './services/gemini';
import Loader from './components/Loader';
import RecipeCard from './components/RecipeCard';
import Settings from './components/Settings';

const App = () => {
  // --- State ---
  const [activeTab, setActiveTab] = useState<'generate' | 'history' | 'settings'>('generate');
  const [inputIngredients, setInputIngredients] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentRecipe, setCurrentRecipe] = useState<Recipe | null>(null);
  
  // Persisted State
  const [history, setHistory] = useState<Recipe[]>(() => {
    const saved = localStorage.getItem('kema_history');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [settings, setSettings] = useState<SettingsState>(() => {
    const saved = localStorage.getItem('kema_settings');
    // Migration: ensure theme is valid or default to paper
    const parsed = saved ? JSON.parse(saved) : {};
    return {
      allergies: parsed.allergies || [],
      theme: THEMES[parsed.theme as ThemeId] ? parsed.theme : 'paper',
      preferences: parsed.preferences || {}
    };
  });

  const [badRecipes, setBadRecipes] = useState<string[]>(() => {
     const saved = localStorage.getItem('kema_bad_recipes');
     return saved ? JSON.parse(saved) : [];
  });
  
  // Selection Mode for History
  const [selectedHistoryIds, setSelectedHistoryIds] = useState<Set<string>>(new Set());
  const [isSelectionMode, setIsSelectionMode] = useState(false);

  // --- Effects ---
  useEffect(() => {
    localStorage.setItem('kema_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem('kema_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('kema_bad_recipes', JSON.stringify(badRecipes));
  }, [badRecipes]);

  // --- Handlers ---
  const handleGenerate = async () => {
    if (!inputIngredients.trim()) return;
    
    setIsLoading(true);
    setCurrentRecipe(null);
    
    try {
      // 1. Validate
      const isValid = await validateIngredients(inputIngredients);
      if (!isValid) {
        alert("Kema only cooks with food! Please enter edible ingredients.");
        setIsLoading(false);
        return;
      }

      // 2. Generate Text
      const textData = await generateRecipeText(inputIngredients, settings, badRecipes);
      
      // 3. Generate Image
      const imageBase64 = await generateRecipeImage(textData.title, textData.description);
      
      const newRecipe: Recipe = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        isGenerated: true,
        imageBase64,
        ...textData
      };

      setCurrentRecipe(newRecipe);
      setHistory(prev => [newRecipe, ...prev].slice(0, 20)); 
      setInputIngredients('');
      
    } catch (error) {
      console.error(error);
      alert("Something burnt in the kitchen. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRate = (id: string, isGood: boolean) => {
    const updatedHistory = history.map(r => 
      r.id === id ? { ...r, rating: isGood ? 'good' : 'bad' } as Recipe : r
    );
    setHistory(updatedHistory);
    
    if (currentRecipe && currentRecipe.id === id) {
        setCurrentRecipe({ ...currentRecipe, rating: isGood ? 'good' : 'bad' });
    }

    if (!isGood) {
      const recipeToBlock = history.find(r => r.id === id) || currentRecipe;
      if (recipeToBlock) {
          const blockContext = `${recipeToBlock.title} (${recipeToBlock.ingredients.slice(0, 3).join(', ')})`;
          setBadRecipes(prev => [...prev, blockContext]);
      }
    }
  };

  const toggleHistorySelection = (id: string) => {
      const newSet = new Set(selectedHistoryIds);
      if (newSet.has(id)) newSet.delete(id);
      else newSet.add(id);
      setSelectedHistoryIds(newSet);
  };

  const deleteSelectedHistory = () => {
      setHistory(prev => prev.filter(r => !selectedHistoryIds.has(r.id)));
      setSelectedHistoryIds(new Set());
      setIsSelectionMode(false);
  };

  const themeConfig = THEMES[settings.theme];

  // --- Render Helpers ---

  const renderGenerator = () => (
    <div className={`flex flex-col items-center justify-center min-h-[80vh] p-6 text-center ${themeConfig.fontColor}`}>
       <div className="bg-white p-4 rounded-full shadow-lg mb-8 relative">
           <i className="fa-solid fa-fire text-4xl text-orange-500"></i>
           <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
       </div>
       
       <h1 className="text-4xl md:text-5xl font-hand font-bold mb-4 drop-shadow-sm">What's in your kitchen?</h1>
       <p className="opacity-80 mb-8 max-w-md font-sans text-sm md:text-base bg-white/30 p-2 rounded-lg backdrop-blur-sm">
         Enter ingredients separated by commas. I'll handle the rest.
       </p>
       
       <div className="w-full max-w-lg relative group">
         <div className="absolute -inset-1 bg-gradient-to-r from-orange-400 to-red-400 rounded-xl blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
         <div className="relative">
             <textarea 
               value={inputIngredients}
               onChange={(e) => setInputIngredients(e.target.value)}
               placeholder="e.g. Eggs, flour, milk, old banana..."
               className="w-full p-4 rounded-xl border-none shadow-xl focus:ring-2 focus:ring-orange-500 outline-none text-lg font-sans resize-none h-32 text-gray-800 bg-white/95"
               onKeyDown={(e) => {
                   if(e.key === 'Enter' && !e.shiftKey) {
                       e.preventDefault();
                       handleGenerate();
                   }
               }}
             />
             <button 
               onClick={handleGenerate}
               disabled={!inputIngredients.trim()}
               className="absolute bottom-4 right-4 bg-orange-600 text-white p-3 rounded-full shadow-lg hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95"
             >
               <i className="fa-solid fa-wand-magic-sparkles"></i>
             </button>
         </div>
       </div>
    </div>
  );

  const renderHistory = () => (
    <div className={`p-6 pb-24 ${themeConfig.fontColor}`}>
      <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold font-hand drop-shadow-sm">Recipe Box</h1>
          <div className="flex gap-2">
            {isSelectionMode ? (
                <>
                    {selectedHistoryIds.size > 0 && (
                        <button onClick={deleteSelectedHistory} className="bg-red-500 text-white px-3 py-1 rounded-lg text-sm font-sans shadow-sm hover:bg-red-600 transition-colors">
                            Delete ({selectedHistoryIds.size})
                        </button>
                    )}
                    <button 
                        onClick={() => {
                            setIsSelectionMode(false);
                            setSelectedHistoryIds(new Set());
                        }} 
                        className="p-2 rounded-lg bg-black/10 hover:bg-black/20 text-gray-700"
                        title="Cancel Selection"
                    >
                        <i className="fa-solid fa-xmark text-lg"></i>
                    </button>
                </>
            ) : (
                <button 
                    onClick={() => setIsSelectionMode(true)} 
                    className="p-2 rounded-lg bg-black/5 hover:bg-black/10 transition-colors"
                    title="Select to delete"
                >
                    <i className="fa-solid fa-trash text-sm opacity-70"></i>
                </button>
            )}
          </div>
      </div>
      
      {history.length === 0 ? (
        <div className="text-center opacity-50 mt-20 font-sans">
            <div className="bg-black/5 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fa-solid fa-book-open text-3xl"></i>
            </div>
            <p>Your cookbook is empty.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {history.map((recipe) => (
                <div 
                    key={recipe.id} 
                    onClick={() => {
                        if (isSelectionMode) toggleHistorySelection(recipe.id);
                        else setCurrentRecipe(recipe);
                    }}
                    className={`relative bg-white p-4 rounded-xl shadow-md hover:shadow-xl transition-all cursor-pointer border border-transparent group ${isSelectionMode && selectedHistoryIds.has(recipe.id) ? 'border-orange-500 ring-2 ring-orange-200' : ''}`}
                >
                    {/* Card Texture */}
                    <div className="absolute inset-0 rounded-xl opacity-20 pointer-events-none" style={{ backgroundImage: themeConfig.bgPattern }}></div>

                    <div className="aspect-video bg-gray-100 rounded-lg mb-3 overflow-hidden relative z-10">
                         {recipe.imageBase64 && (
                             <img src={recipe.imageBase64} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt={recipe.title} />
                         )}
                         <div className="absolute top-2 right-2 bg-white/90 px-2 py-1 rounded text-xs font-bold text-gray-800 shadow backdrop-blur-sm">
                             {recipe.cookTime}
                         </div>
                    </div>
                    <div className="relative z-10">
                        <h3 className="font-bold text-gray-800 truncate font-hand text-xl">{recipe.title}</h3>
                        <p className="text-xs text-gray-500 mt-1 truncate font-sans">{recipe.description}</p>
                        <div className="mt-3 flex justify-between items-center text-xs text-gray-400 font-sans">
                            <span>{new Date(recipe.timestamp).toLocaleDateString()}</span>
                            {recipe.rating && (
                                <span className={recipe.rating === 'good' ? 'text-green-500' : 'text-red-500'}>
                                    <i className={`fa-solid fa-thumbs-${recipe.rating === 'good' ? 'up' : 'down'}`}></i>
                                </span>
                            )}
                        </div>
                    </div>
                    
                    {isSelectionMode && (
                        <div className="absolute top-4 left-4 z-20">
                            <div className={`w-6 h-6 rounded-full border-2 border-white shadow-sm flex items-center justify-center transition-colors ${selectedHistoryIds.has(recipe.id) ? 'bg-orange-500' : 'bg-gray-200'}`}>
                                {selectedHistoryIds.has(recipe.id) && <i className="fa-solid fa-check text-white text-xs"></i>}
                            </div>
                        </div>
                    )}
                </div>
            ))}
        </div>
      )}
    </div>
  );

  // --- Main Render ---

  // If viewing a recipe
  if (currentRecipe && !isLoading) {
    return (
        <div 
            className="min-h-screen transition-colors duration-500 relative"
            style={{ 
                backgroundColor: themeConfig.bgColor 
            }}
        >
            {/* Background Texture */}
            <div className="absolute inset-0 opacity-40 pointer-events-none" style={{ backgroundImage: themeConfig.bgPattern }}></div>
            
            <div className="relative z-10">
                <RecipeCard 
                    recipe={currentRecipe} 
                    theme={settings.theme} 
                    onRate={handleRate}
                    onClose={() => setCurrentRecipe(null)}
                />
            </div>
        </div>
    );
  }

  return (
    <div 
        className="min-h-screen flex flex-col transition-colors duration-500 font-sans relative"
        style={{ 
            backgroundColor: themeConfig.bgColor 
        }}
    >
      {/* Background Texture */}
      <div className="absolute inset-0 opacity-40 pointer-events-none" style={{ backgroundImage: themeConfig.bgPattern }}></div>

      {/* Content Area */}
      <div className="flex-1 relative z-10">
        {isLoading ? (
            <Loader themeColor={themeConfig.fontColor} />
        ) : (
            <>
                {activeTab === 'generate' && renderGenerator()}
                {activeTab === 'history' && renderHistory()}
                {activeTab === 'settings' && <Settings settings={settings} onUpdate={setSettings} themeConfig={themeConfig} />}
            </>
        )}
      </div>

      {/* Bottom Navigation */}
      {!isLoading && (
          <div className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-md border-t border-gray-200 px-6 py-4 flex justify-around items-center shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-50 safe-pb">
            <button 
                onClick={() => setActiveTab('history')} 
                className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'history' ? 'text-orange-600' : 'text-gray-400 hover:text-gray-600'}`}
            >
                <i className="fa-solid fa-bookmark text-xl"></i>
                <span className="text-[10px] font-bold uppercase tracking-wider font-sans">History</span>
            </button>
            
            <button 
                onClick={() => setActiveTab('generate')} 
                className="flex items-center justify-center -mt-8 bg-orange-600 text-white w-14 h-14 rounded-full shadow-xl hover:bg-orange-700 hover:scale-105 transition-all"
            >
                <i className="fa-solid fa-plus text-2xl"></i>
            </button>
            
            <button 
                onClick={() => setActiveTab('settings')} 
                className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'settings' ? 'text-orange-600' : 'text-gray-400 hover:text-gray-600'}`}
            >
                <i className="fa-solid fa-sliders text-xl"></i>
                <span className="text-[10px] font-bold uppercase tracking-wider font-sans">Prefs</span>
            </button>
          </div>
      )}
    </div>
  );
};

export default App;
