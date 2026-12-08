// Book Recall race for multiplayer. Two games (settings.recallGame):
//   'all'     one long round in which every player (or every team, sharing
//             one list) names as many books of the Bible as they can
//   'letters' the Letter challenge: several short rounds, one random letter
//             each, naming the books that start with it (1 Samuel counts for S)
// Unlike the other modes a player answers many times, so rooms.js runs a
// `multi` mode through its own path (recallAnswer) instead of judge().
//
// Scoring is 1 point per book, added the moment a book is accepted; ties go
// to whoever reached the count first. Typed names use the same forgiving
// matcher as solo Recall (src/data/canonicalBooks.js), so a typo counts the
// same way online as on one device.
import { CANONICAL_BOOKS, RECALL_LETTERS, booksForLetter, matchBookNameForgiving } from '../../../src/data/canonicalBooks.js'

export const RECALL_SECONDS = [60, 120, 180, 300]
export const LETTER_SECONDS = [30, 45, 60]
export const LETTER_ROUNDS = [3, 5, 8]

const TESTAMENT_LABEL = { all: 'All 66 books', OT: 'Old Testament', NT: 'New Testament' }

function shuffled(list) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export const recall = {
  id: 'recall',
  label: 'Book Recall',
  multi: true,

  /** The canon or one testament (one round), or one round per random letter */
  prepare(settings) {
    if (settings.recallGame === 'letters') {
      return shuffled(RECALL_LETTERS).slice(0, settings.rounds)
        .map((letter) => ({ targets: booksForLetter(letter).map((b) => b.name), letter }))
    }
    const targets = CANONICAL_BOOKS
      .filter((b) => settings.category === 'all' || b.testament === settings.category)
      .map((b) => b.name)
    return [{ targets, testament: settings.category }]
  },

  /** The target list is the public canon, not a secret: only players' lists are private */
  publicRound(r) {
    if (r.letter) return { kind: 'recall', targets: r.targets, letter: r.letter, label: `Starts with ${r.letter}` }
    return { kind: 'recall', targets: r.targets, testament: r.testament, label: TESTAMENT_LABEL[r.testament] }
  },

  /**
   * One typed or spoken name → { name } for a book that counts, or { error }.
   * `has(name)` says whether this player's list (or team's) already holds it.
   */
  judgeBook(r, text, has) {
    const match = matchBookNameForgiving(text)
    if (!match) return { error: `“${text}” is not a Bible book. Check the spelling.` }
    if (!r.targets.includes(match.name)) {
      return { error: r.letter ? `${match.name} doesn’t start with ${r.letter}.` : `${match.name} is not in the ${TESTAMENT_LABEL[r.testament]}.` }
    }
    if (has(match.name)) return { error: `${match.name} is already on your list.` }
    return { name: match.name }
  },

  reveal(r) {
    return { answer: `${r.targets.length} books`, reference: null }
  },

  describe(settings) {
    if (settings.recallGame === 'letters') return 'Book Recall: Letter challenge'
    return settings.category === 'all' ? 'Book Recall' : `Book Recall: ${TESTAMENT_LABEL[settings.category]}`
  },
}
