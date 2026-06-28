import { useEffect, useRef, useState, useCallback } from "react";
import { motion, useScroll, useTransform, useMotionValue, useSpring, animate } from "framer-motion";

/* ─── FONTS ───────────────────────────────────────────────────────────────── */
const FontLoader = () => (
  <style>{`

    @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Mono:ital,wght@0,300;0,400;0,500;1,300&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { background: #060608; font-family: 'Syne', sans-serif; overflow-x: hidden; scroll-behavior: smooth; }
    ::selection { background: #7CFFC4; color: #060608; }
    ::-webkit-scrollbar { width: 3px; }
    ::-webkit-scrollbar-track { background: #060608; }
    ::-webkit-scrollbar-thumb { background: #7CFFC4; border-radius: 2px; }
    .clip-text {
      background: linear-gradient(160deg, #2a2d35 0%, #7CFFC4 45%, #a8fff8 100%);
      -webkit-background-clip: text; -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    .clip-text-white {
      background: linear-gradient(180deg, #4a5060 0%, #C8D8E4 100%);
      -webkit-background-clip: text; -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    .noise-overlay::after {
      content: ''; position: fixed; inset: 0; pointer-events: none; z-index: 9999;
      background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E");
      opacity: 0.3;
    }
    .glow-dot { box-shadow: 0 0 12px #7CFFC4, 0 0 24px #7CFFC455; }
    .card-border { border: 1px solid rgba(124, 255, 196, 0.12); }
    .card-border:hover { border-color: rgba(124, 255, 196, 0.35); }
    @keyframes blink { 0%,100%{opacity:1}50%{opacity:0} }
    .cursor-blink { animation: blink 1.1s step-end infinite; }
    @keyframes float { 0%,100%{transform:translateY(0px)}50%{transform:translateY(-14px)} }
    .float-slow { animation: float 6s ease-in-out infinite; }
    .float-mid { animation: float 4.5s ease-in-out infinite 0.8s; }
    @keyframes spin-slow { to { transform: rotate(360deg); } }
    .spin-slow { animation: spin-slow 20s linear infinite; }
    @keyframes marquee-left { from{transform:translateX(0)}to{transform:translateX(-50%)} }
    @keyframes marquee-right { from{transform:translateX(-50%)}to{transform:translateX(0)} }
    .marquee-left { animation: marquee-left 28s linear infinite; }
    .marquee-right { animation: marquee-right 32s linear infinite; }
    .tag { background: rgba(124,255,196,0.07); border: 1px solid rgba(124,255,196,0.2); border-radius: 100px; padding: 4px 14px; font-family: 'DM Mono', monospace; font-size: clamp(0.65rem, 1vw, 0.8rem); color: #7CFFC4; letter-spacing: 0.05em; }
    .project-img { object-fit: cover; width: 100%; transition: transform 0.6s cubic-bezier(0.25,0.1,0.25,1); }
    .project-img:hover { transform: scale(1.04); }
    .line-across { height: 1px; background: linear-gradient(90deg, transparent, rgba(124,255,196,0.3), transparent); }
  `}</style>
);

/* ─── CURSOR ──────────────────────────────────────────────────────────────── */
function CustomCursor() {
  const cx = useMotionValue(-100), cy = useMotionValue(-100);
  const sx = useSpring(cx, { stiffness: 120, damping: 18 });
  const sy = useSpring(cy, { stiffness: 120, damping: 18 });
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const move = e => { cx.set(e.clientX); cy.set(e.clientY); };
    const over = e => { if (e.target.closest('a,button,[data-hover]')) setHovered(true); };
    const out  = () => setHovered(false);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseover', over);
    window.addEventListener('mouseout', out);
    return () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseover', over); window.removeEventListener('mouseout', out); };
  }, []);

  return (
    <>
      <motion.div style={{ x: sx, y: sy, translateX: '-50%', translateY: '-50%', position: 'fixed', top: 0, left: 0, zIndex: 9998, pointerEvents: 'none', width: hovered ? 48 : 12, height: hovered ? 48 : 12, borderRadius: '50%', background: hovered ? 'rgba(124,255,196,0.15)' : '#7CFFC4', border: hovered ? '1px solid rgba(124,255,196,0.6)' : 'none', transition: 'width 0.25s, height 0.25s, background 0.25s' }} />
      <motion.div style={{ x: cx, y: cy, translateX: '-50%', translateY: '-50%', position: 'fixed', top: 0, left: 0, zIndex: 9997, pointerEvents: 'none', width: 4, height: 4, borderRadius: '50%', background: '#7CFFC4' }} />
    </>
  );
}

/* ─── FADE IN ─────────────────────────────────────────────────────────────── */
function FadeIn({ children, delay = 0, duration = 0.7, y = 30, x = 0, className = '' }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y, x }} whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once: true, margin: '50px' }} transition={{ duration, delay, ease: [0.25, 0.1, 0.25, 1] }}>
      {children}
    </motion.div>
  );
}

/* ─── CONTACT BUTTON ─────────────────────────────────────────────────────── */
function ContactButton({ label = "Let's Talk", href = "#contact" }) {
  return (
    <motion.a href={href} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
      style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', borderRadius: '100px', padding: 'clamp(10px,1.2vw,16px) clamp(24px,3vw,44px)', background: 'linear-gradient(130deg, #061a10 0%, #0a3d22 40%, #062918 100%)', border: '1px solid rgba(124,255,196,0.45)', boxShadow: '0 0 20px rgba(124,255,196,0.12), inset 0 1px 0 rgba(124,255,196,0.2)', color: '#7CFFC4', fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 'clamp(0.75rem,1.2vw,1rem)', letterSpacing: '0.12em', textTransform: 'uppercase', textDecoration: 'none', cursor: 'pointer' }}>
      {label}
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 4l4 4-4 4" stroke="#7CFFC4" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
    </motion.a>
  );
}

/* ─── COUNTER ─────────────────────────────────────────────────────────────── */
function Counter({ to, suffix = '' }) {
  const [val, setVal] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !started.current) {
        started.current = true;
        const ctrl = animate(0, to, { duration: 1.8, ease: 'easeOut', onUpdate: v => setVal(Math.floor(v)) });
        return () => ctrl.stop();
      }
    }, { threshold: 0.5 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [to]);
  return <span ref={ref}>{val}{suffix}</span>;
}

/* ─── HERO SECTION ────────────────────────────────────────────────────────── */
function HeroSection() {
  const [typed, setTyped] = useState('');
  const roles = ['Full-Stack Dev', 'React Engineer', 'Node.js Builder', 'UI Craftsman'];
  const roleIdx = useRef(0), charIdx = useRef(0), deleting = useRef(false);

  useEffect(() => {
    const tick = () => {
      const word = roles[roleIdx.current];
      if (!deleting.current) {
        charIdx.current++;
        setTyped(word.slice(0, charIdx.current));
        if (charIdx.current === word.length) { deleting.current = true; return setTimeout(tick, 1800); }
      } else {
        charIdx.current--;
        setTyped(word.slice(0, charIdx.current));
        if (charIdx.current === 0) { deleting.current = false; roleIdx.current = (roleIdx.current + 1) % roles.length; }
      }
      setTimeout(tick, deleting.current ? 55 : 80);
    };
    const t = setTimeout(tick, 600);
    return () => clearTimeout(t);
  }, []);

  return (
    <section style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden', background: '#060608' }}>
      {/* Grid bg */}
      <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(124,255,196,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(124,255,196,0.03) 1px, transparent 1px)', backgroundSize: '60px 60px', pointerEvents: 'none' }} />
      {/* Glow */}
      <div style={{ position: 'absolute', top: '15%', left: '50%', transform: 'translateX(-50%)', width: 'clamp(300px,50vw,700px)', height: 'clamp(300px,50vw,700px)', borderRadius: '50%', background: 'radial-gradient(circle, rgba(124,255,196,0.07) 0%, transparent 70%)', pointerEvents: 'none' }} />

      {/* Navbar */}
      <FadeIn delay={0} y={-20}>
        <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'clamp(16px,2.5vw,28px) clamp(20px,4vw,56px)', position: 'relative', zIndex: 10 }}>
          <a href="#" style={{ fontWeight: 800, fontSize: 'clamp(1rem,1.6vw,1.3rem)', color: '#7CFFC4', letterSpacing: '0.05em', textDecoration: 'none', fontFamily: "'DM Mono', monospace" }}>MY.PORTFOLIO</a>
          <div style={{ display: 'flex', gap: 'clamp(20px,3vw,48px)' }}>
            {['About', 'Stack', 'Work', 'Contact'].map(l => (
              <a key={l} href={`#${l.toLowerCase()}`} style={{ color: '#8a9aaa', fontSize: 'clamp(0.75rem,1.1vw,0.95rem)', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', textDecoration: 'none', transition: 'color 0.2s' }}
                onMouseEnter={e => e.target.style.color = '#7CFFC4'}
                onMouseLeave={e => e.target.style.color = '#8a9aaa'}>{l}</a>
            ))}
          </div>
          <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#7CFFC4', boxShadow: '0 0 8px #7CFFC4' }} className="glow-dot" />
        </nav>
      </FadeIn>

      {/* Main hero content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 'clamp(20px,4vw,60px) clamp(20px,4vw,56px)', position: 'relative', zIndex: 10 }}>
        <FadeIn delay={0.1} y={20}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: 'clamp(16px,2vw,28px)' }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#7CFFC4' }} className="glow-dot" />
            <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 'clamp(0.7rem,1vw,0.85rem)', color: '#7CFFC4', letterSpacing: '0.15em', textTransform: 'uppercase' }}>Available for work ·</span>
          </div>
        </FadeIn>

        <div style={{ overflow: 'hidden' }}>
          <FadeIn delay={0.2} y={50}>
            <motion.h1
  initial={{ y: 150, opacity: 0 }}
  animate={{ y: 0, opacity: 1 }}
  transition={{
    duration: 1.2,
    ease: [0.22, 1, 0.36, 1]
  }}
  style={{
    fontSize: 'clamp(3.5rem,10vw,10rem)',
    fontWeight: 800,
    lineHeight: 0.9,
    letterSpacing: '-0.03em',
    marginBottom: 'clamp(10px,1.5vw,20px)',
    overflow: 'hidden'
  }}
>
  <motion.span
    className="clip-text-white"
    style={{ display: 'block' }}
    initial={{ y: 150 }}
    animate={{ y: 0 }}
    transition={{ duration: 1, delay: 0.1 }}
  >
    HIMANI
  </motion.span>

  <motion.span
    className="clip-text"
    style={{ display: 'block' }}
    initial={{ y: 150 }}
    animate={{ y: 0 }}
    transition={{ duration: 1, delay: 0.3 }}
  >
    G M
  </motion.span>
</motion.h1>
          </FadeIn>
        </div>

        <FadeIn delay={0.35} y={20}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: 'clamp(12px,2vw,24px)', marginBottom: 'clamp(28px,4vw,52px)' }}>
            <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 'clamp(1rem,2.2vw,1.8rem)', color: '#4a5a6a', fontWeight: 300 }}>→</span>
            <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 'clamp(1rem,2.2vw,1.8rem)', fontWeight: 400, color: '#C8D8E4' }}>{typed}</span>
            <span className="cursor-blink" style={{ fontFamily: "'DM Mono', monospace", fontSize: 'clamp(1rem,2.2vw,1.8rem)', color: '#7CFFC4' }}>_</span>
          </div>
        </FadeIn>

        <div style={{ display: 'flex', alignItems: 'center', gap: 'clamp(16px,3vw,40px)', flexWrap: 'wrap' }}>
          <FadeIn delay={0.45} y={20}><ContactButton /></FadeIn>
          <FadeIn delay={0.55} y={20}>
            <div style={{ display: 'flex', gap: 'clamp(16px,2.5vw,32px)' }}>
              {/*[['3+', 'Years Exp'], ['20+', 'Projects'], ['15+', 'Clients']].map(([n, l]) => (
                <div key={l} style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 'clamp(1.2rem,2.5vw,2rem)', fontWeight: 800, color: '#7CFFC4', lineHeight: 1 }}>{n}</div>
                  <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 'clamp(0.6rem,0.9vw,0.75rem)', color: '#4a5a6a', letterSpacing: '0.08em', textTransform: 'uppercase', marginTop: '4px' }}>{l}</div>
                </div>
              ))*/}
            </div>
          </FadeIn>
        </div>
      </div>
    
      {/* Floating code snippet */}
      <FadeIn delay={0.7} x={40} y={0}>
        <div style={{ position: 'absolute', right: 'clamp(20px,5vw,80px)', top: '50%', transform: 'translateY(-40%)', display: 'none', ...(typeof window !== 'undefined' && window.innerWidth > 900 ? { display: 'block' } : {}) }}
          className="float-slow">
            {/*
          <div style={{ background: 'rgba(12,18,14,0.9)', border: '1px solid rgba(124,255,196,0.2)', borderRadius: '16px', padding: '20px 24px', fontFamily: "'DM Mono', monospace", fontSize: '0.78rem', lineHeight: 1.7, backdropFilter: 'blur(12px)', minWidth: '260px' }}>
            <div style={{ color: '#4a5a6a', marginBottom: '8px', fontSize: '0.7rem', letterSpacing: '0.1em' }}>// stack.config.ts</div>
            <div><span style={{ color: '#7CFFC4' }}>const</span> <span style={{ color: '#C8D8E4' }}>stack</span> <span style={{ color: '#4a5a6a' }}>=</span> {'{'}</div>
            <div style={{ paddingLeft: '16px' }}><span style={{ color: '#a78bfa' }}>frontend</span><span style={{ color: '#4a5a6a' }}>:</span> <span style={{ color: '#fbbf24' }}>'React + TS'</span><span style={{ color: '#4a5a6a' }}>,</span></div>
            <div style={{ paddingLeft: '16px' }}><span style={{ color: '#a78bfa' }}>backend</span><span style={{ color: '#4a5a6a' }}>:</span> <span style={{ color: '#fbbf24' }}>'Node + Express'</span><span style={{ color: '#4a5a6a' }}>,</span></div>
            <div style={{ paddingLeft: '16px' }}><span style={{ color: '#a78bfa' }}>database</span><span style={{ color: '#4a5a6a' }}>:</span> <span style={{ color: '#fbbf24' }}>'PostgreSQL'</span><span style={{ color: '#4a5a6a' }}>,</span></div>
            <div style={{ paddingLeft: '16px' }}><span style={{ color: '#a78bfa' }}>deploy</span><span style={{ color: '#4a5a6a' }}>:</span> <span style={{ color: '#fbbf24' }}>'Vercel + AWS'</span></div>
            <div>{'}'}</div>
          </div>
            */}
        </div>
      </FadeIn>

      {/* Scroll indicator */}
      <div style={{ position: 'absolute', bottom: '32px', left: '50%', transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
        <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '0.65rem', color: '#3a4a5a', letterSpacing: '0.15em', textTransform: 'uppercase' }}>scroll</span>
        <motion.div animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
          style={{ width: '1px', height: '40px', background: 'linear-gradient(180deg, #7CFFC4, transparent)' }} />
      </div>
    </section>
  );
}

/* ─── MARQUEE SECTION ─────────────────────────────────────────────────────── */
function MarqueeSection() {
  const stack1 = ['React', 'TypeScript', 'Next.js', 'Node.js', 'Express', 'PostgreSQL', 'MongoDB', 'REST API', 'Docker', 'AWS'];
  const stack2 = ['Tailwind CSS', 'Framer Motion', 'CI/CD', 'Git', 'Figma', 'Linux', 'Bash'];

  const Pill = ({ label }) => (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', padding: '10px 24px', margin: '0 8px', borderRadius: '100px', border: '1px solid rgba(124,255,196,0.18)', background: 'rgba(124,255,196,0.04)', whiteSpace: 'nowrap', fontFamily: "'DM Mono', monospace", fontSize: 'clamp(0.75rem,1.2vw,0.95rem)', color: '#C8D8E4', letterSpacing: '0.08em' }}>
      <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#7CFFC4', flexShrink: 0, boxShadow: '0 0 6px #7CFFC4' }} />
      {label}
    </div>
  );

  return (
    <section style={{ background: '#060608', padding: 'clamp(40px,6vw,80px) 0', overflow: 'hidden', borderTop: '1px solid rgba(124,255,196,0.06)' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {[stack1, stack2].map((items, ri) => (
          <div key={ri} style={{ overflow: 'hidden' }}>
            <div className={ri === 0 ? 'marquee-left' : 'marquee-right'} style={{ display: 'flex', width: 'max-content' }}>
              {[...items, ...items, ...items, ...items].map((s, i) => <Pill key={i} label={s} />)}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ─── ABOUT SECTION ───────────────────────────────────────────────────────── */
function AboutSection() {
  return (
    <section id="about" style={{ background: '#060608', padding: 'clamp(60px,8vw,120px) clamp(20px,5vw,80px)', position: 'relative' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 'clamp(40px,5vw,80px)', alignItems: 'center' }}>

          {/* Left */}
          <div>
            <FadeIn delay={0} y={30}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                <div style={{ height: '1px', width: '40px', background: '#7CFFC4' }} />
                <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '0.75rem', color: '#7CFFC4', letterSpacing: '0.15em', textTransform: 'uppercase' }}>About me</span>
              </div>
            </FadeIn>
            <FadeIn delay={0.1} y={40}>
              <h2 className="clip-text" style={{ fontSize: 'clamp(2.5rem,6vw,6rem)', fontWeight: 800, lineHeight: 0.95, letterSpacing: '-0.03em', marginBottom: 'clamp(20px,3vw,40px)' }}>
                I BUILD<br />THINGS<br />FOR THE<br />WEB.
              </h2>
            </FadeIn>
            <FadeIn delay={0.25} y={20}>
              <p style={{ fontSize: 'clamp(0.9rem,1.5vw,1.1rem)', color: '#7a8a9a', lineHeight: 1.8, marginBottom: '28px', fontWeight: 400 }}>
                Full-stack developer with great crafting high-performance web applications. I love the intersection of clean code and beautiful UI — building products that are fast, accessible, and genuinely useful.
              </p>
              <p style={{ fontSize: 'clamp(0.9rem,1.5vw,1.1rem)', color: '#5a6a7a', lineHeight: 1.8, marginBottom: '36px' }}>
                Currently open to full-time roles and freelance projects. Let's create something remarkable together.
              </p>
              <ContactButton label="Download CV" href="/himaniresume.pdf" />
            </FadeIn>
          </div>

          {/* Right – stat cards 
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {[
              { n: 20, s: '+', label: 'Projects shipped', sub: 'From MVPs to production apps' },
              { n: 15, s: '+', label: 'Happy clients', sub: 'Startups to enterprise' },
              { n: 98, s: '%', label: 'On-time delivery', sub: 'Always deadline-driven' },
            ].map((item, i) => (
              <FadeIn key={i} delay={0.1 * i + 0.3} x={40} y={0}>
                <div className="card-border" style={{ background: 'rgba(124,255,196,0.03)', borderRadius: '16px', padding: 'clamp(16px,2vw,28px)', display: 'flex', alignItems: 'center', gap: '24px', transition: 'background 0.3s, border-color 0.3s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(124,255,196,0.06)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(124,255,196,0.03)'}>
                  <div style={{ fontSize: 'clamp(2rem,4vw,3.5rem)', fontWeight: 800, color: '#7CFFC4', lineHeight: 1, minWidth: '80px', fontFamily: "'Syne', sans-serif" }}>
                    <Counter to={item.n} suffix={item.s} />
                  </div>
                  <div>
                    <div style={{ fontSize: 'clamp(0.9rem,1.4vw,1.1rem)', fontWeight: 700, color: '#C8D8E4', marginBottom: '4px' }}>{item.label}</div>
                    <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 'clamp(0.65rem,0.9vw,0.8rem)', color: '#4a5a6a' }}>{item.sub}</div>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
          */}
        </div>
      </div>
    </section>
  );
}

/* ─── STACK SECTION ───────────────────────────────────────────────────────── */
function StackSection() {
  const categories = [
    { label: 'Frontend', items: ['JavaScript', 'React', 'Next.js', 'TypeScript', 'Tailwind', 'Framer Motion'] },
    { label: 'Backend', items: ['Node.js','Java', 'Python', 'REST'] },
    { label: 'Database', items: ['PostgreSQL', 'MongoDB','MySQL'] },
    { label: 'DevOps', items: ['Docker', 'AWS', 'GitHub Actions'] },
  ];

  return (
    <section id="stack" style={{ background: '#F5F4F0', borderRadius: 'clamp(32px,4vw,60px) clamp(32px,4vw,60px) 0 0', padding: 'clamp(60px,8vw,120px) clamp(20px,5vw,80px)', marginTop: '-2px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <FadeIn delay={0} y={30}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 'clamp(40px,6vw,80px)', flexWrap: 'wrap', gap: '20px' }}>
            <h2 style={{ fontSize: 'clamp(2.8rem,7vw,8rem)', fontWeight: 800, lineHeight: 0.9, letterSpacing: '-0.03em', color: '#060608' }}>TECH<br />STACK</h2>
            <p style={{ fontSize: 'clamp(0.85rem,1.3vw,1rem)', color: '#8a8a8a', maxWidth: '280px', lineHeight: 1.7, fontWeight: 400 }}>The tools I use daily to build fast, reliable, and beautiful products.</p>
          </div>
        </FadeIn>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
          {categories.map((cat, ci) => (
            <FadeIn key={ci} delay={ci * 0.1} y={30}>
              <div style={{ background: '#ffffff', borderRadius: '20px', padding: 'clamp(20px,2.5vw,32px)', border: '1px solid rgba(6,6,8,0.06)', transition: 'transform 0.3s, box-shadow 0.3s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 16px 40px rgba(0,0,0,0.08)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#7CFFC4', boxShadow: '0 0 8px rgba(124,255,196,0.6)' }} />
                  <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '0.75rem', color: '#060608', fontWeight: 500, letterSpacing: '0.1em', textTransform: 'uppercase' }}>{cat.label}</span>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {cat.items.map(item => (
                    <span key={item} style={{ background: '#F5F4F0', borderRadius: '100px', padding: '5px 14px', fontSize: 'clamp(0.7rem,1vw,0.85rem)', fontWeight: 600, color: '#060608', letterSpacing: '0.02em' }}>{item}</span>
                  ))}
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── PROJECTS SECTION ────────────────────────────────────────────────────── */
const projects = [
  {
    num: '01', name: 'MealMind', category: 'Recommendation system ·',
    desc: 'Recipe Recommendation system based on ingridients inputs using cosine similarty and TF-IDF Vectorization.',
    tags: ['Python', 'React.js', 'Flask', 'Machine Learning'],
    color: '#7CFFC4',
    img: '/MealMindhome.png',
    img2: '/mealmind2.png',
    link: '#', // Add your project link here
  },
  {
    num: '02', name: 'DateWave', category: ' Dating App · Rank Based',
    desc: 'Intelligent drag-and-drop form builder. AI generates forms from plain text, predicts drop-off points, and auto-suggests conditional logic. Stripe billing included.',
    tags: ['React', 'Node.js', 'OpenAI API', 'Stripe'],
    color: '#a78bfa',
    img: '/datewave.png',
    img2: '/datewave2.png',
    link: '#', // Add your project link here
  },
  {
    num: '03', name: 'Get A Coder', category: 'Freelancing · Web App',
    desc: 'Full-featured e-commerce platform with live inventory, multi-vendor support, real-time order tracking and a CMS-powered storefront. 99.9% uptime on AWS.',
    tags: ['Next.js', 'MongoDB', 'Redis', 'AWS'],
    color: '#fbbf24',
    img: '/getacoder.png',
    img2: '/getacoder3.png',
    link: '#', // Add your project link here
  },
];

function ProjectCard({ project, index, total }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const targetScale = 1 - (total - 1 - index) * 0.04;
  const scale = useTransform(scrollYProgress, [0, 1], [1, targetScale]);

  return (
    <div ref={ref} style={{ height: '90vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'sticky', top: `${index * 24 + 80}px` }}>
      <motion.div style={{ scale, width: '100%', maxWidth: '1100px', transformOrigin: 'top center' }}>
        <div className="card-border" style={{ background: '#0a0c0e', borderRadius: 'clamp(24px,3vw,48px)', padding: 'clamp(20px,3vw,40px)', border: `1px solid rgba(${project.color === '#7CFFC4' ? '124,255,196' : project.color === '#a78bfa' ? '167,139,250' : '251,191,36'},0.18)` }}>
          {/* Top row */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'clamp(16px,2.5vw,32px)', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 'clamp(12px,2vw,24px)', flexWrap: 'wrap' }}>
              <span style={{ fontSize: 'clamp(3rem,7vw,7rem)', fontWeight: 800, color: project.color, lineHeight: 1, opacity: 0.4, fontFamily: "'DM Mono', monospace" }}>{project.num}</span>
              <div>
                <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 'clamp(0.65rem,1vw,0.8rem)', color: '#4a5a6a', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '4px' }}>{project.category}</div>
                <div style={{ fontSize: 'clamp(1.4rem,3vw,2.8rem)', fontWeight: 800, color: '#C8D8E4', lineHeight: 1 }}>{project.name}</div>
              </div>
            </div>
            <motion.a href={project.link} target="_blank" rel="noopener noreferrer" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', borderRadius: '100px', padding: '10px 24px', border: `1px solid ${project.color}44`, color: project.color, fontWeight: 600, fontSize: 'clamp(0.7rem,1vw,0.85rem)', letterSpacing: '0.1em', textTransform: 'uppercase', textDecoration: 'none', background: `${project.color}08`, fontFamily: "'Syne', sans-serif" }}>
              View Project ↗
            </motion.a>
          </div>

          {/* Images + desc */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: 'clamp(10px,1.5vw,20px)', alignItems: 'start' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(8px,1.2vw,16px)' }}>
              <div style={{ overflow: 'hidden', borderRadius: 'clamp(12px,1.5vw,20px)', height: 'clamp(150px,18vw,280px)', background: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <img src={project.img} alt={project.name} loading="lazy" style={{ height: '100%', width: '100%', objectFit: 'contain', objectPosition:'center'}} />
              </div>
              <div style={{ overflow: 'hidden', borderRadius: 'clamp(12px,1.5vw,20px)', height: 'clamp(150px,18vw,280px)', background: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <img src={project.img2} alt={`${project.name} 2`} loading="lazy" style={{ height: '100%', width: '100%', objectFit: 'contain', objectPosition:'center'}} />
              </div>
              <div style={{ background: '#0d1117', borderRadius: 'clamp(12px,1.5vw,20px)', padding: 'clamp(12px,1.5vw,20px)', border: '1px solid rgba(255,255,255,0.04)' }}>
                <p style={{ fontSize: 'clamp(0.8rem,1.2vw,0.95rem)', color: '#6a7a8a', lineHeight: 1.7, marginBottom: '14px' }}>{project.desc}</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {project.tags.map(t => (
                    <span key={t} className="tag">{t}</span>
                  ))}
                </div>
              </div>
            </div>
            <div style={{ overflow: 'hidden', borderRadius: 'clamp(12px,1.5vw,20px)', height: 'clamp(350px,40vw,550px)', background: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'sticky', top: '80px' }}>
              <img src={project.img2} alt={project.name} loading="lazy" className="project-img" style={{ height: '100%', width: '100%', objectFit: 'contain', objectPosition:'center' }} />
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function ProjectsSection() {
  return (
    <section id="work" style={{ background: '#060608', padding: 'clamp(60px,6vw,100px) clamp(20px,5vw,80px)', position: 'relative', zIndex: 10 }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <FadeIn delay={0} y={30}>
          <div style={{ marginBottom: 'clamp(40px,5vw,60px)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
              <div style={{ height: '1px', width: '40px', background: '#7CFFC4' }} />
              <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '0.75rem', color: '#7CFFC4', letterSpacing: '0.15em', textTransform: 'uppercase' }}>Selected work</span>
            </div>
            <h2 style={{ fontSize: 'clamp(3rem,8vw,9rem)', fontWeight: 800, lineHeight: 0.9, letterSpacing: '-0.03em' }}>
              <span className="clip-text-white">FEATURED</span><br />
              <span className="clip-text">PROJECTS</span>
            </h2>
          </div>
        </FadeIn>
        {projects.map((p, i) => <ProjectCard key={p.num} project={p} index={i} total={projects.length} />)}
      </div>
    </section>
  );
}

/* ─── CONTACT SECTION ─────────────────────────────────────────────────────── */
function ContactSection() {
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', msg: '' });

  const submit = e => { e.preventDefault(); setSent(true); };

  return (
    <section id="contact" style={{ background: '#F5F4F0', borderRadius: 'clamp(32px,4vw,60px) clamp(32px,4vw,60px) 0 0', padding: 'clamp(60px,8vw,120px) clamp(20px,5vw,80px)' }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
        <FadeIn delay={0} y={30}>
          <h2 style={{ fontSize: 'clamp(3rem,7vw,8rem)', fontWeight: 800, lineHeight: 0.9, letterSpacing: '-0.03em', color: '#060608', marginBottom: 'clamp(12px,2vw,20px)' }}>LET'S<br />WORK.</h2>
          <p style={{ fontSize: 'clamp(0.9rem,1.4vw,1.1rem)', color: '#8a8a8a', marginBottom: 'clamp(40px,5vw,60px)', maxWidth: '480px', lineHeight: 1.7 }}>
            Open to full-time roles, freelance projects, and interesting collaborations. Drop me a message.
          </p>
        </FadeIn>

        {!sent ? (
          <FadeIn delay={0.15} y={30}>
            <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                {[['name','Name','text'], ['email','Email','email']].map(([f, pl, tp]) => (
                  <input key={f} type={tp} placeholder={pl} required value={form[f]} onChange={e => setForm(p => ({ ...p, [f]: e.target.value }))}
                    style={{ background: '#ffffff', border: '1px solid rgba(6,6,8,0.1)', borderRadius: '12px', padding: '16px 20px', fontSize: '1rem', fontFamily: "'Syne', sans-serif", fontWeight: 500, color: '#060608', outline: 'none', transition: 'border-color 0.2s' }}
                    onFocus={e => e.target.style.borderColor = '#7CFFC4'}
                    onBlur={e => e.target.style.borderColor = 'rgba(6,6,8,0.1)'} />
                ))}
              </div>
              <textarea placeholder="Your message..." required rows={5} value={form.msg} onChange={e => setForm(p => ({ ...p, msg: e.target.value }))}
                style={{ background: '#ffffff', border: '1px solid rgba(6,6,8,0.1)', borderRadius: '12px', padding: '16px 20px', fontSize: '1rem', fontFamily: "'Syne', sans-serif", fontWeight: 500, color: '#060608', resize: 'vertical', outline: 'none', transition: 'border-color 0.2s' }}
                onFocus={e => e.target.style.borderColor = '#7CFFC4'}
                onBlur={e => e.target.style.borderColor = 'rgba(6,6,8,0.1)'} />
              <div>
                <motion.button type="submit" whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                  style={{ borderRadius: '100px', padding: '16px 44px', background: '#060608', color: '#7CFFC4', fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: '0.95rem', letterSpacing: '0.1em', textTransform: 'uppercase', border: 'none', cursor: 'pointer' }}>
                  Send Message →
                </motion.button>
              </div>
            </form>
          </FadeIn>
        ) : (
          <FadeIn delay={0} y={20}>
            <div style={{ background: '#ffffff', borderRadius: '20px', padding: '48px', textAlign: 'center', border: '1px solid rgba(124,255,196,0.4)' }}>
              <div style={{ fontSize: '3rem', marginBottom: '16px' }}>✓</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#060608', marginBottom: '8px' }}>Message sent!</div>
              <div style={{ color: '#8a8a8a', fontFamily: "'DM Mono', monospace", fontSize: '0.85rem' }}>I'll get back to you within 24 hours.</div>
            </div>
          </FadeIn>
        )}

        {/* Social links */}
        <FadeIn delay={0.3} y={20}>
          <div style={{ display: 'flex', gap: '16px', marginTop: 'clamp(40px,5vw,60px)', flexWrap: 'wrap' }}>
            {[
              { label: 'GitHub', text: 'github.com/himanigm', href: 'https://github.com/himanigm', target: '_blank' },
              { label: 'LinkedIn', text: 'linkedin.com/in/himanigm', href: 'https://linkedin.com/in/arjun', target: '_blank' },
              { label: 'Email', text: 'himanigowda4@gmail.com', href: 'mailto:himanigowda4@gmail.com', target: '_self' }
            ].map(({ label, text, href, target }) => (
              <a key={label} href={href} target={target} rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#ffffff', borderRadius: '100px', padding: '10px 20px', textDecoration: 'none', border: '1px solid rgba(6,6,8,0.08)', transition: 'all 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = '#7CFFC4'; e.currentTarget.style.background = '#060608'; e.currentTarget.querySelector('span').style.color = '#7CFFC4'; e.currentTarget.querySelector('small').style.color = '#4a5a6a'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(6,6,8,0.08)'; e.currentTarget.style.background = '#ffffff'; e.currentTarget.querySelector('span').style.color = '#060608'; e.currentTarget.querySelector('small').style.color = '#8a8a8a'; }}>
                <span style={{ fontWeight: 700, fontSize: '0.85rem', color: '#060608', transition: 'color 0.2s' }}>{label}</span>
                <small style={{ fontFamily: "'DM Mono', monospace", fontSize: '0.7rem', color: '#8a8a8a', transition: 'color 0.2s' }}>{text}</small>
              </a>
            ))}
          </div>
        </FadeIn>
      </div>

      {/* Footer */}
      <div style={{ maxWidth: '1000px', margin: 'clamp(60px,8vw,100px) auto 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(6,6,8,0.08)', paddingTop: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '0.75rem', color: '#aaa', letterSpacing: '0.08em' }}>© 2026 Arjun Kumar</span>
        <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '0.75rem', color: '#aaa' }}>Built with React + Framer Motion</span>
      </div>
    </section>
  );
}

/* ─── APP ─────────────────────────────────────────────────────────────────── */
export default function App() {
  return (
    <div className="noise-overlay" style={{ background: '#060608', overflowX: 'clip' }}>
      <FontLoader />
      <CustomCursor />
      <HeroSection />
      <MarqueeSection />
      <AboutSection />
      <StackSection />
      <ProjectsSection />
      <ContactSection />
    </div>
  );
}
