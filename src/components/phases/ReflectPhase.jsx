import { useMemo, useState } from 'react';
import { usePageNarration } from '../../hooks/useAudio';
import { reflectNarration } from '../../utils/narration';
import { cleanupAudio } from '../../utils/audioManager';
import { BADGES } from '../../utils/badgeEngine';
import Mascot from '../shared/Mascot';

export default function ReflectPhase({ audioEnabled, onComplete, gameState }) {
  const [reflectionText, setReflectionText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const segments = useMemo(() => reflectNarration(), []);

  usePageNarration(audioEnabled, 'reflect-prompt', segments);

  const handleSubmit = () => {
    if (reflectionText.trim().length < 10) {
      setErrorMsg('Please write at least 10 characters so Leo can understand!');
    } else {
      setErrorMsg('');
      cleanupAudio();
      setTimeout(() => onComplete(reflectionText), 50);
    }
  };

  const worldNames = [
    'Biscuit Bakery (Add Tens)', 'Double Boost (Add Double)', 'Borrow Bay (Sub Hundreds)',
    'Zero Hero (Sub Double)', 'Digit Detective (Missing)', 'Story Market (Add)',
    'Shipping Station (Sub)', 'Truth Check (T/F)', 'Inverse Lab', 'Master Castle (+/−)',
  ];
  const totalXP = gameState?.xp ?? 0;
  const totalStars = (gameState?.worldStars ?? []).reduce((s, v) => s + (v || 0), 0);
  const maxStreak = gameState?.maxStreak ?? 0;
  const badges = gameState?.badges ?? [];
  const worldStars = gameState?.worldStars ?? Array(10).fill(null);
  const worldScores = gameState?.worldScores ?? Array(10).fill(null);

  return (
    <div
      className="glass-card glass-card--interactive phase-screen"
      style={{
        maxWidth: '920px',
        padding: 'var(--space-sm) var(--space-md)',
        overflowY: 'auto',
        overflowX: 'hidden',
        gap: '8px',
        justifyContent: 'space-between',
      }}
    >
      <div>
        <div className="phase-band phase-band--reflect" style={{ marginBottom: 'var(--space-xs)' }} />

        <h2 className="text-section-heading" style={{ marginBottom: 'var(--space-xs)', textAlign: 'center', fontSize: 'clamp(26px, 4.2vh, 42px)', fontWeight: 900, color: '#ffffff' }}>
          🏆 Reflect &amp; Scoreboard
        </h2>

        {/* ── SCOREBOARD ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '8px' }}>
          {[
            { icon: '✨', label: 'Total XP', value: totalXP, color: '#facc15' },
            { icon: '⭐', label: 'Stars', value: `${totalStars} / 30`, color: '#fbbf24' },
            { icon: '🔥', label: 'Best Streak', value: maxStreak, color: '#fb923c' },
          ].map((s) => (
            <div key={s.label} style={{ background: 'rgba(255,255,255,0.08)', border: '1.5px solid rgba(255,255,255,0.18)', borderRadius: '16px', padding: '8px', textAlign: 'center' }}>
              <div style={{ fontSize: '22px' }}>{s.icon}</div>
              <div style={{ fontFamily: "'Fredoka One', Nunito, sans-serif", fontSize: 'clamp(18px, 2.8vh, 28px)', fontWeight: 900, color: s.color, lineHeight: 1 }}>{s.value}</div>
              <div style={{ fontSize: 'clamp(11px, 1.5vh, 14px)', color: '#e2e8f0', fontWeight: 900 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* World scores */}
        <div style={{ marginBottom: '6px' }}>
          <h4 style={{ fontFamily: "'Fredoka One', Nunito, sans-serif", color: '#facc15', fontSize: 'clamp(12px, 1.7vh, 15px)', letterSpacing: '0.08em', textTransform: 'uppercase', margin: '0 0 6px' }}>
            World Results
          </h4>
          <div className="reflect-world-grid">
            {worldNames.map((name, i) => {
              const stars = worldStars[i] || 0;
              const score = worldScores[i];
              const played = score !== null;
              return (
                <div
                  key={i}
                  title={name}
                  style={{
                    background: played ? 'rgba(74,222,128,0.18)' : 'rgba(255,255,255,0.06)',
                    border: `1.5px solid ${played ? 'rgba(74,222,128,0.45)' : 'rgba(255,255,255,0.12)'}`,
                    borderRadius: '12px',
                    padding: '6px 2px',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontFamily: "'Fredoka One', Nunito, sans-serif", fontWeight: 900, color: played ? '#4ade80' : '#cbd5e1', fontSize: 'clamp(11px, 1.5vh, 14px)', lineHeight: 1 }}>W{i + 1}</div>
                  <div style={{ fontSize: 'clamp(11px, 1.5vh, 14px)', margin: '3px 0' }}>{played ? ('⭐'.repeat(stars) || '0⭐') : '—'}</div>
                  {played && <div style={{ color: '#ffffff', fontSize: '11px', fontWeight: 900 }}>{score}/10</div>}
                </div>
              );
            })}
          </div>
        </div>

        {/* Badges */}
        {badges.length > 0 && (
          <div style={{ marginBottom: '6px' }}>
            <h4 style={{ fontFamily: "'Fredoka One', Nunito, sans-serif", color: '#facc15', fontSize: '13px', letterSpacing: '0.08em', textTransform: 'uppercase', margin: '0 0 4px' }}>
              Badges Earned
            </h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', justifyContent: 'center' }}>
              {badges.map((bid) => {
                const badgeObj = BADGES.find((b) => b.id === bid);
                return (
                  <div key={bid} style={{ background: 'rgba(250,204,21,0.18)', border: '1.5px solid rgba(250,204,21,0.4)', borderRadius: '20px', padding: '4px 12px', fontSize: '12px', fontWeight: 900, color: '#facc15', fontFamily: "'Fredoka One', Nunito, sans-serif" }}>
                    {badgeObj ? badgeObj.label : `🏅 ${bid}`}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Divider */}
      <div style={{ height: '1.5px', background: 'rgba(255,255,255,0.15)', margin: '2px 0', flexShrink: 0 }} />

      {/* Reflection prompt */}
      <div style={{ display: 'flex', gap: 'var(--space-sm)', alignItems: 'center', flexShrink: 0 }}>
        <div style={{ flexShrink: 0 }}>
          <Mascot mood="curious" />
        </div>

        <div style={{ flex: 1 }}>
          <p style={{
            fontFamily: "'Fredoka One', Nunito, sans-serif",
            fontSize: 'clamp(15px, 2.1vh, 19px)',
            fontWeight: 900,
            color: '#ffffff',
            margin: '0 0 6px',
            lineHeight: 1.35,
          }}>
            What did you learn about regrouping? Explain it to Leo with an example!
          </p>

          <div className="glass-panel glass-panel--inset" style={{ padding: '10px 14px' }}>
            <textarea
              value={reflectionText}
              onChange={(e) => { setReflectionText(e.target.value); if (e.target.value.trim().length >= 10) setErrorMsg(''); }}
              placeholder="Dear Leo, regrouping is when we..."
              style={{ width: '100%', height: '64px', border: 'none', outline: 'none', resize: 'none', backgroundColor: 'transparent', fontFamily: "'Nunito', sans-serif", fontSize: 'clamp(14px, 2vh, 17px)', fontWeight: 900, color: '#ffffff', lineHeight: 1.4, boxSizing: 'border-box' }}
            />
            <div style={{ textAlign: 'right', fontSize: '12px', color: '#cbd5e1', fontWeight: 800 }}>
              {reflectionText.trim().length} / 10 min chars
            </div>
          </div>

          {errorMsg && (
            <p style={{ color: '#f87171', fontSize: '13px', fontWeight: 900, margin: '4px 0 0' }}>
              ⚠️ {errorMsg}
            </p>
          )}
        </div>
      </div>

      <div style={{ textAlign: 'center', marginTop: '4px', flexShrink: 0 }}>
        <button type="button" onClick={handleSubmit} className="btn-gold" style={{ padding: '12px 38px', fontSize: 'clamp(16px, 2.3vh, 20px)', fontWeight: 900 }}>
          Complete Lesson! 🎉
        </button>
      </div>
    </div>
  );
}
