import { useState } from 'react';
import ColumnLayout from '../../shared/ColumnLayout';
import { useAudio } from '../../../hooks/useAudio';
import { playFeedback } from '../../../utils/narration';

const PROBLEMS = [
  {
    id: 1,
    type: 'add',
    opA: 472,
    opB: 258,
    ans: 730,
    checkType: 'sub',
    checkOpA: 730,
    checkOpB: 258,
    checkAns: 472,
    prompt: 'Check your addition (472 + 258 = 730) using subtraction! What should 730 – 258 equal?',
  },
  {
    id: 2,
    type: 'sub',
    opA: 825,
    opB: 476,
    ans: 349,
    checkType: 'add',
    checkOpA: 349,
    checkOpB: 476,
    checkAns: 825,
    prompt: 'Check your subtraction (825 – 476 = 349) using addition! What should 349 + 476 equal?',
  },
  {
    id: 3,
    type: 'add',
    opA: 364,
    opB: 275,
    ans: 639,
    checkType: 'sub',
    checkOpA: 639,
    checkOpB: 275,
    checkAns: 364,
    prompt: 'Check your addition (364 + 275 = 639) using subtraction! What should 639 – 275 equal?',
  },
];

export default function InverseStation({ audioEnabled, onCompleteStation }) {
  const { narrate } = useAudio(audioEnabled);

  const [currentIdx, setCurrentIdx] = useState(0);
  const problem = PROBLEMS[currentIdx];

  const [inputValue, setInputValue] = useState('');
  const [feedback, setFeedback] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = () => {
    if (!inputValue.trim()) {
      setFeedback('Please type your answer first!');
      return;
    }
    const val = parseInt(inputValue, 10);
    const expected = problem.checkAns;

    if (val === expected) {
      setIsSuccess(true);
      setFeedback(`Perfect! The inverse operation holds true: ${problem.checkOpA} ${problem.checkType === 'add' ? '+' : '–'} ${problem.checkOpB} = ${problem.checkAns}!`);
      narrate(playFeedback(true), true, `inverse-station-done-p${currentIdx}`);
    } else {
      setFeedback('Not quite. If the first equation is right, the inverse operation gives back the starting number!');
    }
  };

  const handleNext = () => {
    if (currentIdx < PROBLEMS.length - 1) {
      setCurrentIdx((prev) => prev + 1);
      setInputValue('');
      setFeedback('');
      setIsSuccess(false);
    } else {
      onCompleteStation();
    }
  };

  return (
    <div style={{ padding: '4px 0', display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between', boxSizing: 'border-box', overflowY: 'auto' }}>
      <div>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '8px',
        }}>
          <h3 style={{ margin: 0, color: '#ffffff', fontFamily: "'Fredoka One', Nunito, sans-serif", fontSize: 'clamp(16px, 2.5vh, 22px)' }}>
            Station C: Algorithm &amp; Inverse Check
          </h3>
          <span style={{ fontWeight: 'bold', color: '#94a3b8', fontSize: 'clamp(11px, 1.6vh, 14px)' }}>
            Problem {currentIdx + 1} of {PROBLEMS.length}
          </span>
        </div>

        <p style={{
          fontSize: 'clamp(14px, 2vh, 17px)',
          fontWeight: 900,
          color: '#ffffff',
          backgroundColor: 'rgba(255, 255, 255, 0.05)',
          border: '1.5px solid rgba(255, 255, 255, 0.12)',
          padding: '10px 14px',
          borderRadius: '12px',
          lineHeight: '1.35',
          margin: '0 0 8px 0',
        }}>
          {problem.prompt}
        </p>

        <div style={{
          display: 'flex',
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: '16px',
          justifyContent: 'center',
          alignItems: 'center',
          margin: '4px 0',
        }}>
          {/* Left Side: Solved Primary */}
          <div style={{ textAlign: 'center' }}>
            <h4 style={{ margin: '0 0 2px 0', color: '#60a5fa', fontFamily: "'Fredoka One', Nunito, sans-serif", fontSize: '13px' }}>Primary Sum</h4>
            <ColumnLayout
              operandA={problem.opA}
              operandB={problem.opB}
              mode={problem.type}
              showAnswer={true}
              answer={problem.ans}
              missingDigits={{ h: false, t: false, o: false }}
            />
          </div>

          <div style={{ fontSize: 'clamp(20px, 3vh, 30px)', filter: 'drop-shadow(0 0 8px rgba(255,255,255,0.15))' }}>🔄</div>

          {/* Right Side: Inverse Check */}
          <div style={{ textAlign: 'center' }}>
            <h4 style={{ margin: '0 0 2px 0', color: 'var(--color-wonder)', fontFamily: "'Fredoka One', Nunito, sans-serif", fontSize: '13px' }}>Inverse Check</h4>
            <ColumnLayout
              operandA={problem.checkOpA}
              operandB={problem.checkOpB}
              mode={problem.checkType}
              showAnswer={isSuccess}
              answer={problem.checkAns}
              userDigits={{
                h: isSuccess ? '' : '?',
                t: isSuccess ? '' : '?',
                o: isSuccess ? '' : '?',
              }}
              missingDigits={{ h: false, t: false, o: false }}
            />
          </div>
        </div>
      </div>

      <div style={{
        width: '100%',
        maxWidth: '420px',
        margin: '6px auto 0',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        alignItems: 'center',
      }}>
        <div style={{ display: 'flex', gap: '8px', width: '100%', maxWidth: '280px' }}>
          <input
            type="text"
            pattern="[0-9]*"
            inputMode="numeric"
            maxLength={3}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value.replace(/[^0-9]/g, ''))}
            disabled={isSuccess}
            placeholder="Check answer"
            style={{
              flex: 1,
              padding: '8px',
              fontSize: '15px',
              fontWeight: 'bold',
              borderRadius: '8px',
              border: '1.5px solid rgba(255, 255, 255, 0.15)',
              backgroundColor: 'rgba(0, 0, 0, 0.3)',
              color: '#ffffff',
              outline: 'none',
              textAlign: 'center',
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !isSuccess) handleSubmit();
            }}
          />
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSuccess}
            className="btn-gold"
            style={{
              padding: '8px 16px',
              fontSize: '13px',
            }}
          >
            Check
          </button>
        </div>

        {feedback && (
          <div style={{
            backgroundColor: isSuccess ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
            border: `1px solid ${isSuccess ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
            color: isSuccess ? '#34d399' : '#f87171',
            padding: '8px 12px',
            borderRadius: '10px',
            width: '100%',
            boxSizing: 'border-box',
            textAlign: 'center',
            fontSize: '13px',
            fontWeight: 'bold',
          }}>
            {feedback}
          </div>
        )}

        {isSuccess && (
          <button
            type="button"
            onClick={handleNext}
            className="btn-gold"
            style={{
              padding: '10px 24px',
              fontSize: '14px',
              alignSelf: 'flex-end',
            }}
          >
            {currentIdx < PROBLEMS.length - 1 ? 'Next Problem ➔' : 'Complete Station C! 🎉'}
          </button>
        )}
      </div>
    </div>
  );
}
