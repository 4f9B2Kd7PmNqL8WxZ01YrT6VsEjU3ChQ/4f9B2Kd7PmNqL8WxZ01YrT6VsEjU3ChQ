import React, { useState, useEffect } from 'react';
import { LOADING_SENTENCES } from '../constants';

interface LoaderProps {
  themeColor: string;
}

const Loader: React.FC<LoaderProps> = ({ themeColor }) => {
  const [textIndex, setTextIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setTextIndex((prev) => (prev + 1) % LOADING_SENTENCES.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center p-8 space-y-6 min-h-[50vh]">
      <div className="relative w-48 h-48">
         <img 
           src="https://media3.giphy.com/media/v1.Y2lkPTZjMDliOTUyOWtuMXVldTVpdXMwMzZycDk1d3dxNWY2emZ3YXd4cmNlOHpicHUwdiZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/zqBdnHSdUtAoL7k7fc/giphy.gif" 
           alt="Cooking Loader"
           className="w-full h-full object-contain rounded-full shadow-xl"
         />
      </div>
      <p className={`text-xl font-hand animate-pulse text-center ${themeColor} font-bold tracking-wider`}>
        {LOADING_SENTENCES[textIndex]}
      </p>
    </div>
  );
};

export default Loader;
