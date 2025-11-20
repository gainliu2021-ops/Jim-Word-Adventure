import React, { useState, useEffect, useRef } from 'react';
import { GameMode, GameState, QuizQuestion, UserProfile, Badge, Sticker } from './types';
import { generateGameContent } from './services/geminiService';
import { audioService } from './services/audioService';
import { Button } from './components/Button';
import { ConfettiTrigger } from './components/Confetti';
import { Star, Trophy, Type as TypeIcon, BookOpen, ArrowLeftRight, Crown, Zap, Check, X, Sparkles, Puzzle, CheckCircle2, Store, ArrowLeft, Package, Lock } from 'lucide-react';

// --- Assets / Constants ---
const COLORS = {
  success: '#58cc02',
  successDark: '#46a302',
  error: '#ff4b4b',
  errorDark: '#ea2b2b',
  primary: '#1cb0f6',
  neutral: '#e5e5e5',
  text: '#4b4b4b'
};

// Full Glossary from user
const BUILT_IN_GLOSSARY = [
  "Mystery", "Mysterious", "Visitor", "Astronomer", "Strange", "Object", "Asteroid", "Cucumber", "Speed", "Direction",
  "Interstellar", "Afar", "Simple", "Perhaps", "Far-off", "Increase", "Pass", "Therefore", "Suggest", "Theory",
  "Technology", "Professor", "Spaceship", "Explore", "Possibility", "Consider", "Continue", "Study", "Information",
  "Likely", "Disappear", "Island", "Greedy", "Earthquake", "Wave", "Strike", "Finally", "Explorer", "Report", "Remains",
  "Realize", "Structure", "Natural", "Author", "Similar", "Desert", "Purpose", "Solid", "Evidence", "Discover",
  "Slightly", "Surface", "Due to", "Crack", "Beneath", "Exist", "Mission", "Drill", "Exactly", "Contestant", "Limit",
  "Involve", "Various", "Offer", "According to", "Legend", "Tradition", "Immigrant", "Argue", "Work out", "Current",
  "Champion", "Record", "Unhealthy", "Athlete", "Experience", "Dish", "Contain", "Breathe", "Keep fit", "Painful",
  "Flu", "Barely", "To be honest", "Notice", "Tastebuds", "Senses", "Create", "As a result", "Dessert", "Develop",
  "Future", "Recreate", "Discovery", "Tomb", "Peer", "Moment", "Archeologist", "Bury", "History", "Amazing",
  "Decide", "Qualified", "Apply", "Grant", "Reply", "Excavation", "Career", "Actually", "Goal", "Stress", "Follow",
  "Challenge", "Overcome", "Give up", "Focus on", "Photographer", "Image", "Photography", "Magazine", "Lead",
  "Enough", "Spend", "Several", "The Web", "Free", "Cost", "Advice", "Passionate", "Project", "Situation",
  "Thoughtfully", "Curious", "Recipient", "Frightening", "Investigate", "Wreck", "Coast", "Iceberg", "Passenger",
  "Lifeboat", "Item", "Reminder", "Death", "Submarine", "Return", "Condition", "Crewmember", "Descent", "Expedition",
  "Battery", "Damaged", "Explode", "Supply", "Hanger", "Crane", "Totally", "Accidentally", "Wire", "Complete",
  "Terrifying", "Pilot", "Wreckage", "Metal", "Suitcase"
];

const AVAILABLE_BADGES: Badge[] = [
  { id: 'novice', name: 'Junior', icon: '🌱', description: 'Play 1 game', condition: (p) => p.gamesPlayed >= 1 },
  { id: 'speller', name: 'Wizard', icon: '🧙‍♂️', description: 'Level 2', condition: (p) => p.level >= 2 },
  { id: 'pro', name: 'Star', icon: '🌟', description: '500 XP', condition: (p) => p.xp >= 500 },
  { id: 'master', name: 'King', icon: '👑', description: 'Level 5', condition: (p) => p.level >= 5 },
];

// Sticker Collection Data
const STICKER_COLLECTION: Sticker[] = [
  { id: 'cat_astro', icon: '🐱‍🚀', name: 'Astro Cat', rarity: 'legendary' },
  { id: 'dog_detective', icon: '🕵️‍♂️🐶', name: 'Detective Dog', rarity: 'epic' },
  { id: 'dino_rex', icon: '🦖', name: 'T-Rex', rarity: 'rare' },
  { id: 'robot_beep', icon: '🤖', name: 'Beep Boop', rarity: 'common' },
  { id: 'alien_zog', icon: '👽', name: 'Zog', rarity: 'rare' },
  { id: 'rocket_ship', icon: '🚀', name: 'Speedy', rarity: 'common' },
  { id: 'pizza_slice', icon: '🍕', name: 'Yummy', rarity: 'common' },
  { id: 'rainbow', icon: '🌈', name: 'Sky Arch', rarity: 'rare' },
  { id: 'unicorn', icon: '🦄', name: 'Sparkles', rarity: 'epic' },
  { id: 'sloth', icon: '🦥', name: 'Zzz...', rarity: 'common' },
  { id: 'dragon', icon: '🐉', name: 'Fierce', rarity: 'legendary' },
  { id: 'ghost', icon: '👻', name: 'Boo!', rarity: 'common' },
];

const PACK_COST = 50;

// --- Sub-Components ---

const Mascot: React.FC<{ mood: 'happy' | 'sad' | 'neutral' | 'thinking' }> = ({ mood }) => {
  // Colors and Animations Configuration
  const config = {
    happy: { color: '#58cc02', anim: 'animate-mascot-happy' },
    sad: { color: '#ff4b4b', anim: 'animate-mascot-sad' },
    thinking: { color: '#1cb0f6', anim: 'animate-mascot-thinking' },
    neutral: { color: '#1cb0f6', anim: 'animate-float' }
  };
  
  const { color, anim } = config[mood];

  return (
    <div className={`w-28 h-28 mx-auto relative transition-all duration-300 ${anim}`}>
      <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-xl overflow-visible">
        {/* Legs */}
         <path d="M35 80 L35 92" stroke={color} strokeWidth="8" strokeLinecap="round" />
         <path d="M65 80 L65 92" stroke={color} strokeWidth="8" strokeLinecap="round" />

        {/* Body */}
        <rect x="20" y="20" width="60" height="60" rx="18" fill={color} className="transition-colors duration-300"/>
        
        {/* Arms (Dynamic based on mood) */}
        {mood === 'happy' && (
          <>
             <path d="M20 50 L5 25" stroke={color} strokeWidth="8" strokeLinecap="round" />
             <path d="M80 50 L95 25" stroke={color} strokeWidth="8" strokeLinecap="round" />
          </>
        )}
        {mood === 'sad' && (
          <>
             <path d="M20 50 L10 75" stroke={color} strokeWidth="8" strokeLinecap="round" />
             <path d="M80 50 L90 75" stroke={color} strokeWidth="8" strokeLinecap="round" />
          </>
        )}
        {(mood === 'neutral' || mood === 'thinking') && (
           <>
             <path d="M20 50 L15 65" stroke={color} strokeWidth="8" strokeLinecap="round" />
             <path d="M80 50 L85 65" stroke={color} strokeWidth="8" strokeLinecap="round" />
           </>
        )}

        {/* Ears */}
        <circle cx="20" cy="25" r="12" fill={color} />
        <circle cx="80" cy="25" r="12" fill={color} />
        
        {/* Face Container */}
        <g fill="white" className="transition-all duration-300">
          
          {/* Eyes */}
          <g className={mood !== 'sad' ? "animate-blink" : ""}>
            {mood === 'sad' ? (
               // X eyes for sad/error
              <>
                <path d="M28 40 L42 50 M42 40 L28 50" stroke="white" strokeWidth="4" strokeLinecap="round" />
                <path d="M58 40 L72 50 M72 40 L58 50" stroke="white" strokeWidth="4" strokeLinecap="round" />
              </>
            ) : (
              // Normal cute eyes
              <>
                <circle cx="35" cy="45" r="10" fill="white" />
                <circle cx="65" cy="45" r="10" fill="white" />
                <circle cx="35" cy="45" r="5" fill="black" />
                <circle cx="65" cy="45" r="5" fill="black" />
                
                {/* Sparkle in eyes */}
                <circle cx="38" cy="42" r="2" fill="white" />
                <circle cx="68" cy="42" r="2" fill="white" />
              </>
            )}
          </g>

          {/* Eyebrows for thinking */}
          {mood === 'thinking' && (
             <>
               <path d="M28 32 Q35 28 42 32" stroke="rgba(0,0,0,0.2)" strokeWidth="3" fill="none" strokeLinecap="round" />
               <path d="M58 30 Q65 25 72 30" stroke="rgba(0,0,0,0.2)" strokeWidth="3" fill="none" strokeLinecap="round" />
             </>
          )}

          {/* Mouth Expressions */}
          {mood === 'happy' && (
            <path d="M35 65 Q50 80 65 65" fill="white" stroke="white" strokeWidth="2" strokeLinecap="round" /> 
          )}

          {mood === 'sad' && (
            <path d="M40 75 Q50 65 60 75" stroke="white" strokeWidth="4" fill="none" strokeLinecap="round" />
          )}
          
          {(mood === 'neutral' || mood === 'thinking') && (
             <path d="M42 70 Q50 75 58 70" stroke="white" strokeWidth="4" fill="none" strokeLinecap="round" />
          )}

        </g>
      </svg>
    </div>
  );
};

const ProgressBar: React.FC<{ current: number; total: number }> = ({ current, total }) => {
  const percentage = Math.min(100, Math.max(0, ((current) / total) * 100));
  return (
    <div className="h-4 w-full bg-gray-200 rounded-full overflow-hidden">
      <div 
        className="h-full bg-[#58cc02] transition-all duration-500 ease-out relative"
        style={{ width: `${percentage}%` }}
      >
        <div className="absolute top-1 right-2 w-4 h-1 bg-white/30 rounded-full"></div>
      </div>
    </div>
  );
};

// --- Main App ---

const App: React.FC = () => {
  // --- State ---
  const [userProfile, setUserProfile] = useState<UserProfile>({
    username: 'Learner',
    xp: 0,
    level: 1,
    gamesPlayed: 0,
    badges: [],
    starCoins: 100, // Start with some currency for fun
    unlockedStickers: ['robot_beep']
  });
  
  const [gameState, setGameState] = useState<GameState>({
    status: 'IDLE',
    score: 0,
    streak: 0,
    totalQuestions: 0,
    currentQuestionIndex: 0,
    questions: [],
    earnedBadges: [],
    earnedCoins: 0
  });

  const [selectedGameMode, setSelectedGameMode] = useState<GameMode>(GameMode.DEFINITION);
  
  // Game Interaction State
  const [selectedOption, setSelectedOption] = useState<string | null>(null); // Standard Choice
  
  // Letter Blocks State
  const [scrambledLetters, setScrambledLetters] = useState<{id:number, char:string}[]>([]);
  const [selectedLetters, setSelectedLetters] = useState<{id:number, char:string}[]>([]);
  
  const [hasChecked, setHasChecked] = useState(false); // Has the user pressed "Check"?
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null); // Result of the check
  
  // Shop State
  const [packOpening, setPackOpening] = useState(false);
  const [newSticker, setNewSticker] = useState<Sticker | null>(null);

  // --- Effects ---
  useEffect(() => {
    const saved = localStorage.getItem('wordwhiz_profile');
    if (saved) setUserProfile(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem('wordwhiz_profile', JSON.stringify(userProfile));
  }, [userProfile]);

  // Setup Letter Blocks when question changes
  useEffect(() => {
    if (gameState.status === 'PLAYING' && selectedGameMode === GameMode.LETTER_BLOCKS) {
       const currentQ = gameState.questions[gameState.currentQuestionIndex];
       if (currentQ) {
          const chars = currentQ.correctAnswer.toUpperCase().split('').map((char, idx) => ({
             id: idx,
             char
          }));
          // Shuffle
          setScrambledLetters([...chars].sort(() => Math.random() - 0.5));
          setSelectedLetters([]);
       }
    }
  }, [gameState.currentQuestionIndex, gameState.status, selectedGameMode]);

  // --- Helpers ---
  const speakWord = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.8;
      utterance.lang = 'en-US';
      window.speechSynthesis.speak(utterance);
    }
  };

  const checkBadges = (currentProfile: UserProfile): string[] => {
    const newBadges: string[] = [];
    AVAILABLE_BADGES.forEach(badge => {
      if (!currentProfile.badges.includes(badge.id) && badge.condition(currentProfile)) {
        newBadges.push(badge.id);
      }
    });
    return newBadges;
  };

  const getMascotMood = () => {
    if (hasChecked) {
      return isCorrect ? 'happy' : 'sad';
    }
    if (selectedGameMode === GameMode.LETTER_BLOCKS) {
        return selectedLetters.length > 0 ? 'neutral' : 'thinking';
    }
    return selectedOption ? 'neutral' : 'thinking';
  };

  // --- Handlers ---
  const handleStartGame = async (mode: GameMode) => {
    audioService.play('click');
    setGameState(prev => ({ ...prev, status: 'LOADING' }));
    setSelectedGameMode(mode);
    
    try {
      const shuffled = [...BUILT_IN_GLOSSARY].sort(() => 0.5 - Math.random());
      const selectedBatch = shuffled.slice(0, 5);

      const questions = await generateGameContent(selectedBatch, mode);

      setGameState({
        status: 'PLAYING',
        score: 0,
        streak: 0,
        totalQuestions: questions.length,
        currentQuestionIndex: 0,
        questions: questions,
        earnedBadges: [],
        earnedCoins: 0
      });
      // Reset Round State
      setSelectedOption(null);
      setHasChecked(false);
      setIsCorrect(null);

    } catch (error) {
      console.error(error);
      audioService.play('wrong');
      setGameState(prev => ({ ...prev, status: 'IDLE' }));
    }
  };

  const handleOptionSelect = (option: string) => {
    if (hasChecked) return;
    audioService.play('click');
    setSelectedOption(option);
  };
  
  const handleLetterClick = (item: {id:number, char:string}, isRemoving: boolean) => {
      if (hasChecked) return;
      audioService.play('click');
      
      if (isRemoving) {
          // Remove from selected, add back to scrambled pool (visually, logic handled by filtering)
          setSelectedLetters(prev => prev.filter(l => l.id !== item.id));
          setScrambledLetters(prev => [...prev, item]);
      } else {
          // Move from scrambled to selected
          setScrambledLetters(prev => prev.filter(l => l.id !== item.id));
          setSelectedLetters(prev => [...prev, item]);
      }
  };

  const handleCheck = () => {
    if (hasChecked) return;
    
    const currentQ = gameState.questions[gameState.currentQuestionIndex];
    let isAnsCorrect = false;

    if (selectedGameMode === GameMode.LETTER_BLOCKS) {
       const formedWord = selectedLetters.map(l => l.char).join('');
       isAnsCorrect = formedWord.toUpperCase() === currentQ.correctAnswer.toUpperCase();
    } else {
       // For True/False and others
       if (!selectedOption) return;
       isAnsCorrect = selectedOption.toLowerCase() === currentQ.correctAnswer.toLowerCase();
    }

    setIsCorrect(isAnsCorrect);
    setHasChecked(true);

    if (isAnsCorrect) {
      audioService.play('correct');
      // If answer is "True" or "False", say it, otherwise say the word
      const toSpeak = (currentQ.type === GameMode.TRUE_FALSE) 
                      ? currentQ.correctAnswer 
                      : currentQ.correctAnswer;
      speakWord(toSpeak);
      
      setGameState(prev => ({
        ...prev,
        score: prev.score + 10 + prev.streak,
        streak: prev.streak + 1,
        earnedCoins: prev.earnedCoins + 2 // 2 coins per correct answer
      }));
    } else {
      audioService.play('wrong');
      setGameState(prev => ({ ...prev, streak: 0 }));
    }
  };

  const handleContinue = async () => {
    audioService.play('click');
    const nextIndex = gameState.currentQuestionIndex + 1;

    if (nextIndex >= gameState.questions.length) {
       // Finish Game
       audioService.play('fanfare');
       const bonusCoins = 10;
       const totalCoins = gameState.earnedCoins + bonusCoins;
       
       const newXP = userProfile.xp + gameState.score;
       const newLevel = Math.floor(newXP / 100) + 1;
       
       const updatedProfile = {
         ...userProfile,
         xp: newXP,
         level: newLevel,
         gamesPlayed: userProfile.gamesPlayed + 1,
         starCoins: userProfile.starCoins + totalCoins
       };
       
       const earned = checkBadges(updatedProfile);
       if (earned.length > 0) audioService.play('unlock');

       updatedProfile.badges = [...updatedProfile.badges, ...earned];
       
       setUserProfile(updatedProfile);
       setGameState(prev => ({ ...prev, status: 'RESULT', earnedBadges: earned, earnedCoins: totalCoins }));
    } else {
      // Next Question
      setHasChecked(false);
      setIsCorrect(null);
      setSelectedOption(null);
      setGameState(prev => ({ ...prev, currentQuestionIndex: nextIndex }));
    }
  };

  // --- Shop Handlers ---
  const handleBuyPack = () => {
    if (userProfile.starCoins < PACK_COST) {
        audioService.play('wrong');
        return;
    }
    
    audioService.play('click');
    // Deduct coins
    const newCoins = userProfile.starCoins - PACK_COST;
    setUserProfile(prev => ({ ...prev, starCoins: newCoins }));
    
    setPackOpening(true);
    
    // Wait for animation then reveal
    setTimeout(() => {
        audioService.play('fanfare');
        // Simple weighted random (weighted towards common, but generous)
        const r = Math.random();
        let pool = STICKER_COLLECTION.filter(s => s.rarity === 'common');
        if (r > 0.5) pool = STICKER_COLLECTION.filter(s => s.rarity === 'rare');
        if (r > 0.8) pool = STICKER_COLLECTION.filter(s => s.rarity === 'epic');
        if (r > 0.95) pool = STICKER_COLLECTION.filter(s => s.rarity === 'legendary');
        
        // Fallback safety
        if (pool.length === 0) pool = STICKER_COLLECTION;
        
        const sticker = pool[Math.floor(Math.random() * pool.length)];
        setNewSticker(sticker);
        setPackOpening(false);
        
        // Add to collection if unique
        if (!userProfile.unlockedStickers.includes(sticker.id)) {
            setUserProfile(prev => ({
                ...prev,
                unlockedStickers: [...prev.unlockedStickers, sticker.id]
            }));
        }
    }, 2000);
  };

  const closeStickerReveal = () => {
      setNewSticker(null);
  };

  // --- Renders ---

  const renderShop = () => {
    return (
        <div className="flex flex-col h-screen bg-white overflow-hidden">
            {/* Header */}
            <div className="p-4 flex items-center justify-between border-b border-slate-100">
                 <button onClick={() => setGameState(prev => ({...prev, status: 'IDLE'}))} className="p-2 rounded-xl hover:bg-slate-100">
                     <ArrowLeft className="w-6 h-6 text-slate-500" />
                 </button>
                 <h1 className="text-xl font-bold text-slate-700">Sticker Shop</h1>
                 <div className="flex items-center gap-1 bg-amber-100 px-3 py-1 rounded-full">
                     <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                     <span className="font-bold text-amber-600">{userProfile.starCoins}</span>
                 </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 pb-32">
                {/* Buy Section */}
                <div className="bg-gradient-to-b from-sky-50 to-white p-8 rounded-3xl border-4 border-sky-100 text-center mb-8 relative overflow-hidden">
                    <div className="relative z-10">
                         <h2 className="text-2xl font-black text-sky-500 mb-2">Mystery Pack</h2>
                         <p className="text-slate-500 font-bold mb-6">Get a random sticker!</p>
                         <Package className={`w-32 h-32 mx-auto text-sky-400 mb-6 ${packOpening ? 'animate-shake' : 'animate-bounce'}`} strokeWidth={1.5} />
                         
                         <Button 
                            onClick={handleBuyPack} 
                            disabled={packOpening || userProfile.starCoins < PACK_COST}
                            fullWidth
                            variant={userProfile.starCoins >= PACK_COST ? "primary" : "locked"}
                         >
                            {packOpening ? "OPENING..." : `OPEN FOR ${PACK_COST} COINS`}
                         </Button>
                    </div>
                </div>

                {/* Collection Grid */}
                <h3 className="text-lg font-bold text-slate-700 mb-4">My Collection ({userProfile.unlockedStickers.length}/{STICKER_COLLECTION.length})</h3>
                <div className="grid grid-cols-3 gap-3">
                    {STICKER_COLLECTION.map(sticker => {
                        const isUnlocked = userProfile.unlockedStickers.includes(sticker.id);
                        const bgColors = {
                            common: 'bg-slate-100',
                            rare: 'bg-blue-100 border-blue-200',
                            epic: 'bg-purple-100 border-purple-200',
                            legendary: 'bg-yellow-100 border-yellow-200'
                        };
                        
                        return (
                            <div key={sticker.id} className={`aspect-square rounded-2xl flex flex-col items-center justify-center p-2 border-2 ${isUnlocked ? (bgColors[sticker.rarity] || 'bg-slate-100') : 'bg-slate-50 border-slate-100'}`}>
                                {isUnlocked ? (
                                    <>
                                        <span className="text-4xl mb-1 drop-shadow-sm filter">{sticker.icon}</span>
                                        <span className="text-[10px] font-bold uppercase opacity-50">{sticker.name}</span>
                                    </>
                                ) : (
                                    <Lock className="w-6 h-6 text-slate-200" />
                                )}
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* Reveal Modal */}
            {newSticker && (
                <div className="absolute inset-0 bg-black/80 z-50 flex items-center justify-center p-6 animate-fade-in-up">
                    <ConfettiTrigger />
                    <div className="bg-white w-full max-w-sm rounded-3xl p-8 text-center relative overflow-hidden">
                         <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-yellow-200 via-white to-white opacity-50 animate-pulse"></div>
                         <div className="relative z-10">
                             <h2 className="text-2xl font-black text-amber-500 mb-4">NEW STICKER!</h2>
                             <div className="text-8xl mb-4 animate-pop">{newSticker.icon}</div>
                             <div className="text-2xl font-bold text-slate-700 mb-2">{newSticker.name}</div>
                             <div className={`inline-block px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest mb-8
                                ${newSticker.rarity === 'legendary' ? 'bg-yellow-100 text-yellow-600' : 
                                  newSticker.rarity === 'epic' ? 'bg-purple-100 text-purple-600' :
                                  newSticker.rarity === 'rare' ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-500'
                                }`}>
                                {newSticker.rarity}
                             </div>
                             <Button fullWidth onClick={closeStickerReveal} variant="success">AWESOME!</Button>
                         </div>
                    </div>
                </div>
            )}
        </div>
    );
  };

  const renderHome = () => {
    const UnitCard = ({ mode, title, sub, color, icon: Icon }: any) => (
        <div onClick={() => handleStartGame(mode)} className="cursor-pointer transform transition-transform active:scale-95 mb-6 relative group">
            <div className={`absolute inset-0 ${color.replace('bg-', 'bg-opacity-30 bg-')} rounded-2xl transform translate-y-2`}></div>
            <div className={`relative ${color} p-4 rounded-2xl border-b-4 border-black/10 flex items-center gap-4`}>
                <div className="bg-white/20 p-3 rounded-xl">
                    <Icon className="w-8 h-8 text-white" />
                </div>
                <div className="flex-1">
                    <h3 className="text-xl font-bold text-white">{title}</h3>
                    <p className="text-white/80 text-sm font-semibold">{sub}</p>
                </div>
                <div className="bg-white text-sm font-bold px-3 py-1 rounded-lg text-slate-700 shadow-sm">
                    START
                </div>
            </div>
        </div>
    );

    return (
      <div className="max-w-md mx-auto bg-white min-h-screen relative overflow-hidden">
         {/* Background Pattern */}
         <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{
             backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
         }}></div>

         {/* Top Stats Bar */}
         <div className="sticky top-0 bg-white/90 backdrop-blur-sm z-10 border-b border-slate-100 p-4 flex justify-between items-center shadow-sm">
             <div className="flex items-center gap-2">
                 <div className="w-8 h-6 bg-none rounded border-2 border-slate-200 relative overflow-hidden">
                     <div className="bg-[#58cc02] h-full w-full flex items-center justify-center text-[10px] text-white font-bold">EN</div>
                 </div>
             </div>
             <div className="flex gap-4">
                 <div className="flex items-center gap-1">
                     <Crown className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                     <span className="font-bold text-yellow-500">{userProfile.level}</span>
                 </div>
                 <div className="flex items-center gap-1">
                     <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                     <span className="font-bold text-amber-500">{userProfile.starCoins}</span>
                 </div>
             </div>
         </div>

         <div className="p-6 pt-8 relative z-0 pb-24">
             {/* Welcome Header */}
             <div className="text-center mb-8 animate-fade-in-up">
                <h1 className="text-3xl font-black text-[#58cc02] tracking-tight drop-shadow-sm" style={{ textShadow: '2px 2px 0px #e5e5e5' }}>
                    Jim's Word
                </h1>
                <h2 className="text-2xl font-bold text-[#1cb0f6]">Adventure</h2>
             </div>

             {/* Mascot with Speech Bubble */}
             <div className="flex items-center justify-center gap-4 mb-8">
                 <div className="relative animate-bounce">
                    <Mascot mood="happy" />
                 </div>
                 <div className="bg-white border-2 border-slate-200 p-3 rounded-2xl rounded-tl-none shadow-sm relative max-w-[150px]">
                     <p className="text-sm font-bold text-slate-600 leading-tight">Let's earn some coins and collect stickers!</p>
                     <div className="absolute top-4 -left-[8px] w-3 h-3 bg-white border-b-2 border-l-2 border-slate-200 transform rotate-45"></div>
                 </div>
             </div>
             
             <div className="mt-8 flex flex-col gap-2 relative">
                 {/* The "Path" Line */}
                 <div className="absolute left-8 top-6 bottom-6 w-4 bg-slate-100 -z-10 rounded-full border-2 border-dashed border-slate-200"></div>

                 <UnitCard 
                    mode={GameMode.DEFINITION} 
                    title="Unit 1" 
                    sub="Word Meanings" 
                    color="bg-[#58cc02]" 
                    icon={BookOpen} 
                />
                <UnitCard 
                    mode={GameMode.FILL_BLANK} 
                    title="Unit 2" 
                    sub="Complete Sentences" 
                    color="bg-[#ce82ff]" 
                    icon={TypeIcon} 
                />
                <UnitCard 
                    mode={GameMode.LETTER_BLOCKS} 
                    title="Unit 3" 
                    sub="Word Scramble" 
                    color="bg-[#1cb0f6]" 
                    icon={Puzzle} 
                />
                <UnitCard 
                    mode={GameMode.TRUE_FALSE} 
                    title="Unit 4" 
                    sub="True or False?" 
                    color="bg-[#ff9600]" 
                    icon={CheckCircle2} 
                />
                <UnitCard 
                    mode={GameMode.SYNONYM_ANTONYM} 
                    title="Unit 5" 
                    sub="Opposites & Alike" 
                    color="bg-[#ff4b4b]" 
                    icon={ArrowLeftRight} 
                />
             </div>
             
             <div className="mt-12 text-center">
                 <div className="inline-flex items-center gap-2 bg-slate-100 px-4 py-2 rounded-full">
                    <Sparkles className="w-4 h-4 text-yellow-500" />
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Powered by Gemini AI</span>
                 </div>
             </div>
         </div>

         {/* Floating Shop Button */}
         <div className="fixed bottom-6 right-6 z-50">
             <button 
                onClick={() => setGameState(prev => ({...prev, status: 'SHOP'}))}
                className="bg-amber-400 w-16 h-16 rounded-full border-4 border-white shadow-xl flex items-center justify-center hover:scale-110 transition-transform animate-pop"
             >
                 <Store className="w-8 h-8 text-white" />
                 <div className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full border-2 border-white">
                     NEW
                 </div>
             </button>
         </div>
      </div>
    );
  };

  const renderGame = () => {
    const currentQ = gameState.questions[gameState.currentQuestionIndex];
    const mood = getMascotMood();
    const isScramble = currentQ.type === GameMode.LETTER_BLOCKS;
    const isTrueFalse = currentQ.type === GameMode.TRUE_FALSE;

    // Title logic
    let title = "Select the correct answer";
    if (isScramble) title = "Tap letters to form the word";
    if (isTrueFalse) title = "Is this definition correct?";
    if (currentQ.type === GameMode.FILL_BLANK) title = "Complete the sentence";

    return (
      <div className="flex flex-col h-screen max-h-screen bg-white overflow-hidden">
        {/* Top Bar */}
        <div className="flex items-center gap-4 p-4 pt-6">
           <X onClick={() => setGameState(p => ({...p, status: 'IDLE'}))} className="w-6 h-6 text-slate-400 cursor-pointer hover:text-slate-600" />
           <div className="flex-1">
             <ProgressBar current={gameState.currentQuestionIndex} total={gameState.totalQuestions} />
           </div>
           <div className="flex items-center gap-1">
               <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
               <span className="font-bold text-amber-500">{gameState.earnedCoins + userProfile.starCoins}</span>
           </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 pb-32">
             <div className="max-w-md mx-auto">
                <h2 className="text-2xl font-bold text-slate-700 mb-6">{title}</h2>

                {/* Character + Speech Bubble */}
                <div className="flex gap-4 mb-8 items-end">
                    <Mascot mood={mood} />
                    <div className="border-2 border-slate-200 p-4 rounded-2xl rounded-bl-none relative bg-white w-full bubble-speech">
                        {/* Special Display for True/False mode */}
                        {isTrueFalse && currentQ.displayedWord ? (
                             <div>
                                 <div className="text-sm text-slate-400 font-bold uppercase mb-1">Word</div>
                                 <div className="text-2xl font-black text-[#1cb0f6] mb-3">{currentQ.displayedWord}</div>
                                 <div className="text-sm text-slate-400 font-bold uppercase mb-1">Definition</div>
                                 <div className="text-lg text-slate-700 font-medium leading-tight">"{currentQ.questionText}"</div>
                             </div>
                        ) : (
                             <p className="text-lg text-slate-700 font-medium leading-tight">
                                {currentQ.questionText}
                             </p>
                        )}
                        <div className="absolute -bottom-[2px] -left-[2px] w-4 h-4 bg-white border-b-2 border-l-2 border-slate-200 transform rotate-45 translate-y-1/2 -translate-x-1/2"></div>
                    </div>
                </div>

                {/* --- SCRAMBLE MODE UI --- */}
                {isScramble && (
                   <div className="flex flex-col items-center gap-8">
                       {/* Target Slots */}
                       <div className="flex flex-wrap justify-center gap-2 min-h-[60px]">
                          {currentQ.correctAnswer.split('').map((_, idx) => {
                              const placed = selectedLetters[idx];
                              return (
                                  <button
                                    key={idx}
                                    onClick={() => placed ? handleLetterClick(placed, true) : null}
                                    className={`w-12 h-14 rounded-lg border-2 border-b-4 flex items-center justify-center text-xl font-bold transition-all
                                        ${placed 
                                            ? 'bg-white border-[#e5e5e5] text-[#4b4b4b] cursor-pointer hover:bg-red-50' 
                                            : 'bg-slate-100 border-slate-200 border-dashed text-transparent'
                                        }`}
                                  >
                                      {placed ? placed.char : '_'}
                                  </button>
                              )
                          })}
                       </div>

                       {/* Letter Bank */}
                       <div className="flex flex-wrap justify-center gap-2">
                           {scrambledLetters.map((item) => (
                               <button
                                  key={item.id}
                                  onClick={() => handleLetterClick(item, false)}
                                  className="w-12 h-14 bg-white border-2 border-[#e5e5e5] border-b-4 rounded-lg text-xl font-bold text-[#1cb0f6] active:scale-95 active:border-b-0 active:translate-y-1 transition-all shadow-sm"
                               >
                                   {item.char}
                               </button>
                           ))}
                       </div>
                   </div>
                )}
                
                {/* --- TRUE/FALSE MODE UI --- */}
                {isTrueFalse && (
                    <div className="grid grid-cols-2 gap-4 mt-8">
                         <button 
                            onClick={() => handleOptionSelect("False")}
                            disabled={hasChecked}
                            className={`p-6 rounded-2xl border-2 border-b-4 flex flex-col items-center justify-center gap-2 transition-all active:scale-95
                                ${selectedOption === "False" 
                                    ? 'bg-red-100 border-[#ff4b4b] text-[#ff4b4b]' 
                                    : 'bg-white border-slate-200 text-slate-400 hover:bg-slate-50'}
                            `}
                         >
                             <X className="w-12 h-12" />
                             <span className="font-black text-lg uppercase">False</span>
                         </button>

                         <button 
                            onClick={() => handleOptionSelect("True")}
                            disabled={hasChecked}
                            className={`p-6 rounded-2xl border-2 border-b-4 flex flex-col items-center justify-center gap-2 transition-all active:scale-95
                                ${selectedOption === "True" 
                                    ? 'bg-green-100 border-[#58cc02] text-[#58cc02]' 
                                    : 'bg-white border-slate-200 text-slate-400 hover:bg-slate-50'}
                            `}
                         >
                             <Check className="w-12 h-12" />
                             <span className="font-black text-lg uppercase">True</span>
                         </button>
                    </div>
                )}

                {/* --- STANDARD BUTTON UI (Definition, Fill Blank, Synonym) --- */}
                {!isScramble && !isTrueFalse && (
                    <div className="grid grid-cols-1 gap-3">
                        {currentQ.options.map((opt, idx) => {
                            const isSelected = selectedOption === opt;
                            const isCorrectOption = opt === currentQ.correctAnswer;
                            
                            let cardStyle = "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"; 
                            
                            if (isSelected && !hasChecked) {
                                cardStyle = "border-[#1cb0f6] bg-sky-50 text-[#1cb0f6]";
                            } else if (hasChecked) {
                                if (isCorrectOption) {
                                    cardStyle = "border-[#58cc02] bg-[#dffeb6] text-[#58cc02]";
                                } else if (isSelected && !isCorrect) {
                                    cardStyle = "border-[#ff4b4b] bg-[#ffdfe0] text-[#ff4b4b]";
                                } else {
                                    cardStyle = "border-slate-200 opacity-50";
                                }
                            }

                            return (
                                <button
                                    key={idx}
                                    onClick={() => handleOptionSelect(opt)}
                                    disabled={hasChecked}
                                    className={`
                                        w-full p-4 rounded-xl border-2 border-b-4 font-bold text-lg text-left
                                        transition-all active:scale-[0.99]
                                        ${cardStyle}
                                    `}
                                >
                                    <div className="flex items-center justify-between">
                                       <span>{opt}</span>
                                       <span className="text-xs border border-current px-2 rounded opacity-50">{idx + 1}</span>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                )}
             </div>
        </div>

        {/* Footer Area */}
        <div className={`p-4 border-t-2 border-slate-100 bg-white safe-area-pb z-20 transition-colors duration-300 ${
            hasChecked ? (isCorrect ? "bg-[#d7ffb8] border-transparent" : "bg-[#ffdfe0] border-transparent") : ""
        }`}>
            <div className="max-w-md mx-auto flex justify-between items-center">
                {hasChecked && (
                    <div className="flex items-center gap-3 animate-slide-in-right">
                        <div className={`p-2 rounded-full ${isCorrect ? 'bg-[#58cc02]' : 'bg-[#ff4b4b]'}`}>
                            {isCorrect ? <Check className="w-6 h-6 text-white" /> : <X className="w-6 h-6 text-white" />}
                        </div>
                        <div>
                            <div className={`font-bold text-xl ${isCorrect ? 'text-[#58cc02]' : 'text-[#ff4b4b]'}`}>
                                {isCorrect ? "Excellent!" : "Correct Answer:"}
                            </div>
                            {!isCorrect && <div className="text-[#ff4b4b] text-sm font-bold">{currentQ.correctAnswer}</div>}
                        </div>
                    </div>
                )}

                <div className={hasChecked ? "ml-auto" : "w-full"}>
                    {!hasChecked ? (
                        <Button 
                            fullWidth 
                            onClick={handleCheck} 
                            disabled={
                                isScramble 
                                  ? selectedLetters.length !== currentQ.correctAnswer.length
                                  : !selectedOption
                            } 
                            variant={
                                (isScramble ? selectedLetters.length === currentQ.correctAnswer.length : selectedOption) 
                                ? "success" : "locked"
                            }
                        >
                            CHECK
                        </Button>
                    ) : (
                        <Button 
                            onClick={handleContinue} 
                            variant={isCorrect ? "success" : "danger"}
                            className="animate-pop min-w-[150px]"
                        >
                            CONTINUE
                        </Button>
                    )}
                </div>
            </div>
        </div>
      </div>
    );
  };

  const renderResult = () => (
      <div className="flex flex-col items-center justify-center h-screen bg-white p-6 animate-fade-in-up">
          <ConfettiTrigger />
          <div className="w-full max-w-sm text-center">
              <div className="relative mb-8">
                  <div className="absolute inset-0 bg-yellow-200 rounded-full filter blur-xl opacity-50 animate-pulse"></div>
                  <Trophy className="w-40 h-40 text-yellow-400 mx-auto relative z-10 drop-shadow-md" />
              </div>
              
              <h1 className="text-4xl font-extrabold text-yellow-500 mb-2">Lesson Complete!</h1>
              
              <div className="grid grid-cols-2 gap-4 my-8">
                  <div className="bg-yellow-50 border-2 border-yellow-400 rounded-2xl p-4 flex flex-col items-center">
                      <span className="text-yellow-600 font-bold uppercase text-xs">Total Coins</span>
                      <div className="flex items-center gap-2">
                          <Star className="w-6 h-6 text-amber-500 fill-amber-500" />
                          <span className="text-3xl font-black text-yellow-500">+{gameState.earnedCoins}</span>
                      </div>
                  </div>
                  <div className="bg-[#1cb0f6]/10 border-2 border-[#1cb0f6] rounded-2xl p-4 flex flex-col items-center">
                      <span className="text-[#1cb0f6] font-bold uppercase text-xs">Accuracy</span>
                      <span className="text-3xl font-black text-[#1cb0f6]">{Math.round((gameState.score / (gameState.totalQuestions * 15)) * 100)}%</span>
                  </div>
              </div>
              
              <div className="mb-8 bg-amber-50 p-4 rounded-2xl text-slate-500 text-sm">
                  Visit the <strong>Sticker Shop</strong> to spend your coins!
              </div>

              <Button fullWidth size="lg" onClick={() => setGameState(p => ({...p, status: 'IDLE'}))}>
                  CONTINUE
              </Button>
          </div>
      </div>
  );

  if (gameState.status === 'LOADING') {
      return (
          <div className="h-screen flex flex-col items-center justify-center bg-white">
              <Mascot mood="thinking" />
              <h2 className="mt-8 text-xl font-bold text-slate-400 animate-pulse">Generating Lesson...</h2>
          </div>
      );
  }

  if (gameState.status === 'SHOP') return renderShop();
  if (gameState.status === 'RESULT') return renderResult();
  if (gameState.status === 'PLAYING') return renderGame();

  return renderHome();
};

export default App;