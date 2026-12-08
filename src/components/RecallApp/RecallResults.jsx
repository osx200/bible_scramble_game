import { usePlayer } from '../../context/PlayerContext.jsx'
import { useAppMode } from '../../context/AppModeContext.jsx'
import Button from '../shared/Button.jsx'
import styles from './RecallResults.module.css'
import Stage from '../Stage/Stage.jsx'
import ShareScore from '../ShareScore/ShareScore.jsx'
import { gameKey } from '../../utils/analytics.js'


function getMessage(score, total) {
  const pct = total > 0 ? score / total : 0
  if (score === total) return { text: 'Perfect Score!',       emoji: '🏆' }
  if (pct >= 0.9)      return { text: 'Outstanding!',         emoji: '🌟' }
  if (pct >= 0.75)     return { text: 'Excellent Work!',      emoji: '🎉' }
  if (pct >= 0.5)      return { text: 'Great Effort!',        emoji: '👏' }
  if (pct >= 0.25)     return { text: 'Keep Practicing!',     emoji: '📖' }
  return                      { text: 'Every Book Learned Counts!', emoji: '🌱' }
}

// sections: [{ title, books }]: OT / NT for the whole canon, one per letter
// for the letter challenge
export default function RecallResults({ game, namedBooks, sections, onPlayAgain }) {
  const { setAppMode } = useAppMode()
  const { profile } = usePlayer()
  const namedSet = new Set(namedBooks)
  const total    = sections.reduce((n, s) => n + s.books.length, 0)
  const score    = sections.reduce((n, s) => n + s.books.filter(b => namedSet.has(b.name)).length, 0)
  const pct      = total > 0 ? Math.round((score / total) * 100) : 0
  const msg      = getMessage(score, total)
  const letters  = game === 'letters'
  const isWinner = total > 0 && pct >= 90

  return (
    <Stage art="isaiah">
      <div className={styles.card}>

        {/* ── Score header ── */}
        <div className={styles.scoreHeader}>
          <div className={`${styles.scoreEmoji} ${isWinner ? styles.scoreEmojiWinner : ''}`}>{msg.emoji}</div>
          <div className={`${styles.scoreNum} ${isWinner ? styles.scoreNumWinner : ''}`}>
            {score}<span className={styles.scoreTotal}> / {total}</span>
          </div>
          <div className={styles.scorePct}>{pct}% recalled</div>
          <div className={styles.scoreMsg}>{msg.text}</div>
          <div className={styles.scorePlayer}>Well played, <strong>{profile.name}</strong>!</div>
        </div>

        {/* ── Sections: OT / NT, or one per letter ── */}
        <div className={styles.sections}>
          {sections.map(s => (
            <div key={s.title} className={styles.section}>
              <h2 className={styles.sectionTitle}>
                {letters ? `Starts with ${s.title}` : s.title}
                <span className={styles.sectionCount}>
                  {s.books.filter(b => namedSet.has(b.name)).length}/{s.books.length}
                </span>
              </h2>
              <div className={styles.bookList}>
                {s.books.map(b => (
                  <div
                    key={b.name}
                    className={`${styles.bookItem} ${namedSet.has(b.name) ? styles.bookNamed : styles.bookMissed}`}
                  >
                    <span className={styles.bookIcon}>{namedSet.has(b.name) ? '✓' : '✗'}</span>
                    <span className={styles.bookName}>{b.name}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <ShareScore
          game={letters ? gameKey('recall', 'letters') : gameKey('recall')}
          message={letters
            ? `${profile.name} named ${score} of ${total} books of the Bible in the Letter Challenge on Bible Games (letters ${sections.map(s => s.title).join(', ')}). Can you beat it?`
            : `${profile.name} named ${score} of ${total} books of the Bible in Book Recall on Bible Games. How many can you name?`}
        />

        {/* ── Actions ── */}
        <div className={styles.actions}>
          <Button full size="lg" onClick={onPlayAgain}>Play Again</Button>
          <button className={styles.menuBtn} type="button" onClick={() => setAppMode('scramble')}>
            ← Back to Menu
          </button>
        </div>

      </div>
    </Stage>
  )
}
