import React, { useState, useEffect } from 'react';
import { Quote, RefreshCw } from 'lucide-react';

const FITNESS_QUOTES = [
  { text: "The only bad workout is the one that didn't happen.", author: "Unknown" },
  { text: "Your body can stand almost anything. It's your mind that you have to convince.", author: "Unknown" },
  { text: "Success isn't always about greatness. It's about consistency.", author: "Dwayne Johnson" },
  { text: "Energy and persistence conquer all things.", author: "Benjamin Franklin" },
  { text: "Action is the foundational key to all success.", author: "Pablo Picasso" },
  { text: "You don't have to be extreme, just consistent.", author: "Unknown" },
  { text: "What hurts today makes you stronger tomorrow.", author: "Jay Cutler" },
  { text: "The hard part isn't getting your body in shape. The hard part is getting your mind in shape.", author: "Arnold Schwarzenegger" },
  { text: "Nutrition is the only game where you win by losing.", author: "Karl Lagerfeld" },
  { text: "Motivation is what gets you started. Habit is what keeps you going.", author: "Jim Ryun" }
];

const QuotesCard = () => {
  const [quote, setQuote] = useState(FITNESS_QUOTES[0]);
  const [fade, setFade] = useState(true);

  useEffect(() => {
    // Select a random quote on mount
    const rand = FITNESS_QUOTES[Math.floor(Math.random() * FITNESS_QUOTES.length)];
    setQuote(rand);
  }, []);

  const handleRefresh = () => {
    setFade(false);
    setTimeout(() => {
      let nextQuote;
      do {
        nextQuote = FITNESS_QUOTES[Math.floor(Math.random() * FITNESS_QUOTES.length)];
      } while (nextQuote.text === quote.text);
      
      setQuote(nextQuote);
      setFade(true);
    }, 300);
  };

  return (
    <div className="glass-card bg-gradient-to-br from-orange-500/10 to-red-500/10 border-orange-500/20 hover:border-orange-500/30 p-6 rounded-2xl relative overflow-hidden group">
      {/* Background graphic */}
      <div className="absolute -right-6 -bottom-6 text-orange-500/5 group-hover:scale-110 transition-transform duration-500">
        <Quote size={120} className="rotate-180" />
      </div>

      <div className="flex items-start justify-between gap-4 relative z-10">
        <div className="bg-orange-500/20 p-2 rounded-xl text-orange-400">
          <Quote size={20} />
        </div>
        <button
          onClick={handleRefresh}
          className="p-2 rounded-xl bg-white/5 text-gray-400 hover:text-orange-400 hover:bg-orange-500/10 transition-all duration-200"
          title="New Quote"
        >
          <RefreshCw size={16} className="group-hover:rotate-180 transition-transform duration-300" />
        </button>
      </div>

      <div className="mt-4 min-h-[70px] flex flex-col justify-center relative z-10">
        <p
          className={`font-outfit text-base md:text-lg font-medium text-gray-100 leading-relaxed transition-all duration-300 ${
            fade ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
          }`}
        >
          "{quote.text}"
        </p>
        <p
          className={`text-xs text-orange-400 font-semibold tracking-wider uppercase mt-2 transition-all duration-300 ${
            fade ? 'opacity-70 translate-y-0' : 'opacity-0 translate-y-1'
          }`}
        >
          — {quote.author}
        </p>
      </div>
    </div>
  );
};

export default QuotesCard;
