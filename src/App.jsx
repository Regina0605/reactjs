import React, { useEffect, useRef, useState } from 'react'

const WORDS = (`Giraffes are the tallest animals on Earth, and their neck is the reason why. This beautiful part of their body has many different purposes, from spotting predators to reaching the sweetest leaves, even being used to duel with other giraffes. Neck fighting can be intense, going from gently rubbing against another male to establish who's in charge, to swinging heads like a mace and hitting hard. But it's all in good sport! Giraffes will make up after most fights, rarely getting hurt in a serious way.`).split(/\s+/)

function generateWords(count = 200) {
  const out = []
  for (let i = 0; i < count; i++) {
    out.push(WORDS[Math.floor(Math.random() * WORDS.length)])
  }
  return out
}

export default function App() {
  const [words] = useState(() => generateWords(200))
  const [wordIndex, setWordIndex] = useState(0)
  const [charIndex, setCharIndex] = useState(0)
  const [started, setStarted] = useState(false)
  const [statuses, setStatuses] = useState(() => words.map(w => Array(w.length).fill(null)))
  const [elapsed, setElapsed] = useState(0)
  const containerRef = useRef(null)

  useEffect(() => {
    let timer
    if (started) {
      timer = setInterval(() => setElapsed(e => e + 1), 1000)
    }
    return () => clearInterval(timer)
  }, [started])

  useEffect(() => {
    const onKey = (e) => {
      // Prevent page from scrolling when typing (spacebar)
      if (e.key === ' ' || e.key.length === 1) e.preventDefault()

      if (!started) {
        setStarted(true)
        setTimeout(() => containerRef.current && containerRef.current.focus(), 0)
      }

      // Backspace: allow corrections within current word
      if (e.key === 'Backspace') {
        setStatuses(s => {
          const ns = s.map(arr => arr.slice())
          if (charIndex > 0) {
            ns[wordIndex][charIndex - 1] = null
            setCharIndex(ci => ci - 1)
          }
          return ns
        })
        return
      }

      // Space: finish current word and move to next
      if (e.key === ' ') {
        setStatuses(s => {
          const ns = s.map(arr => arr.slice())
          // mark any remaining chars in this word as incorrect
          for (let i = 0; i < ns[wordIndex].length; i++) {
            if (ns[wordIndex][i] == null) ns[wordIndex][i] = 'incorrect'
          }
          return ns
        })
        setWordIndex(wi => Math.min(words.length - 1, wi + 1))
        setCharIndex(0)
        return
      }

      // Printable characters
      if (e.key.length === 1) {
        setStatuses(s => {
          const ns = s.map(arr => arr.slice())
          const expectedChar = (words[wordIndex] || '')[charIndex] || ''
          ns[wordIndex][charIndex] = e.key === expectedChar ? 'correct' : 'incorrect'
          return ns
        })
        setCharIndex(ci => ci + 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [wordIndex, charIndex, started, words])

  // no finished state: timer runs continuously after start

  const flat = statuses.flat()
  const correctCount = flat.filter(s => s === 'correct').length
  const incorrectCount = flat.filter(s => s === 'incorrect').length
  const accuracy = correctCount + incorrectCount === 0 ? 100 : Math.round((correctCount / (correctCount + incorrectCount)) * 100)
  const elapsedForCalc = Math.max(1, elapsed)
  const wpm = elapsed > 0 ? Math.round((correctCount / 5) / (elapsedForCalc / 60)) : 0
  const recordedScore = Math.round(wpm * (accuracy / 100))

  const restart = () => {
    window.location.reload()
  }

  return (
    <>
      <header className="site-nav">
        <div className="nav-inner">
          <div className="brand">⚡ HUMAN BENCHMARK</div>
          <div className="nav-center"><div className="nav-center-inner">DASHBOARD</div></div>
          <div className="nav-right">SIGN UP &nbsp; LOGIN</div>
        </div>
      </header>

      <section className="hero-large">
        <div className="hero-content">
          <div className="hero-wpm">{started ? wpm : 'Typing test'}</div>
          <p className="hero-sub">How many words per minute can you type?</p>

          <div className="text-box hero-box">
            <div className="text-area" tabIndex={0} ref={containerRef}>
              {words.map((w, wi) => {
                const isCurrentWord = wi === wordIndex
                return (
                  <span key={wi} className={`word ${isCurrentWord ? 'current-word' : ''}`}>
                    {w.split('').map((ch, ci) => {
                      const st = statuses[wi] && statuses[wi][ci]
                      return <span key={ci} className={`ch ${st || ''}`}>{ch}</span>
                    })}
                    <span className="ch space"> </span>
                  </span>
                )
              })}
            </div>
          </div>

            <div className="hero-timer">{started ? `${Math.floor(elapsed/60)}:${String(elapsed%60).padStart(2,'0')}` : 'start typing to begin'}</div>
        </div>
      </section>

      <div className="site-root">
        <main>
          <section className="statistics card">
            <h2>Statistics</h2>
            <div className="chart-placeholder">
              <svg viewBox="0 0 300 140" preserveAspectRatio="none">
                <path d="M0,120 C40,60 80,40 120,50 C160,60 200,80 240,110 C280,130 300,120 300,120 L300,140 L0,140 Z" fill="#dff3ff" stroke="#3399ff" strokeWidth="2"/>
              </svg>
            </div>
          </section>

          <section className="about card">
            <h2>About the test</h2>
            <p>This is a simple test of typing speed, measuring words per minute, or WPM.</p>
            <p>The standard measure of WPM is (number of characters / 5) / (time taken). By that measurement, "quick brown fox" is 15 characters, including spaces.</p>
            <p>The recorded score is WPM * Accuracy.</p>
          </section>
        </main>

        <footer className="site-footer">
          <div>Copyright 2007-2025 Human Benchmark</div>
          <div className="footer-links">contact@humanbenchmark.com &nbsp; Privacy Policy &nbsp; Licensing</div>
        </footer>
      </div>

      {/* no finished overlay - timer runs indefinitely */}
    </>
  )
}
