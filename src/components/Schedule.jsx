
import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { invite } from '../data/invite'

gsap.registerPlugin(ScrollTrigger)

// Royal Burgundy + Vibrant Rose + Pearl White

const C = {
  burgundy: '#6D1748',
  rose: '#E83E75',
  magenta: '#A8245A',
  pink: '#FF8DB1',
  pearl: '#FFF8FC',
  plum: '#49303F',
}

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']

const displayDigits = (value) =>
  String(value).replace(/\d/g, (digit) => DIGITS[Number(digit)])

const dev = (n) =>
  String(n).split('').map((c) => DIGITS[+c]).join('')

// Time of day in English
const period = (t = '') => {
  const m = String(t).match(/(\d{1,2})(?::\d{2})?\s*([ap])\.?m/i)
  if (!m) return null

  let h = Number(m[1]) % 12
  if (m[2].toLowerCase() === 'p') h += 12

  if (h < 4) return 'Night'
  if (h < 11) return 'Morning'
  if (h < 16) return 'Afternoon'
  if (h < 19) return 'Evening'
  return 'Night'
}

// Decorative lotus
function Lotus({ className = 'h-8 w-8' }) {
  return (
    <svg
      aria-hidden
      viewBox="-30 -30 60 60"
      className={className}
      fill="none"
      stroke={C.rose}
    >
      {Array.from({ length: 8 }, (_, i) => (
        <path
          key={i}
          d="M0-6Q9-16 0-28Q-9-16 0-6Z"
          transform={`rotate(${i * 45})`}
          fill={i % 2 ? C.pink : C.rose}
          fillOpacity=".75"
        />
      ))}
      <circle r="4.5" fill={C.burgundy} stroke="none" />
    </svg>
  )
}

// Decorative divider
function Divider() {
  return (
    <div
      aria-hidden
      className="my-12 flex items-center justify-center gap-3 sm:my-16"
    >
      <span className="h-px w-16 bg-gradient-to-r from-transparent to-[#E83E75] sm:w-28" />
      <Lotus className="h-7 w-7" />
      <span className="h-px w-16 bg-gradient-to-l from-transparent to-[#E83E75] sm:w-28" />
    </div>
  )
}

// Number medallion
function Medallion({ n, size = 'lg' }) {
  const big = size === 'lg'

  return (
    <span
      className={`relative grid shrink-0 place-items-center rounded-full border-2 border-[#E83E75] bg-[#6D1748] font-display text-[#FFF8FC] shadow-[0_0_0_3px_#FFF8FC,0_0_0_5px_#E83E75,0_5px_18px_rgba(109,23,72,0.25)] ${
        big ? 'h-16 w-16 text-3xl' : 'h-10 w-10 text-xl'
      }`}
    >
      <span className="absolute inset-1 rounded-full border border-dashed border-[#FF8DB1]" />
      {dev(n)}
    </span>
  )
}

// Smooth navigation
const jump = (id) => {
  const el = document.getElementById(id)
  if (!el) return

  const reduce = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches

  el.scrollIntoView({
    behavior: reduce ? 'auto' : 'smooth',
    block: 'start',
  })
}

export default function Schedule() {
  const root = useRef(null)
  const days = (invite.days || []).filter((d) => d.events?.length)

  // GSAP animations
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      return

    const ctx = gsap.context(() => {
      gsap.from('.sch-head > *', {
        y: 24,
        opacity: 0,
        duration: 1,
        stagger: 0.15,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.sch-head',
          start: 'top 85%',
        },
      })

      gsap.from('.glance', {
        y: 40,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.glance',
          start: 'top 88%',
        },
      })

      gsap.utils.toArray('.chapter').forEach((ch) => {
        gsap.from(ch.querySelectorAll('.chapter-head > *'), {
          y: 24,
          opacity: 0,
          duration: 0.9,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: ch.querySelector('.chapter-head'),
            start: 'top 85%',
          },
        })

        // Timeline thread animation
        gsap.fromTo(
          ch.querySelector('.rail-line'),
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            transformOrigin: 'top',
            scrollTrigger: {
              trigger: ch.querySelector('.events'),
              start: 'top 70%',
              end: 'bottom 65%',
              scrub: 0.5,
            },
          }
        )

        // Event animations
        ch.querySelectorAll('.event-row').forEach((row) => {
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: row,
              start: 'top 85%',
            },
          })

          tl.from(
            row.querySelector('.node'),
            {
              scale: 0,
              duration: 0.5,
              ease: 'back.out(2.5)',
            },
            0
          )
            .from(
              row.querySelector('.event-time'),
              {
                opacity: 0,
                x: -16,
                duration: 0.7,
                ease: 'power2.out',
              },
              0.1
            )
            .from(
              row.querySelector('.event-card'),
              {
                y: 36,
                opacity: 0,
                duration: 0.85,
                ease: 'power3.out',
              },
              0.1
            )
        })
      })
    }, root)

    return () => ctx.revert()
  }, [])

  if (!days.length) return null

  return (
    <section
      ref={root}
      aria-labelledby="schedule-title"
      className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-24"
    >
      {/* Section heading */}
      <header className="sch-head mx-auto max-w-2xl rounded-3xl border-2 border-[#c9962f] bg-[#fff9ef]/95 px-4 py-7 text-center shadow-[0_16px_42px_rgba(74,10,24,0.22)] backdrop-blur-md sm:px-8 sm:py-9">
        <div className="rounded-[1.35rem] border border-dashed border-[#762d45]/40 px-3 py-5 sm:px-6 sm:py-6">
        <Lotus className="mx-auto h-10 w-10" />

        <h2
          id="schedule-title"
          className="mt-3 font-display text-3xl font-bold leading-tight text-[#6D1748] sm:text-5xl"
        >
          Wedding Celebrations
        </h2>

        <p className="mt-2 font-display text-sm font-semibold italic tracking-[0.16em] text-[#A8245A] sm:text-base sm:tracking-[0.2em]">
          Wedding Schedule
        </p>

        </div>
      </header>

      {/* At a glance */}
      <nav
        aria-label="Schedule at a glance"
        className="glance relative mt-8 rounded-[1.6rem] border-2 border-[#c9962f] bg-[#fff9ef]/[0.98] p-2 shadow-[0_18px_48px_rgba(74,10,24,0.22)] backdrop-blur-md sm:mt-10 sm:p-3"
      >
        <div className="rounded-[1.2rem] border border-dashed border-[#762d45]/45 px-3 py-5 sm:px-7 sm:py-6">
          <p className="mx-auto mb-5 flex w-fit items-center gap-2 rounded-full border border-[#c9962f] bg-[#6d1748] px-4 py-2 text-center font-hindi text-base font-semibold text-[#fff9ef] shadow-[0_5px_16px_rgba(74,10,24,0.2)] sm:text-lg">
            एक नज़र में
            <span className="font-display text-sm italic text-[#f6d27a] sm:text-base">
              At a glance
            </span>
          </p>

          <ul className="space-y-3">
            {days.map((d, i) => (
              <li key={d.label}>
                <button
                  type="button"
                  onClick={() => jump(`chapter-${i}`)}
                  className="group flex w-full items-start gap-3 rounded-2xl border border-[#c9962f]/55 bg-white/90 p-3 text-left shadow-[0_5px_18px_rgba(74,10,24,0.08)] transition duration-200 hover:border-[#762d45]/60 hover:bg-[#fff4df] hover:shadow-[0_8px_22px_rgba(74,10,24,0.14)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#762d45] sm:gap-4 sm:p-4"
                >
                  <Medallion n={i + 1} size="sm" />

                  <span className="min-w-0 flex-1">
                    <span className="block font-hindi text-base font-bold leading-snug text-[#6D1748] transition-colors group-hover:text-[#A8245A] sm:text-xl">
                      {displayDigits(d.labelHi || d.label)}
                    </span>

                    {d.date && (
                      <span className="block text-xs tracking-wide text-[#A8245A]">
                        {displayDigits(d.date)}
                      </span>
                    )}

                    <span className="mt-2 grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:gap-x-3">
                      {d.events.map((e) => (
                        <span key={e.title} className="inline-flex min-w-0 flex-wrap items-baseline gap-x-1.5 rounded-lg border border-[#164e52]/20 bg-[#164e52]/[0.06] px-2.5 py-1.5 text-sm leading-snug text-[#49303F] sm:text-[0.8rem]">
                          <b className="font-semibold text-[#164e52]">
                            {displayDigits(e.timeHi || e.time)}
                          </b>{' '}
                          <span className="font-hindi">{e.titleHi || e.title}</span>
                        </span>
                      ))}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {/* Schedule chapters */}
      {days.map((d, di) => (
        <div key={d.label}>
          <Divider />

          <article
            id={`chapter-${di}`}
            className="chapter scroll-mt-6"
            aria-labelledby={`chapter-title-${di}`}
          >
            {/* Chapter heading */}
            <header className="chapter-head mx-auto flex max-w-2xl flex-col items-center rounded-3xl border-2 border-[#c9962f] bg-[#fff9ef]/[0.98] px-4 py-6 text-center shadow-[0_16px_42px_rgba(74,10,24,0.22)] backdrop-blur-md sm:px-8 sm:py-8">
              <Medallion n={di + 1} />

              <p className="mt-4 rounded-full border border-[#762d45]/20 bg-[#762d45]/[0.07] px-3 py-1 text-[0.65rem] font-bold tracking-[0.25em] text-[#762D45] uppercase sm:text-xs sm:tracking-[0.35em]">
                Chapter {di + 1}
              </p>

              <h3
                id={`chapter-title-${di}`}
                className="mt-2 font-display text-2xl font-bold leading-tight text-[#6D1748] sm:text-4xl"
              >
                {displayDigits(d.label)}
              </h3>

              {(d.date || d.venue) && (
                <p className="mt-3 rounded-full border border-[#c9962f]/70 bg-white/90 px-4 py-1.5 text-sm font-semibold text-[#49303F] shadow-sm">
                  {displayDigits(d.date)}
                  {d.date && d.venue ? ' • ' : ''}
                  {d.venue}
                </p>
              )}
            </header>

            {/* Timeline */}
            <ol className="events relative mt-9 sm:mt-12">
              <span
                aria-hidden
                className="rail-line absolute top-4 bottom-4 left-4 w-px origin-top bg-gradient-to-b from-[#E83E75] via-[#A8245A] to-[#E83E75] sm:left-[7.5rem]"
              />

              {d.events.map((e, ei) => {
                const part = period(e.time)

                return (
                  <li
                    key={`${e.title}-${ei}`}
                    className="event-row grid grid-cols-[2rem_1fr] pb-7 last:pb-0 sm:grid-cols-[6.5rem_2rem_1fr]"
                  >
                    {/* Desktop time */}
                    <div className="event-time hidden pt-[1.15rem] pr-3 text-right sm:block">
                      <p className="inline-flex rounded-full border border-[#c9962f] bg-[#fff9ef] px-2.5 py-1.5 font-body text-lg font-bold leading-none text-[#164e52] shadow-sm">
                        {displayDigits(e.time)}
                      </p>

                      {part && (
                        <p className="mt-1 inline-flex rounded-full bg-[#762d45] px-2 py-0.5 text-xs font-medium text-[#fff9ef]">
                          {part}
                        </p>
                      )}
                    </div>

                    {/* Timeline node */}
                    <div className="relative z-10 flex justify-center pt-[1.55rem]">
                      <span className="node h-3.5 w-3.5 rotate-45 border-2 border-[#c9962f] bg-[#6D1748] shadow-[0_0_0_4px_#fff9ef]" />
                    </div>

                    {/* Event card */}
                    <div className="event-card relative ml-3 rounded-2xl border-2 border-[#c9962f] bg-[#fff9ef]/[0.98] p-1 shadow-[0_10px_30px_rgba(74,10,24,0.18)]">
                      <div className="relative rounded-xl border border-dashed border-[#762d45]/40 px-4 py-4 sm:px-6 sm:py-5">
                        {/* Corner decorations */}
                        {[
                          'top-0.5 left-0.5 border-t border-l',
                          'top-0.5 right-0.5 border-t border-r',
                          'bottom-0.5 left-0.5 border-b border-l',
                          'bottom-0.5 right-0.5 border-b border-r',
                        ].map((c) => (
                          <span
                            key={c}
                            aria-hidden
                            className={`absolute h-2.5 w-2.5 border-[#E83E75] ${c}`}
                          />
                        ))}

                        {/* Mobile time */}
                        <p className="mb-3 flex w-full max-w-full items-start gap-2.5 rounded-xl border border-[#c9962f] bg-gradient-to-r from-[#6d1748] to-[#164e52] px-3 py-2.5 text-left font-body text-sm font-semibold leading-snug text-[#fff9ef] shadow-[0_5px_16px_rgba(16,59,64,0.2)] sm:hidden">
                          <svg aria-hidden="true" viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0 text-[#f6d27a]" fill="none">
                            <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.8" />
                            <path d="M12 7v5l3 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                          <span className="min-w-0 flex-1">{displayDigits(e.time)}</span>
                          {part && (
                            <span className="shrink-0 rounded-full bg-white/15 px-2 py-0.5 text-xs font-normal">
                              {part}
                            </span>
                          )}
                        </p>

                        {/* Event title */}
                        <h4 className="font-display text-xl font-bold leading-snug text-[#6D1748] sm:text-3xl">
                          {e.title}
                        </h4>

                        {/* Venue and attire */}
                        {(e.venue || e.dress) && (
                          <dl className="mt-3 grid gap-1 text-[0.82rem] text-[#49303F]">
                            {e.venue && (
                              <div className="flex gap-2">
                                <dt className="w-14 shrink-0 font-semibold text-[#A8245A]">
                                  Venue
                                </dt>
                                <dd>{e.venue}</dd>
                              </div>
                            )}

                            {e.dress && (
                              <div className="flex gap-2">
                                <dt className="w-14 shrink-0 font-semibold text-[#A8245A]">
                                  Attire
                                </dt>
                                <dd>{e.dress}</dd>
                              </div>
                            )}
                          </dl>
                        )}

                        {/* Event note */}
                        {e.note && (
                          <p className="mt-3 border-l-[3px] border-[#E83E75] pl-3 text-sm italic leading-relaxed text-[#49303F]">
                            {displayDigits(e.note)}
                          </p>
                        )}
                      </div>
                    </div>
                  </li>
                )
              })}
            </ol>
          </article>
        </div>
      ))}

      {/* Closing blessing */}
      <footer className="mx-auto mt-16 max-w-2xl rounded-3xl border-2 border-[#c9962f] bg-[#fff9ef]/[0.98] p-2.5 text-center shadow-[0_16px_42px_rgba(74,10,24,0.22)] backdrop-blur-md sm:mt-20 sm:p-4">
        <div className="rounded-[1.4rem] border border-dashed border-[#762d45]/45 px-4 py-7 sm:px-8 sm:py-9">
          <Lotus className="mx-auto h-9 w-9 sm:h-10 sm:w-10" />

          <p className="mt-4 font-display text-xl font-bold leading-relaxed text-[#6D1748] sm:text-3xl">
            Your presence is our blessing
          </p>

          <div className="mx-auto my-3 h-px w-20 bg-gradient-to-r from-transparent via-[#c9962f] to-transparent sm:w-28" />

          <p className="font-hindi text-base font-semibold text-[#164E52] sm:text-xl">
            आपकी उपस्थिति ही हमारे लिए आशीर्वाद है
          </p>
        </div>
      </footer>
    </section>
  )
}

