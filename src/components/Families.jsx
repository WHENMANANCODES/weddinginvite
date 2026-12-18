import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { invite } from '../data/invite'

gsap.registerPlugin(ScrollTrigger)

// Wedding palette (kaun sa rang kahan use hua):
// Deep Teal   #103B40 -> invitation box background (strong contrast)
// Peacock Teal #164E52 -> groom side (वर पक्ष)
// Royal Burgundy #762D45 -> bride side (वधू पक्ष) + headings
// Muted Rose  #C77983 -> sirf decoration (text ke liye nahi, contrast kam hai)
// Warm Ivory  #FFF9EF -> page background / dark box par text
// Warm Charcoal #514943 -> body text

// Decorative Lotus
function Lotus({ className = 'h-7 w-7' }) {
  return (
    <svg
      aria-hidden
      viewBox="-30 -30 60 60"
      className={className}
      fill="none"
      stroke="#762D45"
    >
      {Array.from({ length: 8 }, (_, i) => (
        <path
          key={i}
          d="M0-6Q9-16 0-28Q-9-16 0-6Z"
          transform={`rotate(${i * 45})`}
          fill={i % 2 ? '#C77983' : '#762D45'}
          fillOpacity=".65"
        />
      ))}
      <circle r="4.5" fill="#762D45" stroke="none" />
    </svg>
  )
}

// Wedding rings
function Rings() {
  const ring = (cx, cls) => (
    <circle
      cx={cx}
      cy="22"
      r="15"
      fill="none"
      stroke="#762D45"
      strokeWidth="3.2"
      className={cls}
    />
  )

  return (
    <svg
      aria-hidden
      viewBox="0 0 76 44"
      className="mx-auto h-12 w-[4.5rem] overflow-visible drop-shadow-[0_2px_5px_rgba(118,45,69,0.2)]"
    >
      <defs>
        <clipPath id="fm-top">
          <rect x="0" y="0" width="76" height="22" />
        </clipPath>
      </defs>

      {ring(28, 'fm-a')}
      {ring(48, 'fm-b')}

      <circle
        cx="28"
        cy="22"
        r="15"
        fill="none"
        stroke="#C77983"
        strokeWidth="3.2"
        clipPath="url(#fm-top)"
        className="fm-a"
      />
    </svg>
  )
}

// Ek side ka card (वर पक्ष / वधू पक्ष)
// tone: 'teal' ya 'rose'
function SideCard({ tone, label, children }) {
  const t =
    tone === 'teal'
      ? {
          wrap: 'border-[#164E52]/30 bg-[#164E52]/[0.06]',
          pill: 'bg-[#164E52] text-[#FFF9EF]',
          line: 'to-[#164E52]',
        }
      : {
          wrap: 'border-[#762D45]/30 bg-[#762D45]/[0.06]',
          pill: 'bg-[#762D45] text-[#FFF9EF]',
          line: 'to-[#762D45]',
        }

  return (
    <div
      className={`fam relative rounded-2xl border px-5 pb-9 pt-12 sm:px-10 ${t.wrap}`}
    >
      {/* Side label */}
      <span
        className={`absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full px-6 py-1.5 font-display text-base font-semibold tracking-wide shadow-sm sm:text-lg ${t.pill}`}
      >
        {label}
      </span>

      {children}
    </div>
  )
}

// Naam: chhota prefix + bada naam
function Name({ prefix, name, color }) {
  return (
    <div className="mt-6">
      <p className="font-display text-lg font-semibold text-[#514943] sm:text-xl">
        {prefix}
      </p>

      <h3
        className="mt-1 font-display text-4xl font-bold leading-tight sm:text-5xl"
        style={{ color }}
      >
        {name}
      </h3>
    </div>
  )
}

export default function Families() {
  const root = useRef(null)

  const { groomFamily: g = {}, brideFamily: b = {} } = invite

  // GSAP animations
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = gsap.context(() => {
      // Cards / blocks halka sa slide-up
      gsap.utils.toArray('.fam').forEach((el) => {
        gsap.from(el, {
          y: 28,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 90%' },
        })
      })

      // Rings paas aate hain
      const join = {
        scrollTrigger: { trigger: '.fm-rings', start: 'top 88%' },
      }

      gsap.from('.fm-a', {
        x: -34,
        rotate: -120,
        opacity: 0,
        duration: 1.3,
        ease: 'back.out(1.3)',
        transformOrigin: '50% 50%',
        ...join,
      })

      gsap.from('.fm-b', {
        x: 34,
        rotate: 120,
        opacity: 0,
        duration: 1.3,
        ease: 'back.out(1.3)',
        transformOrigin: '50% 50%',
        ...join,
      })
    }, root)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={root}
      aria-label="Families"
      className="mx-auto max-w-3xl px-5 py-20 text-center text-[#514943] sm:px-6 sm:py-28"
    >
      {/* 1. Salutation */}
      <div className="fam">
        <Lotus className="mx-auto h-10 w-10" />
        <p className="mt-4 font-display text-2xl font-semibold text-[#762D45] sm:text-3xl">
          स्नेही स्वजन,
        </p>
      </div>

      {/* 2. Groom's family */}
      <div className="mt-14">
        <SideCard tone="teal" label="वर पक्ष">
          {g.hosts && (
            <p className="font-display text-xl font-semibold leading-snug text-[#103B40] sm:text-2xl">
              {g.hosts}
            </p>
          )}

          <p className="mt-3 text-base font-semibold text-[#762D45]">
            अपने सुपुत्र
          </p>

          <Name prefix="आयुष्मान्" name={invite.groomHi} color="#164E52" />

          {g.grand && (
            <p className="mx-auto mt-6 max-w-md border-t border-[#164E52]/20 pt-5 text-sm leading-relaxed text-[#514943] sm:text-base">
              {g.grand}
            </p>
          )}
        </SideCard>
      </div>

      {/* 3. Union */}
      <div className="fm-rings my-10 sm:my-12">
        <Rings />
        <p className="fam mt-2 font-display text-3xl font-bold text-[#762D45]">
          संग
        </p>
      </div>

      {/* 4. Bride's family */}
      <SideCard tone="rose" label="वधू पक्ष">
        <p className="text-base font-semibold text-[#762D45]">
          सुपुत्री
        </p>

        <Name prefix="आयुष्मती" name={invite.brideHi} color="#762D45" />

        {(b.parents || b.place) && (
          <div className="mx-auto mt-6 max-w-md border-t border-[#762D45]/20 pt-5">
            {b.parents && (
              <p className="text-sm leading-relaxed text-[#514943] sm:text-base">
                {b.parents}
              </p>
            )}

            {b.place && (
              <p className="mt-2 text-sm font-semibold text-[#762D45] sm:text-base">
                {b.place}
              </p>
            )}
          </div>
        )}
      </SideCard>

      {/* 5. Invitation line - dark box, sabse zyada contrast */}
      <div className="fam relative mx-auto mt-14 max-w-lg rounded-2xl bg-[#103B40] p-1.5 shadow-[0_10px_28px_rgba(16,59,64,0.28)] sm:mt-16">
        <div className="rounded-xl border border-dashed border-[#C77983]/70 px-6 py-8 sm:px-9">
          <Lotus className="mx-auto mb-4 h-7 w-7" />

          <p className="text-base leading-loose text-[#FFF9EF] sm:text-lg">
            के{' '}
            <span className="block font-display text-3xl font-bold leading-snug text-[#FFF9EF] sm:text-4xl">
              मंगल परिणयोत्सव
            </span>{' '}
            {invite.message}
          </p>
        </div>
      </div>
    </section>
  )
}