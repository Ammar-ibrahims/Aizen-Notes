import React, { useRef } from 'react';
import { motion, useReducedMotion, useInView } from 'framer-motion';

// Fades + lifts its children into view when scrolled to
export default function Reveal({ children, delay = 0, y = 40, as = 'div', className, style, once = true, amount = 0.2 }) {
  const reduce = useReducedMotion();
  const Comp = motion[as] || motion.div;
  return (
    <Comp
      className={className}
      style={style}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, amount }}
      transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay }}
    >
      {children}
    </Comp>
  );
}

// Splits a line of text into words that slide up one after another
export function SplitText({ text, className, delay = 0, stagger = 0.06, style }) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  // Watch the visible wrapper (the words themselves start hidden below their mask)
  const inView = useInView(ref, { once: true, amount: 0.2 });
  const words = String(text).split(' ');
  return (
    <span ref={ref} className={className} style={{ display: 'inline-block', ...style }} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} className="reveal-mask" style={{ display: 'inline-block', verticalAlign: 'top', paddingBottom: '0.08em' }} aria-hidden="true">
          <motion.span
            style={{ display: 'inline-block' }}
            initial={reduce ? false : { y: '110%' }}
            animate={reduce || inView ? { y: 0 } : { y: '110%' }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: delay + i * stagger }}
          >
            {w}{i < words.length - 1 ? '\u00A0' : ''}
          </motion.span>
        </span>
      ))}
    </span>
  );
}
