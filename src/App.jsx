import { useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { invite } from './data/invite'
import RomanticBackground from './components/RomanticBackground'
import EnvelopeIntro from './components/EnvelopeIntro'
import Countdown from './components/Countdown'
import Schedule from './components/Schedule'
import WishLanterns from './components/WishLanterns'

gsap.registerPlugin(ScrollTrigger)

export default function App() {
  const [intro, setIntro] = useState(true)
  const [revealed, setRevealed] = useState(false)
  const [paused, setPaused] = useState(false)

  const lenis = useRef(null)
  const audio = useRef(null)

  // Smooth scrolling with Lenis
  useEffect(() => {
    const l = new Lenis({
      lerp: 0.18,
      wheelMultiplier: 1.15,
      syncTouch: false,
    })
    l.stop()
    lenis.current = l

    l.on('scroll', () => ScrollTrigger.update())

    const tick = (t) => l.raf(t * 1000)

    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(tick)
      l.destroy()
    }
  }, [])

  // Background music
  useEffect(() => {
    const a = new Audio('/bgm.mp3')
    a.loop = true
    a.volume = 0
    audio.current = a

    const events = [
      'pointerdown',
      'pointerup',
      'touchend',
      'click',
      'keydown',
    ]

    const stop = () => {
      events.forEach((e) => window.removeEventListener(e, start))
    }

    function start() {
      a.play()
        .then(() => {
          gsap.to(a, {
            volume: 0.6,
            duration: 3,
            ease: 'power1.in',
          })
          stop()
        })
        .catch(() => {})
    }

    start()
    events.forEach((e) => window.addEventListener(e, start))

    return () => {
      stop()
      gsap.killTweensOf(a)
      a.pause()
    }
  }, [])

  const handleReveal = () => setRevealed(true)

  const handleDone = () => {
    setIntro(false)
    lenis.current?.start()
  }

  // Music toggle
  const toggleMusic = () => {
    const a = audio.current
    if (!a) return

    if (a.paused) {
      a.play().catch(() => {})
      setPaused(false)
    } else {
      a.pause()
      setPaused(true)
    }
  }

  // Reveal animation
  const rise = `transition duration-1000 ease-out ${
    revealed
      ? 'translate-y-0 opacity-100'
      : 'translate-y-8 opacity-0'
  }`

  return (
    <>
      {/* Moving Couple Background */}
      <RomanticBackground />

      {/* Envelope Intro */}
      {intro && (
        <EnvelopeIntro
          onReveal={handleReveal}
          onDone={handleDone}
        />
      )}

      <main className="relative z-10">

        {/* ================= HERO SECTION ================= */}

        <section className="grid min-h-svh place-items-center px-5 py-20 text-center">

          <div className="w-full max-w-7xl">

            {/* Sanskrit Shloka */}
            <p
              className={`${rise} font-hindi text-base font-semibold leading-relaxed tracking-wide text-[#103B40] [text-shadow:0_1px_10px_rgba(255,249,239,0.95)] sm:text-xl md:text-2xl`}
            >
              {invite.shloka[0]}
              <br />
              {invite.shloka[1]}
            </p>

            {/* Burgundy Divider */}
            <div className="mx-auto my-8 h-[2px] w-28 bg-[#762D45] shadow-[0_1px_5px_rgba(255,249,239,0.8)]" />

            {/* Couple Names */}
            <div className="mx-auto my-8 max-w-6xl rounded-[2rem] border-2 border-[#c9962f] bg-[#fff9ef]/95 p-2.5 shadow-[0_16px_48px_rgba(74,10,24,0.24),0_0_28px_rgba(246,210,122,0.28)] backdrop-blur-md sm:p-4">
              <div className="rounded-[1.5rem] border border-dashed border-[#762d45]/45 px-2 py-5 sm:px-6 sm:py-8">
                <p className="mb-2 text-[0.6rem] font-bold tracking-[0.28em] text-[#8a6212] uppercase sm:text-xs">
                  The Wedding Of
                </p>
                <h1
                  style={{ transitionDelay: '250ms' }}
                  className={`${rise} mb-3 flex flex-col items-center font-display text-[clamp(3rem,11vw,7.5rem)] font-bold leading-[1.05] tracking-tight text-[#103B40] [text-shadow:0_2px_10px_rgba(201,150,47,0.2)] sm:flex-row sm:justify-center sm:gap-5`}
                >
                  <span>{invite.groom}</span>

                  <span className="font-display text-[#762D45] [text-shadow:0_2px_10px_rgba(201,150,47,0.2)]">
                    &amp;
                  </span>

                  <span>{invite.bride}</span>
                </h1>

                <div className="mx-auto mb-3 h-px w-20 bg-gradient-to-r from-transparent via-[#c9962f] to-transparent sm:w-32" />

                {/* Tagline */}
                <p
                  style={{ transitionDelay: '500ms' }}
                  className={`${rise} font-hindi text-lg font-semibold text-[#493B35] sm:text-2xl md:text-3xl`}
                >
                  {invite.tagline}
                </p>
              </div>
            </div>

            {/* Burgundy Divider */}
            <div className="mx-auto my-8 h-[2px] w-28 bg-[#762D45] shadow-[0_1px_5px_rgba(255,249,239,0.8)]" />

            {/* Wedding Date */}
            <p
              style={{ transitionDelay: '750ms' }}
              className={`${rise} mx-auto mt-2 inline-flex max-w-full items-center justify-center rounded-full border-2 border-[#c9962f] bg-[#fff9ef]/95 px-4 py-2.5 font-hindi text-sm font-bold tracking-normal text-[#762D45] shadow-[0_6px_24px_rgba(74,10,24,0.2),0_0_18px_rgba(246,210,122,0.45)] sm:px-7 sm:py-3 sm:text-xl md:text-2xl`}
            >
              {invite.dateLabel}
            </p>

            {!intro && (
              <div className="scroll-cue mx-auto mt-5 flex w-fit items-center gap-2 rounded-full border border-[#f6d27a]/80 bg-[#103B40]/95 px-4 py-2.5 text-sm font-semibold tracking-wide text-[#FFF9EF] shadow-[0_0_12px_rgba(246,210,122,0.75),0_0_24px_rgba(246,210,122,0.4)] sm:text-base">
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 animate-bounce text-[#f6d27a]" fill="none">
                  <path d="M12 4v15m0 0 6-6m-6 6-6-6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span>नीचे स्क्रॉल करें</span>
              </div>
            )}

          </div>

        </section>

        {/* ================= COUNTDOWN ================= */}

        <section className="px-3 py-12 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-5xl rounded-[2rem] border-2 border-[#c9962f] bg-[#fff9ef]/95 p-2.5 shadow-[0_18px_55px_rgba(74,10,24,0.28)] backdrop-blur-md sm:p-4">
            <div className="rounded-[1.5rem] border border-dashed border-[#762d45]/45 px-1.5 py-7 sm:px-6 sm:py-10">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#164e52]/20 bg-[#164e52]/10 px-3.5 py-1.5 text-[0.65rem] font-bold tracking-[0.2em] text-[#164e52] uppercase sm:text-xs">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#c9962f] shadow-[0_0_8px_rgba(201,150,47,0.8)]" />
                Wedding Countdown
              </div>
              <h2 className="mb-2 text-center font-hindi text-2xl font-bold leading-tight text-[#103b40] sm:text-4xl md:text-5xl">
                शुभ घड़ी आने में
              </h2>
              <div className="mx-auto mb-7 h-1 w-16 rounded-full bg-gradient-to-r from-[#c9962f] via-[#e0306e] to-[#c9962f] sm:mb-9 sm:w-24" />
              <Countdown target={invite.date} />
            </div>
          </div>
        </section>

        {/* ================= WEDDING SCHEDULE ================= */}

        <Schedule />

        {/* ================= VENUE SECTION ================= */}

        <section className="px-6 py-20 text-center">

          <div className="mx-auto max-w-xl rounded-3xl border border-[#762D45]/50 bg-[#FFF9EF]/90 px-6 py-12 shadow-[0_12px_40px_rgba(16,59,64,0.12)]">

            <p className="mb-3 font-display text-3xl font-bold text-[#103B40]">
              {invite.venue.name}
            </p>

            <p className="mb-3 text-lg font-semibold text-[#514943]">
              {invite.venue.city}
            </p>

            <p className="mb-8 text-base italic text-[#786858]">
              {invite.venue.note}
            </p>

            <a
              href={invite.venue.mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-[#103B40] bg-[#103B40] px-9 py-3 font-semibold tracking-wide text-[#FFF9EF] shadow-md transition-all duration-300 hover:border-[#762D45] hover:bg-[#762D45] hover:text-white active:scale-95"
            >
              रास्ता देखें
            </a>

          </div>
        </section>

      </main>

      {/* ================= WISH LANTERNS ================= */}
      {/* Shown only after the envelope intro, so it never sits on top of it */}

      {!intro && <WishLanterns />}

      {/* ================= MUSIC BUTTON ================= */}

      {!intro && (
        <button
          onClick={toggleMusic}
          aria-label="Toggle music"
          className="fixed right-5 bottom-5 z-40 grid h-12 w-12 place-items-center rounded-full border-2 border-[#762D45] bg-[#103B40] text-lg text-[#FFF9EF] shadow-[0_5px_20px_rgba(16,59,64,0.3)] transition-all duration-300 hover:scale-110 hover:bg-[#762D45] active:scale-95"
        >
          {paused ? '🔇' : '🎵'}
        </button>
      )}

    </>
  )
}












