import { useState, useEffect } from 'react';
import { QUESTION_BANK } from '../../data/questionBank';
import { shuffleArray } from '../../utils/shuffle';
import { calcXP, calcStars } from '../../utils/scoring';
import { checkBadges } from '../../utils/badgeEngine';
import FeedbackOverlay from '../shared/FeedbackOverlay';
import Mascot from '../shared/Mascot';
import { playFeedback, hintNarration } from '../../utils/narration';
import { useAudio } from '../../hooks/useAudio';
import { cleanupAudio } from '../../utils/audioManager';

const WORLDS = [
  { id: 0, name: 'Biscuit Bakery',  icon: '🍪', qRange: 'Add: Regroup Tens' },
  { id: 1, name: 'Double Boost',    icon: '⚡', qRange: 'Add: Double Regroup' },
  { id: 2, name: 'Borrow Bay',      icon: '🌊', qRange: 'Sub: Borrow Hundreds' },
  { id: 3, name: 'Zero Hero',       icon: '🦸', qRange: 'Sub: Double Borrow' },
  { id: 4, name: 'Digit Detective', icon: '🔍', qRange: 'Missing Tens Digits' },
  { id: 5, name: 'Story Market',    icon: '📖', qRange: 'Addition Stories' },
  { id: 6, name: 'Shipping Station', icon: '📦', qRange: 'Subtraction Stories' },
  { id: 7, name: 'Truth Check',     icon: '✅', qRange: 'True or False' },
  { id: 8, name: 'Inverse Lab',     icon: '🔄', qRange: 'Inverse Check' },
  { id: 9, name: 'Master Castle',   icon: '🏰', qRange: 'Choose + or –' },
];

function formatCorrectDisplay(q) {
  if (!q) return '';
  if (q.type === 'true_false') return q.correctAnswer === 1 ? 'True' : 'False';
  if (q.type === 'mixed_challenge' || q.type === 'missing_addend') return q.correctStr;
  return String(q.correctAnswer);
}

function maskTens(num) {
  const h = Math.floor(num / 100);
  const o = num % 10;
  return `${h}[?]${o}`;
}

export default function PlayPhase({ audioEnabled, gameState, setGameState, onCompletePhase }) {
  const { narrate } = useAudio(audioEnabled);

  const [mode, setMode] = useState('map'); // 'map' | 'arena' | 'summary'
  const [activeWorld, setActiveWorld] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQIdx, setCurrentQIdx] = useState(0);
  const [userDigits, setUserDigits] = useState({ h: '', t: '', o: '' });
  const [hintsUsed, setHintsUsed] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [feedbackVisible, setFeedbackVisible] = useState(false);
  const [feedbackCorrect, setFeedbackCorrect] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [correctCount, setCorrectCount] = useState(0);
  const [xpGained, setXpGained] = useState(0);
  const [questionResults, setQuestionResults] = useState([]);

  const currentQuestion = questions[currentQIdx];

  // Narrate question when it loads
  useEffect(() => {
    if (currentQuestion && audioEnabled && mode === 'arena') {
      narrate([{ text: currentQuestion.questionText, style: 'question' }], true, `play-q-${currentQuestion.id}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentQIdx, mode]);

  const enterWorld = (worldId) => {
    cleanupAudio();
    const filtered = QUESTION_BANK.filter((q) => q.world === worldId);
    const selected = shuffleArray(filtered).slice(0, 10).map((q) => {
      if (!q.options || q.options.length <= 2) return q;
      return { ...q, options: shuffleArray(q.options) };
    });
    setQuestions(selected);
    setCurrentQIdx(0);
    setActiveWorld(worldId);
    setCorrectCount(0);
    setXpGained(0);
    setHintsUsed(0);
    setShowHint(false);
    setFeedbackVisible(false);
    setUserDigits({ h: '', t: '', o: '' });
    setQuestionResults([]);
    setTimeout(() => setMode('arena'), 50);
  };

  const handleUseHint = () => {
    if (!currentQuestion) return;
    setShowHint(true);
    setHintsUsed((prev) => prev + 1);
    narrate(hintNarration(hintsUsed + 1), true, `play-hint-${currentQuestion.id}`);
  };

  const handleMCQSubmit = (option) => validateAnswer(option);
  const handleColumnSubmit = () => {
    const ansNum = parseInt(`${userDigits.h || '0'}${userDigits.t || '0'}${userDigits.o || '0'}`, 10);
    validateAnswer(ansNum);
  };

  const validateAnswer = (rawVal) => {
    if (!currentQuestion || feedbackVisible) return;

    let isCorrect = false;
    if (currentQuestion.type === 'true_false') {
      const userNorm = rawVal === 'True' ? 1 : rawVal === 'False' ? 0 : Number(rawVal);
      isCorrect = userNorm === Number(currentQuestion.correctAnswer);
    } else if (currentQuestion.type === 'mixed_challenge' || currentQuestion.type === 'missing_addend') {
      isCorrect = String(rawVal) === String(currentQuestion.correctStr);
    } else {
      isCorrect = Number(rawVal) === Number(currentQuestion.correctAnswer);
    }

    const displayCorrect = formatCorrectDisplay(currentQuestion);

    setQuestionResults((prev) => [
      ...prev,
      {
        idx: currentQIdx,
        questionText: currentQuestion.questionText,
        correctAnswer: displayCorrect,
        userAnswer: rawVal,
        correct: isCorrect,
      },
    ]);

    if (isCorrect) {
      const xp = calcXP(1, hintsUsed, gameState.streak + 1);
      setXpGained((prev) => prev + xp);
      setCorrectCount((prev) => prev + 1);
      const newStreak = gameState.streak + 1;
      const earnedDoubleFirstTry = currentQuestion.regroupType === 'double' && hintsUsed === 0;
      setGameState((prev) => {
        const next = {
          ...prev,
          xp: prev.xp + xp,
          streak: newStreak,
          maxStreak: Math.max(prev.maxStreak, newStreak),
          doubleReGroupFirstTry: prev.doubleReGroupFirstTry || earnedDoubleFirstTry,
        };
        const nb = checkBadges(next);
        if (nb.length) next.badges = [...next.badges, ...nb];
        return next;
      });
      narrate(playFeedback(true, currentQuestion.regroupType === 'double', newStreak >= 5), true, `play-fb-${currentQuestion.id}-ok`);
      setFeedbackCorrect(true);
      setFeedbackMsg(`Correct! The answer is ${displayCorrect}.`);
    } else {
      setGameState((prev) => ({ ...prev, streak: 0 }));
      setFeedbackCorrect(false);
      setFeedbackMsg(`The correct answer is ${displayCorrect}.`);
    }

    setFeedbackVisible(true);
  };

  const handleOverlayContinue = () => {
    cleanupAudio();
    setFeedbackVisible(false);
    setShowHint(false);
    setHintsUsed(0);
    setUserDigits({ h: '', t: '', o: '' });
    setTimeout(() => {
      if (currentQIdx < questions.length - 1) {
        setCurrentQIdx((prev) => prev + 1);
      } else {
        handleFinishWorld();
      }
    }, 50);
  };

  const handleFinishWorld = () => {
    const stars = calcStars(correctCount);
    setGameState((prev) => {
      const updatedScores = [...prev.worldScores];
      updatedScores[activeWorld] = Math.max(updatedScores[activeWorld] ?? 0, correctCount);
      const updatedStars = [...prev.worldStars];
      updatedStars[activeWorld] = Math.max(updatedStars[activeWorld] ?? 0, stars);
      const next = { ...prev, worldScores: updatedScores, worldStars: updatedStars };
      const nb = checkBadges(next);
      if (nb.length) next.badges = [...next.badges, ...nb];
      return next;
    });
    setMode('summary');
  };

  const allWorldsComplete = gameState.worldScores.every((s) => s !== null);

  /* ── WORLD MAP SCREEN ────────────────────────────────────────────── */
  const renderWorldMap = () => {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-start',
        height: '100%',
        width: '100%',
        padding: '8px 12px',
        boxSizing: 'border-box',
        overflowY: 'auto',
        overflowX: 'hidden',
      }}>
        <h3 style={{
          fontFamily: "'Fredoka One', Nunito, sans-serif",
          color: '#ffffff',
          fontSize: 'clamp(22px, 3.8vh, 34px)',
          fontWeight: 900,
          margin: 0,
          textAlign: 'center',
          lineHeight: 1.2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '10px',
          flexShrink: 0,
        }}>
          <span>🎮</span>
          <span>Practice — Choose Your World!</span>
        </h3>

        <p style={{
          fontFamily: "'Nunito', sans-serif",
          color: '#c4b5fd',
          fontSize: 'clamp(13px, 1.8vh, 16px)',
          fontWeight: 700,
          margin: '4px 0 0 0',
          textAlign: 'center',
          flexShrink: 0,
        }}>
          Score 6/10 (1⭐) or more in each world to unlock the next world!
        </p>

        <div className="world-map-grid">
          {WORLDS.map((w) => {
            const isUnlocked = w.id === 0 || (gameState.worldStars[w.id - 1] !== null && gameState.worldStars[w.id - 1] >= 1);
            const bestScore = gameState.worldScores[w.id];
            const stars = gameState.worldStars[w.id] || 0;
            const played = bestScore !== null;

            return (
              <div
                key={w.id}
                style={{
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: isUnlocked ? '12px 8px' : '18px 8px',
                  borderRadius: '20px',
                  backgroundColor: played
                    ? 'rgba(34, 197, 94, 0.14)'
                    : isUnlocked
                      ? 'rgba(236, 72, 153, 0.16)'
                      : 'rgba(255, 255, 255, 0.05)',
                  border: played
                    ? '2px solid rgba(74, 222, 128, 0.7)'
                    : isUnlocked
                      ? '2px solid rgba(244, 114, 182, 0.75)'
                      : '1.5px solid rgba(255, 255, 255, 0.12)',
                  boxShadow: isUnlocked ? '0 0 20px rgba(236, 72, 153, 0.28)' : 'none',
                  boxSizing: 'border-box',
                  minHeight: 'clamp(125px, 19vh, 156px)',
                  backdropFilter: 'blur(10px)',
                  WebkitBackdropFilter: 'blur(10px)',
                  width: '100%',
                  overflow: 'hidden',
                }}
              >
                {!isUnlocked && (
                  <div style={{
                    position: 'absolute',
                    top: '8px',
                    right: '8px',
                    fontSize: '11px',
                    color: 'rgba(255, 255, 255, 0.45)',
                    backgroundColor: 'rgba(255, 255, 255, 0.08)',
                    borderRadius: '50%',
                    width: '22px',
                    height: '22px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                    🔒
                  </div>
                )}

                <div style={{
                  fontSize: isUnlocked ? 'clamp(26px, 3.6vh, 34px)' : 'clamp(22px, 3.2vh, 28px)',
                  marginBottom: '4px',
                  filter: isUnlocked ? 'drop-shadow(0 4px 10px rgba(236,72,153,0.35))' : 'grayscale(0.2) opacity(0.55)',
                  lineHeight: 1,
                }}>
                  {w.icon}
                </div>

                <div style={{
                  fontFamily: "'Fredoka One', Nunito, sans-serif",
                  fontSize: 'clamp(13px, 1.8vh, 16px)',
                  fontWeight: 900,
                  color: isUnlocked ? '#ffffff' : 'rgba(255, 255, 255, 0.55)',
                  textAlign: 'center',
                  lineHeight: 1.2,
                  marginBottom: '2px',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  maxWidth: '100%',
                }}>
                  {w.name}
                </div>

                <div style={{
                  fontFamily: "'Nunito', sans-serif",
                  fontSize: 'clamp(10px, 1.35vh, 12px)',
                  fontWeight: 800,
                  color: isUnlocked ? 'rgba(255, 255, 255, 0.82)' : 'rgba(255, 255, 255, 0.35)',
                  textAlign: 'center',
                  whiteSpace: 'nowrap',
                }}>
                  {w.qRange}
                </div>

                {played && (
                  <div style={{ fontSize: '12px', fontWeight: 900, color: '#facc15', marginTop: '3px' }}>
                    {stars > 0 ? '⭐'.repeat(stars) : '0⭐'} · {bestScore}/10
                  </div>
                )}

                {isUnlocked && (
                  <button
                    type="button"
                    onClick={() => enterWorld(w.id)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '5px',
                      marginTop: '8px',
                      padding: '6px 16px',
                      borderRadius: '50px',
                      background: played
                        ? 'linear-gradient(135deg, #22c55e 0%, #10b981 100%)'
                        : 'linear-gradient(135deg, #ec4899 0%, #f43f5e 100%)',
                      border: 'none',
                      color: '#ffffff',
                      fontFamily: "'Fredoka One', Nunito, sans-serif",
                      fontWeight: 900,
                      fontSize: 'clamp(11px, 1.4vh, 13px)',
                      boxShadow: '0 4px 12px rgba(236, 72, 153, 0.4)',
                      cursor: 'pointer',
                      letterSpacing: '0.04em',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {played ? '↻ REPLAY' : '▶ PRACTICE'}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {allWorldsComplete && (
          <div style={{ textAlign: 'center', marginTop: '14px', paddingBottom: '8px', flexShrink: 0 }}>
            <button
              type="button"
              onClick={onCompletePhase}
              className="btn-gold"
              style={{ padding: '12px 36px', fontSize: '17px', borderRadius: '50px', fontWeight: 900 }}
            >
              Continue to Reflection ➔
            </button>
          </div>
        )}
      </div>
    );
  };

  /* ── PLAY ARENA ────────────────────────────────────────────────── */
  const renderPlayArena = () => {
    if (!currentQuestion) return null;

    const currentWorldObj = WORLDS[activeWorld] || WORLDS[0];
    const isMCQ           = currentQuestion.options && currentQuestion.options.length > 0;
    const isTrueFalse     = currentQuestion.type === 'true_false';
    const isMixed         = currentQuestion.type === 'mixed_challenge';
    const hintText        = hintsUsed <= 1 ? currentQuestion.hint1 : (currentQuestion.hint2 || currentQuestion.hint1);

    const getEquationDisplay = () => {
      if (currentQuestion.type === 'missing_addend') {
        return `${maskTens(currentQuestion.operandA)} + ${maskTens(currentQuestion.operandB)} = ${currentQuestion.correctAnswer}`;
      }
      if (currentQuestion.type === 'true_false' || currentQuestion.type === 'mixed_challenge') {
        return (currentQuestion.showSum || '').replace(/-/g, '−');
      }
      if (currentQuestion.type === 'inverse_check') {
        const diff = currentQuestion.operandA - currentQuestion.operandB;
        return `${diff} + ${currentQuestion.operandB} = ?`;
      }
      if (currentQuestion.visual === 'word') {
        return `${currentQuestion.characterA}'s ${currentQuestion.objectName}`;
      }
      if (currentQuestion.operandA !== undefined && currentQuestion.operandB !== undefined) {
        const opSymbol = currentQuestion.operation === 'sub' ? '−' : '+';
        return `${currentQuestion.operandA} ${opSymbol} ${currentQuestion.operandB}`;
      }
      return 'Solve the problem';
    };

    const getTagLabel = () => {
      if (currentQuestion.type === 'missing_addend') return '? MISSING DIGITS';
      if (currentQuestion.type === 'true_false') return '✓ TRUE OR FALSE';
      if (currentQuestion.type === 'inverse_check') return '🔄 INVERSE CHECK';
      if (currentQuestion.type === 'mixed_challenge') return '⚡ CHOOSE OPERATOR';
      if (currentQuestion.visual === 'word') return '📖 WORD PROBLEM';
      if (currentQuestion.regroupType === 'double') return '⚡ DOUBLE REGROUP';
      if (currentQuestion.operation === 'sub') return '− SUBTRACTION';
      return '+ REGROUPING';
    };

    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-around',
        height: '100%',
        width: '100%',
        padding: '4px var(--space-xs)',
        boxSizing: 'border-box',
        overflowY: 'auto',
        overflowX: 'hidden',
      }}>
        {/* Top Header */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          width: '100%',
          maxWidth: '680px',
          flexShrink: 0,
        }}>
          <div style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            marginBottom: '6px',
          }}>
            <button
              type="button"
              onClick={() => { cleanupAudio(); setMode('map'); }}
              style={{
                position: 'absolute',
                left: 0,
                padding: '6px 14px',
                borderRadius: '50px',
                backgroundColor: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                color: '#ffffff',
                fontFamily: "'Fredoka One', Nunito, sans-serif",
                fontSize: '13px',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              ◀ Map
            </button>

            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 22px',
              borderRadius: '50px',
              background: 'linear-gradient(135deg, #ec4899 0%, #f43f5e 100%)',
              color: '#ffffff',
              fontFamily: "'Fredoka One', Nunito, sans-serif",
              fontSize: '14px',
              fontWeight: 900,
              boxShadow: '0 4px 14px rgba(236,72,153,0.45)',
            }}>
              <span>{currentWorldObj.icon}</span>
              <span>{currentWorldObj.name}</span>
            </div>
          </div>

          {/* Dynamic Stats row */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            width: '100%',
            padding: '0 8px',
            margin: '4px 0 6px 0',
            fontFamily: "'Fredoka One', Nunito, sans-serif",
            fontSize: '15px',
            fontWeight: 900,
            color: '#ffffff',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ color: '#4ade80' }}>✅</span>
              <span>{correctCount} / {questions.length}</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#facc15' }}>
              <span>⚡</span>
              <span>+{xpGained} XP</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ color: '#f97316' }}>🔥</span>
              <span>{gameState.streak}x</span>
            </div>
          </div>

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            width: '100%',
            padding: '0 4px',
            color: '#94a3b8',
            fontFamily: "'Fredoka One', Nunito, sans-serif",
            fontSize: '12px',
            fontWeight: 800,
            marginBottom: '4px',
          }}>
            <span>Question {currentQIdx + 1}/{questions.length}</span>
            <span>{Math.round((currentQIdx / questions.length) * 100)}%</span>
          </div>

          <div style={{
            width: '100%',
            height: '6px',
            backgroundColor: 'rgba(255, 255, 255, 0.12)',
            borderRadius: '10px',
            overflow: 'hidden',
          }}>
            <div style={{
              height: '100%',
              width: `${(currentQIdx / questions.length) * 100}%`,
              background: 'linear-gradient(90deg, #a855f7 0%, #ec4899 100%)',
              borderRadius: '10px',
              transition: 'width 0.3s ease',
            }} />
          </div>
        </div>

        {/* Main Question Card */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          width: '100%',
          maxWidth: '680px',
          backgroundColor: 'rgba(30, 20, 60, 0.45)',
          border: '1.5px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '24px',
          padding: 'clamp(16px, 2.3vh, 26px)',
          gap: 'clamp(12px, 2vh, 22px)',
          boxSizing: 'border-box',
          boxShadow: '0 12px 40px rgba(0, 0, 0, 0.35)',
          flexShrink: 0,
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            flexWrap: 'wrap',
            gap: '8px',
          }}>
            <div style={{
              background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)',
              color: '#0f172a',
              fontFamily: "'Fredoka One', Nunito, sans-serif",
              fontWeight: 900,
              fontSize: 'clamp(11px, 1.5vh, 13px)',
              padding: '6px 14px',
              borderRadius: '50px',
              letterSpacing: '0.04em',
              boxShadow: '0 4px 12px rgba(245,158,11,0.35)',
              whiteSpace: 'nowrap',
            }}>
              {getTagLabel()}
            </div>

            <div style={{
              backgroundColor: 'rgba(15, 23, 42, 0.75)',
              border: '2px solid #06b6d4',
              borderRadius: '20px',
              padding: '10px 28px',
              boxShadow: '0 0 24px rgba(6, 182, 212, 0.35)',
              textAlign: 'center',
            }}>
              <span style={{
                fontFamily: "'Fredoka One', Nunito, sans-serif",
                fontSize: 'clamp(20px, 3.2vh, 30px)',
                fontWeight: 900,
                color: '#38bdf8',
                letterSpacing: '0.03em',
              }}>
                {getEquationDisplay()}
              </span>
            </div>
          </div>

          <p style={{
            fontFamily: "'Fredoka One', Nunito, sans-serif",
            fontSize: 'clamp(14px, 2.2vh, 18px)',
            fontWeight: 800,
            color: '#ffffff',
            margin: 0,
            textAlign: 'center',
            lineHeight: 1.38,
            opacity: 0.95,
          }}>
            {currentQuestion.questionText}
          </p>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '12px',
            width: '100%',
            maxWidth: '540px',
          }}>
            {isTrueFalse ? (
              ['True', 'False'].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleMCQSubmit(opt)}
                  style={{
                    padding: '14px',
                    borderRadius: '16px',
                    backgroundColor: opt === 'True' ? 'rgba(34,197,94,0.18)' : 'rgba(239,68,68,0.18)',
                    border: `2px solid ${opt === 'True' ? 'rgba(74,222,128,0.5)' : 'rgba(248,113,113,0.5)'}`,
                    color: '#ffffff',
                    fontFamily: "'Fredoka One', Nunito, sans-serif",
                    fontSize: 'clamp(16px, 2.2vh, 20px)',
                    fontWeight: 900,
                    cursor: 'pointer',
                  }}
                >
                  {opt === 'True' ? '✅ True' : '❌ False'}
                </button>
              ))
            ) : isMixed ? (
              ['+', '–'].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleMCQSubmit(opt)}
                  style={{
                    padding: '14px',
                    borderRadius: '16px',
                    backgroundColor: 'rgba(35, 25, 75, 0.6)',
                    border: '1.5px solid rgba(255, 255, 255, 0.12)',
                    color: '#ffffff',
                    fontFamily: "'Fredoka One', Nunito, sans-serif",
                    fontSize: 'clamp(24px, 3.5vh, 32px)',
                    fontWeight: 900,
                    cursor: 'pointer',
                  }}
                >
                  {opt}
                </button>
              ))
            ) : isMCQ ? (
              currentQuestion.options.map((option, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleMCQSubmit(option)}
                  style={{
                    padding: 'clamp(12px, 1.8vh, 16px) 10px',
                    borderRadius: '16px',
                    backgroundColor: 'rgba(35, 25, 75, 0.6)',
                    border: '1.5px solid rgba(255, 255, 255, 0.12)',
                    color: '#ffffff',
                    fontFamily: "'Fredoka One', Nunito, sans-serif",
                    fontSize: 'clamp(15px, 2.2vh, 19px)',
                    fontWeight: 900,
                    textAlign: 'center',
                    cursor: 'pointer',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(236, 72, 153, 0.2)';
                    e.currentTarget.style.borderColor = 'rgba(244, 114, 182, 0.6)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(35, 25, 75, 0.6)';
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.12)';
                  }}
                >
                  {option}
                </button>
              ))
            ) : (
              <div style={{ gridColumn: 'span 2', textAlign: 'center' }}>
                <button type="button" onClick={handleColumnSubmit} className="btn-gold" style={{ padding: '10px 28px', fontSize: '15px' }}>
                  Submit Answer ✓
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Hint button */}
        <div style={{ textAlign: 'center', flexShrink: 0 }}>
          <button
            type="button"
            onClick={handleUseHint}
            style={{
              backgroundColor: 'rgba(99,102,241,0.22)',
              border: '2px solid rgba(99,102,241,0.5)',
              color: '#c7d2fe',
              padding: '8px 22px',
              borderRadius: '50px',
              fontWeight: 900,
              cursor: 'pointer',
              fontSize: 'clamp(14px, 2vh, 16px)',
              fontFamily: "'Fredoka One', Nunito, sans-serif",
            }}
          >
            💡 Hint
          </button>
          {showHint && (
            <div style={{
              backgroundColor: 'rgba(250,204,21,0.15)',
              borderLeft: '4px solid #fbbf24',
              borderRadius: '14px',
              padding: '10px 18px',
              maxWidth: '520px',
              margin: '8px auto 0',
              fontSize: 'clamp(14px, 2vh, 16px)',
              color: '#ffffff',
              fontWeight: 800,
              lineHeight: 1.4,
              textAlign: 'left',
            }}>
              <strong style={{ color: '#fbbf24', fontFamily: "'Fredoka One'" }}>Hint: </strong>{hintText}
            </div>
          )}
        </div>

        <FeedbackOverlay
          visible={feedbackVisible}
          isCorrect={feedbackCorrect}
          message={feedbackMsg}
          explanation={!feedbackCorrect ? currentQuestion.explanation : ''}
          onContinue={handleOverlayContinue}
        />
      </div>
    );
  };

  /* ── WORLD SUMMARY ──────────────────────────────────────────────── */
  const renderWorldSummary = () => {
    const starsEarned = calcStars(correctCount);
    return (
      <div style={{ textAlign: 'center', padding: '8px', display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between', overflowY: 'auto' }}>
        <div>
          <Mascot mood={starsEarned >= 1 ? 'celebrating' : 'thinking'} />
          <h3 style={{ fontFamily: "'Fredoka One', Nunito, sans-serif", color: '#fff', fontSize: 'var(--fs-section-heading)', margin: '6px 0 4px' }}>
            World Complete!
          </h3>
          <p style={{ fontSize: 'var(--fs-important-numbers)', color: 'var(--color-simulate)', fontWeight: 900, margin: '0 0 4px', fontFamily: "'Fredoka One', Nunito, sans-serif" }}>
            {correctCount} / {questions.length}
          </p>
          <div style={{ fontSize: 'clamp(28px,4.5vh,42px)', margin: '4px 0' }}>
            {starsEarned >= 1 ? '⭐'.repeat(starsEarned) : '😢 Try for 6+ to unlock the next world!'}
          </div>
        </div>

        {/* Scrollable per-question results */}
        <div style={{ maxWidth: '520px', width: '100%', margin: '6px auto 12px', textAlign: 'left', maxHeight: 'clamp(150px, 30vh, 250px)', overflowY: 'auto', paddingRight: '4px' }}>
          {questionResults.map((r, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '5px 8px', borderRadius: '8px', marginBottom: '4px', backgroundColor: r.correct ? 'rgba(34,197,94,0.12)' : 'rgba(239,68,68,0.12)', fontSize: '12px', fontWeight: 700 }}>
              <span>{r.correct ? '✅' : '❌'}</span>
              <span style={{ flex: 1, color: '#cbd5e1', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                Q{r.idx + 1}: {r.questionText}
              </span>
              <span style={{ color: r.correct ? '#4ade80' : '#f87171', whiteSpace: 'nowrap' }}>
                ✓ {r.correctAnswer}
              </span>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap', flexShrink: 0 }}>
          <button type="button" onClick={() => { cleanupAudio(); setMode('map'); }} className="btn-secondary" style={{ padding: '10px 22px', fontSize: '15px' }}>
            ➔ Adventure Map
          </button>
          <button type="button" onClick={() => enterWorld(activeWorld)} className="btn-gold" style={{ padding: '10px 22px', fontSize: '15px' }}>
            Retry 🔄
          </button>
        </div>
      </div>
    );
  };

  if (mode === 'map') {
    return (
      <div style={{
        width: '100%',
        maxWidth: '1180px',
        height: '100%',
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        boxSizing: 'border-box',
        overflow: 'hidden',
      }}>
        {renderWorldMap()}
      </div>
    );
  }

  if (mode === 'arena') {
    return (
      <div style={{
        width: '100%',
        maxWidth: '850px',
        height: '100%',
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        boxSizing: 'border-box',
        overflow: 'hidden',
      }}>
        {renderPlayArena()}
      </div>
    );
  }

  return (
    <div className="glass-card phase-screen phase-screen--narrow" style={{ width: '100%' }}>
      <div className="phase-band phase-band--play" style={{ flexShrink: 0 }} />
      {renderWorldSummary()}
    </div>
  );
}
