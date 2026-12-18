import Mascot from './shared/Mascot';
import { BADGES } from '../utils/badgeEngine';

export default function CompleteScreen({ gameState, onResetSession }) {
  const totalStars = gameState.worldStars.reduce((sum, s) => sum + (s || 0), 0);
  const unlockedBadges = BADGES.filter((b) => gameState.badges.includes(b.id));

  return (
    <div
      className="certificate-card phase-screen phase-screen--narrow"
      style={{
        margin: '0 auto',
        overflowY: 'auto',
        overflowX: 'hidden',
        justifyContent: 'space-between',
        gap: '12px',
        padding: 'var(--space-md)',
      }}
    >
      <div>
        <div style={{ paddingTop: '6px' }}>
          <Mascot mood="celebrating" />
        </div>

        <h1 className="text-main-heading" style={{
          marginTop: 'var(--space-xs)',
          marginBottom: 'var(--space-xs)',
          color: 'var(--color-gold)',
          textShadow: '0 0 24px rgba(250,204,21,0.35)',
          fontSize: 'clamp(30px, 5vh, 52px)',
        }}>
          Congratulations! 🎉
        </h1>

        <p className="text-learning-objective" style={{
          color: 'var(--color-text-muted)',
          margin: '0 0 var(--space-sm) 0',
          lineHeight: 1.35,
          fontSize: 'clamp(16px, 2.4vh, 24px)',
        }}>
          You completed Grade 2 Mathematics Lesson 5.3:{' '}
          <strong className="text-gold">Regrouping with Hundreds!</strong>
        </p>

        <div className="stats-grid" style={{ marginBottom: 'var(--space-sm)', padding: 'var(--space-sm)' }}>
          <div>
            <span className="text-accent-label" style={{ fontSize: '14px' }}>Total XP</span>
            <div className="text-number" style={{ marginTop: '4px', color: '#ffffff', fontSize: 'clamp(24px, 4vh, 40px)' }}>
              {gameState.xp}
            </div>
          </div>
          <div>
            <span className="text-accent-label" style={{ fontSize: '14px' }}>Stars Earned</span>
            <div className="text-number" style={{ marginTop: '4px', fontSize: 'clamp(24px, 4vh, 40px)' }}>
              ⭐ {totalStars} / 30
            </div>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-learning-objective text-gold" style={{ margin: '0 0 var(--space-xs) 0', fontSize: 'clamp(17px, 2.6vh, 24px)' }}>
          🏆 Badges Earned ({unlockedBadges.length} of {BADGES.length})
        </h3>

        {unlockedBadges.length > 0 ? (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))',
            gap: '8px',
          }}>
            {unlockedBadges.map((badge) => (
              <div
                key={badge.id}
                className="glass-panel"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  padding: '10px',
                  animation: 'popIn 0.3s ease forwards',
                }}
              >
                <span style={{ fontSize: '28px', marginBottom: '4px' }}>{badge.label.split(' ')[0]}</span>
                <span className="text-gold" style={{
                  fontSize: '14px',
                  fontWeight: 900,
                  fontFamily: "'Fredoka One', Nunito, sans-serif",
                  lineHeight: 1.2,
                }}>
                  {badge.label.substring(badge.label.indexOf(' ') + 1)}
                </span>
                <span className="text-body" style={{
                  fontSize: '12px',
                  marginTop: '4px',
                  lineHeight: 1.25,
                }}>
                  {badge.description}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-body" style={{ margin: '8px 0' }}>No badges unlocked this run. Try playing again!</p>
        )}
      </div>

      <div style={{ flexShrink: 0, paddingTop: '4px' }}>
        <button type="button" onClick={onResetSession} className="btn-gold">
          Restart Lesson 🔄
        </button>
      </div>
    </div>
  );
}
