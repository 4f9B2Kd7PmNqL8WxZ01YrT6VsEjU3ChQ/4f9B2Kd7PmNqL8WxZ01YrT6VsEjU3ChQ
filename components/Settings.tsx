
import React, { useState } from 'react';
import { SettingsState, ThemeId, THEMES, PREFERENCE_OPTIONS, ThemeConfig } from '../types';

interface SettingsProps {
  settings: SettingsState;
  onUpdate: (newSettings: SettingsState) => void;
  themeConfig: ThemeConfig;
}

const Settings: React.FC<SettingsProps> = ({ settings, onUpdate, themeConfig }) => {
  const [newAllergy, setNewAllergy] = useState('');

  const handleThemeChange = (id: ThemeId) => {
    onUpdate({ ...settings, theme: id });
  };

  const handlePreferenceChange = (key: string, value: string) => {
    onUpdate({
      ...settings,
      preferences: { ...settings.preferences, [key]: value }
    });
  };

  const addAllergy = () => {
    if (newAllergy.trim()) {
      onUpdate({
        ...settings,
        allergies: [...settings.allergies, newAllergy.trim()]
      });
      setNewAllergy('');
    }
  };

  const removeAllergy = (index: number) => {
    const newAllergies = [...settings.allergies];
    newAllergies.splice(index, 1);
    onUpdate({ ...settings, allergies: newAllergies });
  };

  return (
    <div className={`p-6 max-w-2xl mx-auto space-y-10 pb-24 font-sans ${themeConfig.fontColor}`}>
      <div className="flex items-center gap-3 border-b border-current border-opacity-20 pb-4">
        <i className="fa-solid fa-gears text-2xl"></i>
        <h1 className="text-3xl font-bold font-sans">Kitchen Settings</h1>
      </div>
      
      {/* Themes */}
      <section>
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <i className="fa-solid fa-palette"></i> Atmosphere
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {Object.entries(THEMES).map(([id, theme]) => (
            <button
              key={id}
              onClick={() => handleThemeChange(id as ThemeId)}
              className={`group relative overflow-hidden rounded-lg border-2 transition-all h-24 shadow-md ${
                settings.theme === id 
                  ? 'border-orange-500 scale-105 ring-2 ring-orange-200' 
                  : 'border-transparent opacity-80 hover:opacity-100'
              }`}
              style={{ backgroundColor: theme.bgColor }}
            >
              {/* Texture Overlay */}
              <div 
                className="absolute inset-0 opacity-50" 
                style={{ backgroundImage: theme.bgPattern }}
              ></div>
              
              <div className="absolute inset-0 flex items-center justify-center z-10 bg-black/20 group-hover:bg-black/10 transition-colors">
                  <span className="font-bold text-white text-shadow shadow-black">{theme.name}</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Allergies */}
      <section>
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <i className="fa-solid fa-triangle-exclamation"></i> Allergies
        </h2>
        <div className="flex gap-2 mb-4">
          <input
            type="text"
            value={newAllergy}
            onChange={(e) => setNewAllergy(e.target.value)}
            placeholder="e.g. Peanuts, Shellfish"
            className="flex-1 p-3 rounded-lg bg-white/50 border border-gray-300 focus:outline-none focus:border-orange-500 text-gray-800"
            onKeyDown={(e) => e.key === 'Enter' && addAllergy()}
          />
          <button 
            onClick={addAllergy}
            className="bg-orange-600 text-white px-6 rounded-lg font-bold hover:bg-orange-700 active:scale-95 transition-transform"
          >
            Add
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {settings.allergies.map((allergy, i) => (
            <span key={i} className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-medium flex items-center gap-2 border border-red-200">
              {allergy}
              <button onClick={() => removeAllergy(i)} className="hover:text-red-900 w-5 h-5 flex items-center justify-center">
                <i className="fa-solid fa-xmark text-xs"></i>
              </button>
            </span>
          ))}
          {settings.allergies.length === 0 && (
             <span className="text-sm opacity-50 italic">No allergies listed.</span>
          )}
        </div>
      </section>

      {/* Preferences */}
      <section>
        <div className="flex justify-between items-end mb-4">
            <h2 className="text-xl font-bold flex items-center gap-2">
                <i className="fa-solid fa-sliders"></i> Preferences
            </h2>
            <span className="text-xs opacity-60 italic">Separate multiple items with commas</span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {PREFERENCE_OPTIONS.map((opt) => (
                <div key={opt.id} className="space-y-1">
                    <label className="text-sm font-semibold opacity-80">{opt.label}</label>
                    {opt.type === 'select' ? (
                        <select
                            value={settings.preferences[opt.id] || ''}
                            onChange={(e) => handlePreferenceChange(opt.id, e.target.value)}
                            className="w-full p-2.5 rounded-lg bg-white/50 border border-black/10 focus:outline-none focus:ring-1 focus:ring-orange-500 text-sm text-gray-800"
                        >
                            <option value="">Any</option>
                            {opt.options?.map(o => (
                                <option key={o} value={o}>{o}</option>
                            ))}
                        </select>
                    ) : (
                        <input
                            type="text"
                            value={settings.preferences[opt.id] || ''}
                            onChange={(e) => handlePreferenceChange(opt.id, e.target.value)}
                            placeholder={opt.placeholder}
                            className="w-full p-2.5 rounded-lg bg-white/50 border border-black/10 focus:outline-none focus:ring-1 focus:ring-orange-500 text-sm text-gray-800 placeholder:text-gray-400"
                        />
                    )}
                </div>
            ))}
        </div>
      </section>
    </div>
  );
};

export default Settings;
