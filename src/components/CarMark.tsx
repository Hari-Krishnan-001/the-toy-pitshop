import { motion, useReducedMotion } from 'framer-motion'

export function CarMark() {
  const reduceMotion = useReducedMotion()

  return (
    <motion.svg
      className="car-mark"
      viewBox="0 0 180 64"
      role="img"
      aria-label="The Toy Pitshop car emblem"
      initial={reduceMotion ? false : { x: -12, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: 'easeOut' }}
    >
      <path d="M19 39h12l13-17c2-3 5-4 9-4h47c5 0 9 2 13 6l13 15h17c5 0 9 4 9 9v4H13v-4c0-5 2-9 6-9Z" fill="currentColor" />
      <path d="m53 22-11 15h43V22H53Zm38 0v15h28l-12-12c-3-2-5-3-9-3H91Z" fill="#111" opacity=".88" />
      <circle cx="43" cy="51" r="9" fill="#090909" stroke="#e8e8e8" strokeWidth="3" />
      <circle cx="133" cy="51" r="9" fill="#090909" stroke="#e8e8e8" strokeWidth="3" />
      <path d="M8 58h160" stroke="#e63b35" strokeWidth="2" strokeLinecap="round" />
    </motion.svg>
  )
}