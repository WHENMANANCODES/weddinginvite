import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { invite } from '../data/invite'

let bgMusic = null

/*
  Palette (taken from the reference invitation)
  blush    #fde6d6  peach sky inside the arch
  ivory    #f7ecd9  card / ground
  lotus    #c93a85  lotus pink
  blossom  #f2a0b4  cherry blossom
  vermilion#c8202f  bridal red
  maroon   #7a0f2c  text
  gold     #c99a3a  zari
  leaf     #5f9a55  topiary / palm green
*/

const BANDHANI = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56'%3E%3Cg fill='%23c99a3a' fill-opacity='.18'%3E%3Ccircle cx='14' cy='14' r='1.6'/%3E%3Ccircle cx='9' cy='14' r='1'/%3E%3Ccircle cx='19' cy='14' r='1'/%3E%3Ccircle cx='14' cy='9' r='1'/%3E%3Ccircle cx='14' cy='19' r='1'/%3E%3C/g%3E%3Cg fill='%23c93a85' fill-opacity='.14'%3E%3Ccircle cx='42' cy='42' r='1.6'/%3E%3Ccircle cx='37' cy='42' r='1'/%3E%3Ccircle cx='47' cy='42' r='1'/%3E%3Ccircle cx='42' cy='37' r='1'/%3E%3Ccircle cx='42' cy='47' r='1'/%3E%3C/g%3E%3C/svg%3E")`

const CORNERS = [
  'top-1.5 left-1.5 border-t border-l',
  'top-1.5 right-1.5 border-t border-r',
  'bottom-1.5 left-1.5 border-b border-l',
  'bottom-1.5 right-1.5 border-b border-r',
]

const PETALS = Array.from({ length: 10 }, (_, i) => ({
  left: `${(i * 43 + 7) % 100}%`,
  delay: `${(i * 1.3) % 12}s`,
  duration: `${9 + (i % 7) * 2}s`,
  rotate: `${i * 31}deg`,
  size: `${8 + (i % 4) * 4}px`,
}))

const SPARKS = Array.from({ length: 18 }, (_, i) => {
  const a = (i / 18) * Math.PI * 2 + (i % 3) * 0.12
  const r = 120 + (i % 5) * 55
  return { dx: Math.cos(a) * r, dy: Math.sin(a) * r, size: 3 + (i % 3) * 2 }
})

const RING_STYLE = { filter: 'drop-shadow(0 0 8px rgba(255,214,120,.8))' }

/* ---------- Decorative SVG pieces ---------- */

function Ring({ className, clip, z }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 100 100"
      className={`${className} pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[min(30vw,140px)] opacity-0`}
      style={{
        ...RING_STYLE,
        zIndex: z,
        clipPath: clip ? 'polygon(0 0, 100% 0, 100% 50%, 0 50%)' : undefined,
      }}
    >
      <defs>
        <linearGradient id="band" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff3c4" />
          <stop offset=".35" stopColor="#e6b84a" />
          <stop offset=".7" stopColor="#b8862a" />
          <stop offset="1" stopColor="#f6dc8a" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="40" fill="none" stroke="url(#band)" strokeWidth="9" />
      <circle cx="50" cy="50" r="44" fill="none" stroke="#fff6d6" strokeOpacity=".55" strokeWidth=".8" />
      <circle cx="50" cy="50" r="36" fill="none" stroke="#7a5512" strokeOpacity=".5" strokeWidth=".8" />
      <path d="M50 3 55 9 50 15 45 9Z" fill="#fff" stroke="#e6b84a" strokeWidth=".8" />
    </svg>
  )
}

// Lotus on a curved stem. `flip` mirrors it for the right-hand side.
function Lotus({ className, style, flip, stem = 110 }) {
  const petals = [-62, -34, -12, 12, 34, 62]
  return (
    <svg
      aria-hidden
      viewBox={`0 0 80 ${stem + 50}`}
      className={`lotus pointer-events-none absolute ${className}`}
      style={{ ...style, transform: flip ? 'scaleX(-1)' : undefined, transformOrigin: 'top center' }}
    >
      <defs>
        <linearGradient id="lp" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#8f1f5e" />
          <stop offset=".6" stopColor="#c93a85" />
          <stop offset="1" stopColor="#f3a8cb" />
        </linearGradient>
      </defs>
      <path
        d={`M40 38 C34 ${stem * 0.5} 46 ${stem * 0.75} 30 ${stem + 45}`}
        stroke="#7a9a55"
        strokeWidth="1.2"
        fill="none"
      />
      <g transform="translate(40 38)">
        {petals.map((r) => (
          <path
            key={r}
            d="M0 0 C-9 -8 -9 -24 0 -34 C9 -24 9 -8 0 0Z"
            fill="url(#lp)"
            stroke="#8f1f5e"
            strokeOpacity=".35"
            strokeWidth=".5"
            transform={`rotate(${r})`}
          />
        ))}
        <path d="M0 0 C-7 -6 -7 -20 0 -28 C7 -20 7 -6 0 0Z" fill="#e060a2" opacity=".9" />
      </g>
    </svg>
  )
}

// Cherry blossom branch
function Branch({ className, flip }) {
  const dots = [
    [18, 20], [34, 44], [14, 70], [40, 92], [22, 118], [46, 138], [30, 160],
  ]
  return (
    <svg
      aria-hidden
      viewBox="0 0 70 190"
      className={`pointer-events-none absolute ${className}`}
      style={{ transform: flip ? 'scaleX(-1)' : undefined }}
    >
      <path d="M62 190 C40 150 52 110 28 70 C16 48 20 28 8 8" stroke="#7a5a48" strokeWidth="1.6" fill="none" />
      <path d="M50 130 C36 118 30 104 18 96" stroke="#7a5a48" strokeWidth="1" fill="none" />
      <path d="M36 82 C26 72 24 60 14 54" stroke="#7a5a48" strokeWidth="1" fill="none" />
      {dots.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="4.2" fill="#f2a0b4" />
          <circle cx={x} cy={y} r="1.4" fill="#d4476f" />
        </g>
      ))}
    </svg>
  )
}

// Round clipped topiary bush
function Bush({ className, style }) {
  return (
    <svg aria-hidden viewBox="0 0 100 100" className={`pointer-events-none absolute ${className}`} style={style}>
      <defs>
        <radialGradient id="bush" cx=".38" cy=".32" r=".8">
          <stop offset="0" stopColor="#8cbd6e" />
          <stop offset=".6" stopColor="#4f8a4a" />
          <stop offset="1" stopColor="#2f5f35" />
        </radialGradient>
        <pattern id="bushdots" width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="7" cy="7" r="4.6" fill="none" stroke="#244d2c" strokeOpacity=".55" strokeWidth="1.2" />
          <circle cx="7" cy="7" r="1" fill="#244d2c" fillOpacity=".7" />
        </pattern>
      </defs>
      <circle cx="50" cy="50" r="48" fill="url(#bush)" />
      <circle cx="50" cy="50" r="48" fill="url(#bushdots)" />
    </svg>
  )
}

// Palm / banana leaves fan
function Leaves({ className, flip }) {
  const rots = [-55, -30, -8, 16, 40]
  return (
    <svg
      aria-hidden
      viewBox="0 0 120 120"
      className={`pointer-events-none absolute ${className}`}
      style={{ transform: flip ? 'scaleX(-1)' : undefined }}
    >
      <g transform="translate(60 118)">
        {rots.map((r, i) => (
          <g key={r} transform={`rotate(${r})`}>
            <path
              d={`M0 0 C-14 -30 -12 -${70 + (i % 2) * 14} 0 -${96 - Math.abs(r) / 4} C12 -${70 + (i % 2) * 14} 14 -30 0 0Z`}
              fill={i % 2 ? '#7fb36a' : '#9bc783'}
              stroke="#4f8a4a"
              strokeOpacity=".5"
              strokeWidth=".8"
            />
            <path d={`M0 0 L0 -${88 - Math.abs(r) / 4}`} stroke="#4f8a4a" strokeOpacity=".6" strokeWidth=".8" />
          </g>
        ))}
      </g>
    </svg>
  )
}

// Chhatri (domed pavilion)
function Chhatri({ className, flip }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 100 90"
      className={`pointer-events-none absolute ${className}`}
      style={{ transform: flip ? 'scaleX(-1)' : undefined }}
    >
      <defs>
        <linearGradient id="dome" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#e6dcc6" />
          <stop offset=".5" stopColor="#f7efe0" />
          <stop offset="1" stopColor="#cfc3a8" />
        </linearGradient>
      </defs>
      <path d="M50 2 V12" stroke="#c99a3a" strokeWidth="2" />
      <circle cx="50" cy="4" r="2.4" fill="#e6b84a" />
      <path d="M14 46 C14 24 34 12 50 12 C66 12 86 24 86 46Z" fill="url(#dome)" stroke="#b9ab8c" strokeWidth=".8" />
      <rect x="10" y="46" width="80" height="7" fill="#e4d8bd" stroke="#b9ab8c" strokeWidth=".6" />
      <rect x="10" y="53" width="80" height="4" fill="#c99a3a" fillOpacity=".55" />
      {[18, 36, 54, 72].map((x) => (
        <rect key={x} x={x} y="57" width="8" height="33" fill="#efe5cf" stroke="#b9ab8c" strokeWidth=".6" />
      ))}
    </svg>
  )
}

// Bride and groom seen from behind
function Couple({ className }) {
  return (
    <svg aria-hidden viewBox="0 0 130 200" className={`pointer-events-none absolute ${className}`}>
      <defs>
        <linearGradient id="lehenga" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9283a" />
          <stop offset="1" stopColor="#a8142a" />
        </linearGradient>
      </defs>
      {/* Bride */}
      <path d="M38 10 C20 18 16 80 4 196 L76 196 C66 80 58 18 38 10Z" fill="url(#lehenga)" />
      <circle cx="38" cy="22" r="10" fill="#2a1410" />
      <path d="M38 8 C18 16 16 70 10 130 L66 130 C60 70 58 16 38 8Z" fill="#e0384a" fillOpacity=".6" />
      <path d="M8 150 H72 M7 160 H73" stroke="#e6b84a" strokeWidth="2" />
      <path d="M28 120 L40 134 L30 146 L44 158" stroke="#f0c878" strokeWidth="2.4" fill="none" />
      {/* Groom */}
      <circle cx="96" cy="26" r="11" fill="#f1d28a" stroke="#d9b45a" strokeWidth=".8" />
      <path d="M80 40 C80 36 112 36 112 40 L116 120 L76 120Z" fill="#f4e2b4" />
      <path d="M76 120 H116 V190 H100 V150 H92 V190 H76Z" fill="#efdcab" />
      <path d="M76 190 H92 V198 H72Z M100 190 H116 V198 H122Z" fill="#8a6a3a" />
      <path d="M78 42 L120 52 L122 96 L104 112 L100 70Z" fill="#b3182c" />
      <path d="M104 112 L68 116 L72 126 L106 122Z" fill="#b3182c" />
      {[[100, 62], [108, 72], [112, 84], [104, 96]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.6" fill="#f0c878" />
      ))}
    </svg>
  )
}

// Mandala watermark (like the one in the reference)
function Mandala({ className }) {
  const outer = Array.from({ length: 16 }, (_, i) => i * 22.5)
  const inner = Array.from({ length: 12 }, (_, i) => i * 30)
  return (
    <svg aria-hidden viewBox="-100 -100 200 200" className={className} fill="none" stroke="#c99a3a">
      <g strokeWidth=".7" strokeOpacity=".5">
        {outer.map((r) => (
          <path key={r} d="M0 -38 C-14 -58 -10 -84 0 -98 C10 -84 14 -58 0 -38Z" transform={`rotate(${r})`} />
        ))}
      </g>
      <g strokeWidth=".6" strokeOpacity=".55">
        {inner.map((r) => (
          <path key={r} d="M0 -20 C-8 -30 -6 -42 0 -50 C6 -42 8 -30 0 -20Z" transform={`rotate(${r})`} />
        ))}
        <circle r="56" strokeDasharray="1.5 2.5" />
        <circle r="36" />
        <circle r="18" />
      </g>
    </svg>
  )
}

// One leaf of the double door (carved haveli door)
function DoorLeaf({ right }) {
  const panel = 'relative grid place-items-center border border-[#e6b84a]/70 bg-[#3a0714]/45 shadow-[inset_0_0_12px_rgba(0,0,0,0.4)]'
  const diamond = <span className="block h-3 w-3 rotate-45 border border-[#e6b84a]/80 bg-[#c93a85]/55" />
  return (
    <div
      className={`${right ? 'doorR origin-right right-0' : 'doorL origin-left left-0'} absolute top-0 h-full w-1/2 shadow-[inset_0_0_30px_rgba(0,0,0,0.5)]`}
      style={{
        background: right
          ? 'linear-gradient(215deg,#8a1236,#5a0d20 55%,#3a0714)'
          : 'linear-gradient(145deg,#8a1236,#5a0d20 55%,#3a0714)',
      }}
    >
      <div className="absolute inset-[7%] flex flex-col gap-[4%]">
        <div className={`${panel} flex-[1.3] rounded-t-[999px]`}>{diamond}</div>
        <div className={`${panel} flex-1`}>{diamond}</div>
        <div className={`${panel} flex-[0.7]`} />
      </div>
      {/* brass studs along the meeting edge */}
      <div
        className="absolute top-0 bottom-0 w-1.5"
        style={{
          [right ? 'left' : 'right']: '2%',
          backgroundImage: 'radial-gradient(circle,#f6dc8a 38%,transparent 44%)',
          backgroundSize: '100% 14px',
        }}
      />
      {/* ring handle */}
      <span
        className="absolute top-[72%] h-6 w-6 rounded-full border-[3px] border-[#e6b84a] shadow-[0_0_8px_rgba(255,214,120,0.6)]"
        style={{ [right ? 'left' : 'right']: '7%' }}
      />
    </div>
  )
}

/* ---------- Component ---------- */

export default function EnvelopeIntro({ onReveal, onDone }) {
  const root = useRef(null)
  const ctx = useRef(null)
  const pulse = useRef(null)
  const timeline = useRef(null)
  const [opened, setOpened] = useState(false)

  useEffect(() => {
    document.body.style.overflow = 'hidden'

    ctx.current = gsap.context(() => {
      gsap.set('.ringL, .ringR', { xPercent: -50, yPercent: -50 })
      gsap.set('.flood', { scale: 0, transformOrigin: '50% 50%' })
      gsap.set('.spark', { opacity: 0 })
      gsap.set('.shock', { opacity: 0, scale: 0.2 })
      gsap.set('.cloud', { opacity: 0 })

      gsap.from('.arch', { y: -30, opacity: 0, duration: 1.4, ease: 'power3.out' })
      gsap.from('.lotus', { y: -40, opacity: 0, duration: 1.4, stagger: 0.12, delay: 0.3, ease: 'power3.out' })
      gsap.from('.couple', { y: 40, opacity: 0, duration: 1.4, delay: 0.2, ease: 'power3.out' })
      gsap.from('.env', { y: 45, opacity: 0, scale: 0.9, duration: 1.4, ease: 'power3.out' })
      gsap.from('.heading', { y: -15, opacity: 0, duration: 1.2, delay: 0.3, ease: 'power2.out' })
      gsap.from('.env-hint', { opacity: 0, y: 10, duration: 0.9, delay: 1.2 })

      gsap.to('.portal-glow', {
        scale: 1.12, opacity: 0.8, duration: 3, repeat: -1, yoyo: true, ease: 'sine.inOut',
      })
      gsap.to('.mandala', { rotation: 360, duration: 140, repeat: -1, ease: 'none' })
      gsap.to('.gold-ring', { rotation: 360, duration: 50, repeat: -1, ease: 'none' })
      gsap.to('.gold-ring-inner', { rotation: -360, duration: 65, repeat: -1, ease: 'none' })
      gsap.to('.lotus', {
        rotation: (i) => (i % 2 ? 3 : -3),
        duration: 3.5, repeat: -1, yoyo: true, ease: 'sine.inOut', stagger: 0.3,
      })
      gsap.to('.floating-light', {
        y: -18, opacity: 0.8, duration: 3, repeat: -1, yoyo: true, stagger: 0.25, ease: 'sine.inOut',
      })

      pulse.current = gsap.to('.seal', {
        scale: 1.08, duration: 1.1, repeat: -1, yoyo: true, ease: 'sine.inOut',
      })
    }, root)

    return () => {
      timeline.current?.kill()
      ctx.current?.revert()
      document.body.style.overflow = ''
    }
  }, [])

  const open = () => {
    if (opened) return
    setOpened(true)
    pulse.current?.kill()
    if (root.current) root.current.style.pointerEvents = 'none'

    if (!bgMusic) {
      bgMusic = new Audio('/music/wedding.mp3')
      bgMusic.loop = true
      bgMusic.volume = 0.4
    }
    bgMusic.play().catch(() => {})

    ctx.current.add(() => {
      gsap.killTweensOf([
        '.portal-glow', '.gold-ring', '.gold-ring-inner', '.mandala', '.lotus', '.floating-light',
      ])

      const ringW = root.current.querySelector('.ringR').offsetWidth
      const off = window.innerWidth * 0.7
      const tl = gsap.timeline({ onComplete: () => onDone?.() })
      timeline.current = tl

      // 1. Seal glows and fades, light leaks through the gap
      tl.to('.env-hint', { opacity: 0, duration: 0.25 }, 0)
      tl.to('.seal', { scale: 1.3, duration: 0.15, ease: 'power2.out' }, 0)
      tl.to('.seal', { scale: 0, opacity: 0, duration: 0.25, ease: 'power2.in' }, 0.15)
      tl.to('.gap-light', { opacity: 1, duration: 0.3 }, 0.15)

      // 2. The two doors swing open, left and right
      tl.to('.doorL', { rotateY: 78, duration: 1.7, ease: 'power3.inOut' }, 0.4)
      tl.to('.doorR', { rotateY: -78, duration: 1.7, ease: 'power3.inOut' }, 0.4)
      tl.to('.gap-light', { opacity: 0, duration: 0.5 }, 1.0)
      tl.fromTo('.card', { scale: 0.8 }, { scale: 1.02, duration: 1.8, ease: 'power2.out' }, 0.4)
      tl.to('.doorL, .doorR', { opacity: 0, duration: 0.4 }, 2.0)
      tl.to('.portal-glow', { scale: 2, opacity: 1, duration: 1.6, ease: 'power2.inOut' }, 0.4)
      tl.to('.mandala', { scale: 1.35, opacity: 0.5, duration: 1.6, ease: 'power2.out' }, 0.4)
      tl.to('.gold-ring', { scale: 1.6, opacity: 0, duration: 1.2, ease: 'power2.in' }, 0.5)
      tl.to('.gold-ring-inner', { scale: 1.4, opacity: 0, duration: 1.2, ease: 'power2.in' }, 0.5)
      tl.to('.couple', { y: 20, duration: 1.4, ease: 'power1.inOut' }, 0.6)

      // 3. Two golden rings sweep in over the doorway and interlock
      tl.fromTo('.ringL', { x: -off, rotate: -200, opacity: 0, scale: 0.6 },
        { x: -ringW * 0.3, rotate: 0, opacity: 1, scale: 1, duration: 1.2, ease: 'back.out(1.3)' }, 1.0)
      tl.fromTo('.ringR', { x: off, rotate: 200, opacity: 0, scale: 0.6 },
        { x: ringW * 0.3, rotate: 0, opacity: 1, scale: 1, duration: 1.2, ease: 'back.out(1.3)' }, 1.0)

      // 4. The moment they join
      tl.fromTo('.shock', { opacity: 0.9, scale: 0.2 },
        { opacity: 0, scale: 5, duration: 1.1, ease: 'power2.out' }, 2.2)
      tl.fromTo('.spark', { x: 0, y: 0, opacity: 1, scale: 1 }, {
        x: (i) => SPARKS[i].dx,
        y: (i) => SPARKS[i].dy,
        opacity: 0,
        scale: 0,
        duration: 1.2,
        ease: 'power2.out',
      }, 2.2)
      tl.to('.ringL, .ringR', { scale: 1.14, duration: 0.25, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 2.25)
      tl.to('.ringL, .ringR', { y: -ringW * 0.1, duration: 0.5, ease: 'sine.inOut' }, 2.7)

      // 5. Pass through: rings grow, golden light floods, clouds part
      tl.to('.ringL', { x: -ringW * 0.3 - 40, scale: 9, opacity: 0, duration: 1.2, ease: 'power3.in' }, 2.85)
      tl.to('.ringR', { x: ringW * 0.3 + 40, scale: 9, opacity: 0, duration: 1.2, ease: 'power3.in' }, 2.85)
      tl.to('.env', { scale: 1.9, opacity: 0, duration: 1, ease: 'power2.in' }, 2.85)
      tl.to('.flood', { scale: 1, duration: 1.1, ease: 'power2.in' }, 2.95)
      tl.fromTo('.cloud', { opacity: 0, x: 0 }, {
        opacity: 0.9,
        x: (i) => (i % 2 ? 1 : -1) * window.innerWidth * 0.55,
        duration: 1.3,
        ease: 'power2.out',
        stagger: 0.06,
      }, 3.55)

      // 6. Reveal the invitation, then lift the veil
      tl.call(() => onReveal?.(), null, 3.95)
      tl.to(root.current, { opacity: 0, duration: 0.9, ease: 'power1.inOut' }, 4.25)
    })
  }

  return (
    <div
      ref={root}
      className="ambient fixed inset-0 z-50 grid touch-none place-items-center overflow-hidden bg-[#f7ecd9]"
    >
      {/* Base: blush peach fading to ivory */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#fde3d2_0%,#fbe9d8_35%,#f6ecd9_70%,#efe2c8_100%)]" />
      <div className="absolute inset-0 opacity-60" style={{ backgroundImage: BANDHANI }} />

      {/* Cusped arch (jharokha) with soft white border */}
      <svg
        aria-hidden
        viewBox="0 0 200 300"
        preserveAspectRatio="none"
        className="arch pointer-events-none absolute left-0 top-0 h-[64%] w-full"
        fill="none"
      >
        <defs>
          <linearGradient id="archfill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fbe0cc" />
            <stop offset="1" stopColor="#f7ecd9" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M4 300 V150 C4 128 14 118 26 112 C40 105 44 92 46 78 C48 50 78 30 100 6 C122 30 152 50 154 78 C156 92 160 105 174 112 C186 118 196 128 196 150 V300"
          fill="url(#archfill)"
          stroke="#ffffff"
          strokeOpacity=".95"
          strokeWidth="5"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M10 300 V152 C10 132 19 123 30 118 C46 110 50 96 52 80 C54 54 82 36 100 14 C118 36 146 54 148 80 C150 96 154 110 170 118 C181 123 190 132 190 152 V300"
          stroke="#c99a3a"
          strokeOpacity=".45"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* Mandala watermark + glow */}
      <div className="portal-glow pointer-events-none absolute left-1/2 top-1/2 h-[min(90vw,750px)] w-[min(90vw,750px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,226,160,0.55)_0%,rgba(255,214,150,0.2)_40%,transparent_72%)]" />
      <Mandala className="mandala pointer-events-none absolute left-1/2 top-1/2 h-[min(104vw,640px)] w-[min(104vw,640px)] -translate-x-1/2 -translate-y-1/2 opacity-70" />

      {/* Slow rings */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[min(80vw,600px)] w-[min(80vw,600px)] -translate-x-1/2 -translate-y-1/2">
        <div className="gold-ring absolute inset-0 rounded-full border border-[#c99a3a]/35" />
        <div className="gold-ring-inner absolute inset-[8%] rounded-full border border-dashed border-[#c93a85]/30" />
      </div>

      {/* Lotuses at the corners */}
      <Lotus className="left-[3%] top-[1.5%] w-[22vw] max-w-[110px]" stem={120} />
      <Lotus className="left-[10%] top-[8%] w-[17vw] max-w-[85px]" stem={90} />
      <Lotus className="right-[3%] top-[1.5%] w-[22vw] max-w-[110px]" stem={120} flip />
      <Lotus className="right-[10%] top-[8%] w-[17vw] max-w-[85px]" stem={90} flip />

      {/* Blossom branches + gold splatter */}
      <Branch className="left-0 top-[44%] w-[14vw] max-w-[70px]" />
      <Branch className="right-0 top-[44%] w-[14vw] max-w-[70px]" flip />
      {[0, 1].map((side) => (
        <span
          key={side}
          className="pointer-events-none absolute top-[58%] h-16 w-16 opacity-70"
          style={{
            [side ? 'right' : 'left']: '6%',
            backgroundImage:
              'radial-gradient(circle,#c99a3a 1.6px,transparent 2px),radial-gradient(circle,#c99a3a 1px,transparent 1.5px)',
            backgroundSize: '14px 17px,9px 11px',
            backgroundPosition: '0 0,4px 6px',
            maskImage: 'radial-gradient(circle,#000 30%,transparent 72%)',
            WebkitMaskImage: 'radial-gradient(circle,#000 30%,transparent 72%)',
          }}
        />
      ))}

      {/* Garden: palms, chhatris, topiary */}
      <Leaves className="bottom-[7%] left-[10%] w-[24vw] max-w-[120px]" />
      <Leaves className="bottom-[7%] right-[10%] w-[24vw] max-w-[120px]" flip />
      <Chhatri className="bottom-[3%] -left-[3%] w-[26vw] max-w-[130px]" />
      <Chhatri className="bottom-[3%] -right-[3%] w-[26vw] max-w-[130px]" flip />
      <Bush className="bottom-[14%] -left-[4%] w-[16vw] max-w-[80px]" />
      <Bush className="bottom-[21%] left-[1%] w-[14vw] max-w-[70px]" />
      <Bush className="bottom-[14%] -right-[4%] w-[16vw] max-w-[80px]" />
      <Bush className="bottom-[21%] right-[1%] w-[14vw] max-w-[70px]" />
      <Bush className="bottom-[0%] left-[26%] w-[17vw] max-w-[84px]" />
      <Bush className="bottom-[0%] right-[26%] w-[17vw] max-w-[84px]" />

      {/* Bride and groom */}
      <Couple className="couple bottom-0 left-1/2 h-[20vh] max-h-[170px] -translate-x-1/2" />

      {/* Soft edge vignette */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(122,15,44,0.12)_100%)]" />

      {/* Gold dust */}
      {Array.from({ length: 14 }, (_, i) => (
        <span
          key={`light-${i}`}
          className="floating-light absolute rounded-full bg-[#e6b84a]"
          style={{
            left: `${(i * 37) % 100}%`,
            top: `${(i * 61) % 100}%`,
            width: `${2 + (i % 4) * 2}px`,
            height: `${2 + (i % 4) * 2}px`,
            opacity: 0.45,
          }}
        />
      ))}

      {/* Rose petals */}
      {PETALS.map((p, i) => (
        <span
          key={`petal-${i}`}
          className="petal pointer-events-none absolute"
          style={{
            left: p.left,
            animationDelay: p.delay,
            animationDuration: p.duration,
            width: p.size,
            height: `${Number.parseInt(p.size) * 1.5}px`,
            '--petal-rotation': p.rotate,
          }}
        />
      ))}

      {/* Thin gold frame */}
      <div className="pointer-events-none absolute inset-2 border border-[#c99a3a]/60 sm:inset-5" />

      {/* Heading */}
      <div className="heading absolute top-[11%] z-10 text-center">
        <p className="font-display text-sm text-[#7a0f2c] sm:text-base">॥ श्री गणेशाय नमः ॥</p>
        <p className="mt-2 font-display text-[0.65rem] tracking-[0.3em] text-[#9a6b1c] uppercase sm:text-sm">
          ✦ A Celebration of Love ✦
        </p>
        <p className="mt-2 font-display text-xs italic tracking-[0.2em] text-[#b3182c] sm:text-sm">
          Wedding Invitation
        </p>
      </div>

      {/* Double door (haveli darwaza) */}
      <button
        type="button"
        onClick={open}
        disabled={opened}
        aria-label="Open invitation"
        className="env relative z-[5] mt-8 block aspect-[3/3.9] w-[min(66vw,20rem)] cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#c99a3a] disabled:cursor-default"
      >
        <svg width="0" height="0" aria-hidden className="absolute">
          <defs>
            <clipPath id="doorArch" clipPathUnits="objectBoundingBox">
              <path d="M0 1 V0.4 C0 0.28 0.1 0.2 0.22 0.145 C0.36 0.085 0.44 0.04 0.5 0 C0.56 0.04 0.64 0.085 0.78 0.145 C0.9 0.2 1 0.28 1 0.4 V1Z" />
            </clipPath>
          </defs>
        </svg>

        <div className="absolute inset-0" style={{ clipPath: 'url(#doorArch)', perspective: 1400 }}>
          {/* What lies beyond the doors */}
          <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_50%_55%,#fffaf0_0%,#ffeeb8_45%,#f2b95a_100%)]">
            <div className="card mt-[18%] grid h-[52%] w-[76%] place-items-center bg-[#fdf6e6] shadow-[0_10px_30px_rgba(122,15,44,0.35)] ring-1 ring-[#c99a3a]/80">
              <div className="relative grid h-[calc(100%-1rem)] w-[calc(100%-1rem)] place-items-center border border-[#c99a3a]/70 px-2">
                {CORNERS.map((c) => (
                  <span key={c} className={`absolute h-3 w-3 border-[#c93a85] ${c}`} />
                ))}
                <div>
                  <p className="text-[0.55rem] tracking-[0.25em] text-[#7a5a1a] uppercase sm:text-xs">
                    Together with our families
                  </p>
                  <p className="my-2 font-display text-[clamp(1rem,5.2vw,1.6rem)] leading-tight text-[#7a0f2c]">
                    {invite.groom} <span className="text-[#c93a85]">&amp;</span> {invite.bride}
                  </p>
                  <p className="text-[0.55rem] tracking-[0.25em] text-[#7a5a1a] uppercase sm:text-xs">
                    invite you to celebrate
                  </p>
                </div>
              </div>
            </div>
          </div>

          <DoorLeaf />
          <DoorLeaf right />

          <span className="gap-light pointer-events-none absolute top-0 left-1/2 h-full w-1 -translate-x-1/2 bg-[linear-gradient(#fff6d6,#ffe08a,#fff6d6)] opacity-0 shadow-[0_0_18px_6px_rgba(255,224,140,0.9)]" />
        </div>

        {/* Arch frame + threshold */}
        <svg
          aria-hidden
          viewBox="0 0 100 130"
          preserveAspectRatio="none"
          className="pointer-events-none absolute -inset-[2%] z-[3] h-[104%] w-[104%]"
          fill="none"
        >
          <path
            d="M0 130 V52 C0 36 10 26 22 19 C36 10 44 5 50 0 C56 5 64 10 78 19 C90 26 100 36 100 52 V130"
            stroke="#fff" strokeOpacity=".92" strokeWidth="9" vectorEffect="non-scaling-stroke"
          />
          <path
            d="M0 130 V52 C0 36 10 26 22 19 C36 10 44 5 50 0 C56 5 64 10 78 19 C90 26 100 36 100 52 V130"
            stroke="#c99a3a" strokeWidth="2.5" vectorEffect="non-scaling-stroke"
          />
        </svg>
        <div className="pointer-events-none absolute -bottom-2 -inset-x-[5%] z-[3] h-2.5 bg-[linear-gradient(#f6dc8a,#b8862a)] shadow-[0_6px_14px_rgba(122,15,44,0.3)]" />

        {/* Gold seal where the doors meet */}
        <div className="seal absolute top-1/2 left-1/2 z-[4] -mt-8 -ml-8 grid h-16 w-16 place-items-center rounded-full bg-[radial-gradient(circle_at_30%_25%,#fff1bd,#e6c458_35%,#bd9129_65%,#785513)] shadow-[0_0_25px_rgba(255,215,100,0.5),0_8px_20px_rgba(0,0,0,0.45)] ring-2 ring-[#c93a85]/80 sm:-mt-10 sm:-ml-10 sm:h-20 sm:w-20">
          <span className="grid h-[78%] w-[78%] place-items-center rounded-full border border-[#4a0a18]/50 font-display text-sm text-[#4a0a18] sm:text-base">
            {invite.groom[0]}&amp;{invite.bride[0]}
          </span>
        </div>
      </button>

      
{/* Interlocking rings */}
      <Ring className="ringL" z={6} />
      <Ring className="ringR" z={7} />
      <Ring className="ringL" z={8} clip />

      {/* Shockwave + sparkles */}
      <span className="shock pointer-events-none absolute left-1/2 top-1/2 z-[8] -ml-24 -mt-24 h-48 w-48 rounded-full border-2 border-[#e6b84a] shadow-[0_0_16px_rgba(255,224,157,0.9)]" />
      {SPARKS.map((s, i) => (
        <span
          key={`spark-${i}`}
          className="spark pointer-events-none absolute left-1/2 top-1/2 z-[8] rounded-full bg-[#fff3c4]"
          style={{
            width: s.size,
            height: s.size,
            marginLeft: -s.size / 2,
            marginTop: -s.size / 2,
            boxShadow: '0 0 10px 2px rgba(255,200,100,.95)',
          }}
        />
      ))}

      {/* Golden-white flood + clouds */}
      <div className="flood pointer-events-none absolute left-1/2 top-1/2 z-[10] aspect-square w-[120vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_center,#fffaf0_0%,#ffeeb8_30%,#f6c76a_62%,#d99432_100%)]" />
      {[0, 1, 2, 3].map((i) => (
        <span
          key={`cloud-${i}`}
          className="cloud pointer-events-none absolute left-1/2 z-[11] -ml-[30vw] h-[28vh] w-[60vw] rounded-full bg-[radial-gradient(ellipse,rgba(255,253,245,0.9)_0%,rgba(255,253,245,0.45)_40%,transparent_72%)]"
          style={{ top: `${18 + i * 18}%` }}
        />
      ))}

      <p className="env-hint absolute bottom-[21%] z-10">
        <span className="tap-glow inline-block rounded-full border border-[#e6b84a] bg-[linear-gradient(180deg,#a8142a,#6a0d27)] px-5 py-2 text-xs font-semibold tracking-[0.3em] whitespace-nowrap text-[#fff3c4] uppercase [text-shadow:0_0_8px_rgba(255,224,140,0.9)]">
          ✦ Tap to open ✦
        </span>
      </p>

      <style>{`
        .preserve-3d { transform-style: preserve-3d; -webkit-transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; -webkit-backface-visibility: hidden; }

        .petal {
          top: -10%;
          border-radius: 100% 0 100% 0;
          background: linear-gradient(135deg, rgba(255,225,200,0.9), rgba(201,58,133,0.55));
          opacity: 0;
          animation: fallingPetal linear infinite;
          will-change: transform, opacity;
        }
        @keyframes fallingPetal {
          0% { transform: translate3d(0,-10vh,0) rotate(var(--petal-rotation)); opacity: 0; }
          10% { opacity: 0.7; }
          85% { opacity: 0.45; }
          100% { transform: translate3d(80px,110vh,0) rotate(calc(var(--petal-rotation) + 720deg)); opacity: 0; }
        }

        .tap-glow { animation: tapGlow 1.8s ease-in-out infinite; }
        @keyframes tapGlow {
          0%, 100% {
            box-shadow: 0 0 10px 2px rgba(255,214,120,0.55), 0 0 22px 6px rgba(230,184,74,0.3), 0 4px 12px rgba(122,15,44,0.35);
            transform: scale(1);
          }
          50% {
            box-shadow: 0 0 18px 5px rgba(255,224,150,0.95), 0 0 42px 14px rgba(255,200,90,0.55), 0 4px 12px rgba(122,15,44,0.35);
            transform: scale(1.05);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .petal { display: none; animation: none; }
          .tap-glow { animation: none; box-shadow: 0 0 16px 4px rgba(255,214,120,0.7); }
        }
      `}</style>
    </div>
  )
}