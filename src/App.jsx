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
  const [atPageEnd, setAtPageEnd] = useState(false)
  const [showScrollCue, setShowScrollCue] = useState(false)

  const lenis = useRef(null)
  const audio = useRef(null)
  const resumeAudioOnReturn = useRef(false)
  const suppressAudioStart = useRef(false)
  const scrollCueShownAt = useRef(0)
  const scrollCueHideTimer = useRef(null)
  const scrollCueIsVisible = useRef(false)

  // Smooth scrolling with Lenis
  useEffect(() => {
    const l = new Lenis({
      lerp: 0.18,
      wheelMultiplier: 1.15,
      syncTouch: false,
    })
    l.stop()
    lenis.current = l

    l.on('scroll', ({ scroll }) => {
      ScrollTrigger.update()
      if (scroll <= 24) {
        if (scrollCueHideTimer.current) {
          window.clearTimeout(scrollCueHideTimer.current)
          scrollCueHideTimer.current = null
        }
        if (!scrollCueIsVisible.current) {
          scrollCueShownAt.current = Date.now()
          scrollCueIsVisible.current = true
          setShowScrollCue(true)
        }
      } else if (scrollCueIsVisible.current && !scrollCueHideTimer.current) {
        const remaining = Math.max(0, 3000 - (Date.now() - scrollCueShownAt.current))
        scrollCueHideTimer.current = window.setTimeout(() => {
          scrollCueIsVisible.current = false
          setShowScrollCue(false)
          scrollCueHideTimer.current = null
        }, remaining)
      }
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
      setAtPageEnd(scroll >= maxScroll - 48)
    })

    const tick = (t) => l.raf(t * 1000)

    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(tick)
      if (scrollCueHideTimer.current) window.clearTimeout(scrollCueHideTimer.current)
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

    const pauseWhenLeaving = () => {
      if (!a.paused) {
        resumeAudioOnReturn.current = true
        a.pause()
        setPaused(true)
      }
    }

    const resumeWhenReturning = () => {
      if (document.hidden) return
      suppressAudioStart.current = false
      if (!resumeAudioOnReturn.current) return
      resumeAudioOnReturn.current = false
      a.play()
        .then(() => setPaused(false))
        .catch(() => {
          resumeAudioOnReturn.current = true
        })
    }

    const onVisibilityChange = () => {
      if (document.hidden) pauseWhenLeaving()
      else resumeWhenReturning()
    }

    function start() {
      if (suppressAudioStart.current) return
      a.play()
        .then(() => {
          setPaused(false)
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
    document.addEventListener('visibilitychange', onVisibilityChange)
    window.addEventListener('pagehide', pauseWhenLeaving)
    window.addEventListener('beforeunload', pauseWhenLeaving)
    window.addEventListener('pageshow', resumeWhenReturning)

    return () => {
      stop()
      document.removeEventListener('visibilitychange', onVisibilityChange)
      window.removeEventListener('pagehide', pauseWhenLeaving)
      window.removeEventListener('beforeunload', pauseWhenLeaving)
      window.removeEventListener('pageshow', resumeWhenReturning)
      gsap.killTweensOf(a)
      a.pause()
    }
  }, [])

  const handleReveal = () => setRevealed(true)

  const handleDone = () => {
    setIntro(false)
    scrollCueShownAt.current = Date.now()
    scrollCueIsVisible.current = true
    setShowScrollCue(true)
    lenis.current?.start()
  }

  // Music toggle
  const toggleMusic = () => {
    const a = audio.current
    if (!a) return

    if (a.paused) {
      resumeAudioOnReturn.current = false
      a.play().catch(() => {})
      setPaused(false)
    } else {
      resumeAudioOnReturn.current = false
      a.pause()
      setPaused(true)
    }
  }

  const handleMapsClick = () => {
    suppressAudioStart.current = true
    const a = audio.current
    resumeAudioOnReturn.current = Boolean(a && !a.paused)
    if (a) {
      a.pause()
      setPaused(true)
    }

    window.setTimeout(() => {
      if (!document.hidden) suppressAudioStart.current = false
    }, 1500)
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
            <div className={`${rise} mx-auto max-w-4xl rounded-3xl border-2 border-[#c9962f] bg-[#fff9ef]/[0.97] p-2 shadow-[0_12px_38px_rgba(16,59,64,0.2),0_0_24px_rgba(246,210,122,0.25)] backdrop-blur-md sm:p-3`}>
              <div className="rounded-[1.35rem] border border-dashed border-[#762d45]/45 px-3 py-4 sm:px-8 sm:py-6">
                <div aria-hidden="true" className="mx-auto mb-3 flex w-24 items-center justify-center gap-2 sm:mb-4 sm:w-32">
                  <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#c9962f]" />
                  <span className="h-2 w-2 rotate-45 bg-[#c9962f]" />
                  <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#c9962f]" />
                </div>
                <p className="font-hindi text-sm font-bold leading-relaxed tracking-normal text-[#103b40] sm:text-xl md:text-2xl">
                  {invite.shloka[0]}
                  <br />
                  {invite.shloka[1]}
                </p>
              </div>
            </div>

            {/* Burgundy Divider */}
            <div className="mx-auto my-8 h-[2px] w-28 bg-[#762D45] shadow-[0_1px_5px_rgba(255,249,239,0.8)]" />

            {/* Couple Names */}
            <div className="mx-auto my-8 max-w-6xl rounded-[2rem] border-2 border-[#c9962f] bg-[#fff9ef]/95 p-2.5 shadow-[0_16px_48px_rgba(74,10,24,0.24),0_0_28px_rgba(246,210,122,0.28)] backdrop-blur-md sm:p-4">
              <div className="rounded-[1.5rem] border border-dashed border-[#762d45]/45 px-2 py-5 sm:px-6 sm:py-8">
                <p className="mb-1 text-[0.6rem] font-bold tracking-[0.28em] text-[#8a6212] uppercase sm:text-xs">
                  We Welcome You
                </p>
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

                {/* Wedding Date */}
                <p
                  style={{ transitionDelay: '750ms' }}
                  className={`${rise} mx-auto mt-5 inline-flex max-w-full items-center justify-center rounded-full border-2 border-[#c9962f] bg-[#fff9ef]/95 px-4 py-2.5 font-hindi text-sm font-bold tracking-normal text-[#762D45] shadow-[0_6px_24px_rgba(74,10,24,0.2),0_0_18px_rgba(246,210,122,0.45)] sm:px-7 sm:py-3 sm:text-xl md:text-2xl`}
                >
                  {invite.dateLabel}
                </p>
              </div>
            </div>

            {!intro && showScrollCue && (
              <div
                className="scroll-cue pointer-events-none fixed bottom-5 left-1/2 z-[69] flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-2 rounded-full border border-[#f6d27a]/80 bg-[#103B40]/95 px-4 py-2.5 text-sm font-semibold tracking-wide text-[#FFF9EF] shadow-[0_0_12px_rgba(246,210,122,0.75),0_0_24px_rgba(246,210,122,0.4)] sm:text-base"
                style={{ bottom: 'max(1rem, env(safe-area-inset-bottom))' }}
              >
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
              <h2 className="mb-2 text-center font-display text-2xl font-bold leading-tight text-[#103b40] sm:text-4xl md:text-5xl">
                Until the Auspicious Moment
              </h2>
              <div className="mx-auto mb-7 h-1 w-16 rounded-full bg-gradient-to-r from-[#c9962f] via-[#e0306e] to-[#c9962f] sm:mb-9 sm:w-24" />
              <Countdown target={invite.date} />
            </div>
          </div>
        </section>

        {/* ================= WEDDING SCHEDULE ================= */}

        <Schedule />

        {/* ================= VENUE SECTION ================= */}

        <section className="px-3 py-16 text-center sm:px-6 sm:py-20">
          <div className="mx-auto max-w-2xl rounded-[2rem] border-2 border-[#c9962f] bg-[#fff9ef]/[0.98] p-2.5 shadow-[0_18px_50px_rgba(16,59,64,0.2),0_0_28px_rgba(246,210,122,0.25)] backdrop-blur-md sm:p-4">
            <div className="rounded-[1.5rem] border border-dashed border-[#762d45]/45 px-4 py-8 sm:px-8 sm:py-10">
              <div className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-[#c9962f] bg-[#6d1748] px-5 py-2 text-xs font-bold tracking-[0.22em] text-[#fff9ef] shadow-[0_5px_16px_rgba(74,10,24,0.2)] sm:text-sm">
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 text-[#f6d27a]" fill="none">
                  <path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" stroke="currentColor" strokeWidth="1.8" />
                  <circle cx="12" cy="10" r="2.2" stroke="currentColor" strokeWidth="1.8" />
                </svg>
                VENUE
              </div>

              <p className="font-display text-3xl font-bold leading-tight text-[#103b40] sm:text-5xl">
                {invite.venue.name}
              </p>

              <p className="mx-auto mt-4 max-w-xl rounded-2xl border border-[#164e52]/20 bg-[#164e52]/[0.06] px-4 py-3 font-body text-base font-semibold leading-relaxed text-[#49303f] sm:text-xl">
                {invite.venue.city}
              </p>

              <p className="mx-auto mb-8 mt-4 max-w-lg font-body text-sm italic leading-relaxed text-[#786858] sm:text-lg">
                {invite.venue.note}
              </p>

              <a
                href={invite.venue.mapsUrl}
                onClick={handleMapsClick}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-[#c9962f] bg-[#103b40] px-8 py-3 font-display text-base font-bold tracking-wide text-[#fff9ef] shadow-[0_8px_20px_rgba(16,59,64,0.25)] transition-all duration-300 hover:bg-[#762d45] active:scale-95 sm:px-10 sm:text-lg"
              >
                View Directions
                <span aria-hidden="true" className="text-[#f6d27a]">↗</span>
              </a>
            </div>
          </div>
        </section>

      </main>

      {/* ================= WISH LANTERNS ================= */}
      {/* Shown only after the envelope intro, so it never sits on top of it */}

      {!intro && <WishLanterns showButton={atPageEnd} />}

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












