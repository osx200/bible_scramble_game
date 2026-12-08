import { useState, useCallback } from 'react'
import { CANONICAL_BOOKS, RECALL_LETTERS, booksForLetter } from '../../data/canonicalBooks.js'
import RecallSetup from './RecallSetup.jsx'
import RecallPlay from './RecallPlay.jsx'
import RecallResults from './RecallResults.jsx'

function shuffled(list) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/**
 * Two games share one flow: 'all' is a single round over the whole canon (or
 * one testament); 'letters' is several short rounds, one per random letter.
 * Each round is a fresh RecallPlay (key = round index).
 */
export default function RecallApp() {
  const [phase,   setPhase]   = useState('setup') // 'setup' | 'play' | 'results'
  const [config,  setConfig]  = useState(null)    // { game, timerDuration, rounds: [{ letter?, targetBooks }] }
  const [round,   setRound]   = useState(0)
  const [named,   setNamed]   = useState([])      // every book named so far, across rounds

  function handleStart(cfg) {
    const rounds = cfg.game === 'letters'
      ? shuffled(RECALL_LETTERS).slice(0, cfg.letterCount)
          .map(letter => ({ letter, targetBooks: booksForLetter(letter) }))
      : [{
          targetBooks: CANONICAL_BOOKS.filter(b =>
            cfg.category === 'all' || b.testament.toLowerCase() === cfg.category),
        }]
    setConfig({ ...cfg, rounds })
    setRound(0)
    setNamed([])
    setPhase('play')
  }

  const handleRoundEnd = useCallback((namedBooks) => {
    setNamed(prev => [...prev, ...namedBooks])
    if (round + 1 < config.rounds.length) setRound(round + 1)
    else setPhase('results')
  }, [round, config])

  function handlePlayAgain() {
    setPhase('setup')
  }

  if (phase === 'play') {
    const current = config.rounds[round]
    const count = config.rounds.length
    const last = round + 1 === count
    return (
      <RecallPlay
        key={round}
        config={{ timerDuration: config.timerDuration, targetBooks: current.targetBooks }}
        letter={current.letter}
        roundLabel={current.letter ? `Letter ${round + 1} of ${count}` : undefined}
        finishLabel={current.letter ? (last ? 'Finish' : 'Next letter') : undefined}
        onFinish={handleRoundEnd}
      />
    )
  }

  if (phase === 'results') {
    const letters = config.game === 'letters'
    const sections = letters
      ? config.rounds.map(r => ({ title: r.letter, books: r.targetBooks }))
      : [
          { title: 'Old Testament', books: config.rounds[0].targetBooks.filter(b => b.testament === 'OT') },
          { title: 'New Testament', books: config.rounds[0].targetBooks.filter(b => b.testament === 'NT') },
        ].filter(s => s.books.length)
    return (
      <RecallResults
        game={config.game}
        namedBooks={named}
        sections={sections}
        onPlayAgain={handlePlayAgain}
      />
    )
  }

  return <RecallSetup onStart={handleStart} />
}
