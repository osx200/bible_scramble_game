import { useState } from 'react'
import { useAppMode } from '../../context/AppModeContext.jsx'
import { SetupScreen, Field, Segmented, ChoiceCards } from '../Setup/Setup.jsx'
import Stage from '../Stage/Stage.jsx'

const GAMES = [
  { value: 'all',     title: 'All the books',    desc: 'Name every book of the Bible you can remember' },
  { value: 'letters', title: 'Letter challenge', desc: 'Name the books that start with each letter' },
]
const TIMERS = [[60, '1 min'], [120, '2 min'], [180, '3 min'], [300, '5 min']]
const CATEGORIES = [['all', 'All 66'], ['ot', 'Old Testament'], ['nt', 'New Testament']]
const CATEGORY_SUMMARY = { all: 'All 66 books', ot: 'Old Testament (39)', nt: 'New Testament (27)' }
const LETTER_COUNTS = [[3, '3'], [5, '5'], [8, '8']]
const LETTER_TIMERS = [[30, '30s'], [45, '45s'], [60, '60s']]

export default function RecallSetup({ onStart }) {
  const { setAppMode } = useAppMode()
  const [game, setGame] = useState('all')
  const [timer, setTimer] = useState(180)
  const [category, setCategory] = useState('all')
  const [letterCount, setLetterCount] = useState(5)
  const [letterTimer, setLetterTimer] = useState(45)

  const letters = game === 'letters'
  const summary = letters
    ? `Letter challenge · ${letterCount} letters · ${letterTimer}s each`
    : `${CATEGORY_SUMMARY[category]} · ${TIMERS.find(([v]) => v === timer)[1]}`

  function start() {
    onStart(letters
      ? { game, letterCount, timerDuration: letterTimer }
      : { game, category, timerDuration: timer })
  }

  return (
    <Stage art="isaiah">
      <SetupScreen
        title="Book Recall"
        subtitle="How many books of the Bible can you name from memory? Type them or say them out loud."
        onBack={() => setAppMode('scramble')}
        summary={summary}
        onStart={start}
      >
        <Field label="Game">
          <ChoiceCards label="Game" options={GAMES} value={game} onChange={setGame} />
        </Field>
        {letters ? (
          <>
            <Field label="Letters">
              <Segmented label="Letters" options={LETTER_COUNTS} value={letterCount} onChange={setLetterCount} />
            </Field>
            <Field label="Time per letter">
              <Segmented label="Time per letter" options={LETTER_TIMERS} value={letterTimer} onChange={setLetterTimer} />
            </Field>
          </>
        ) : (
          <>
            <Field label="Books to name">
              <Segmented label="Books to name" options={CATEGORIES} value={category} onChange={setCategory} />
            </Field>
            <Field label="Time limit">
              <Segmented label="Time limit" options={TIMERS} value={timer} onChange={setTimer} />
            </Field>
          </>
        )}
      </SetupScreen>
    </Stage>
  )
}
