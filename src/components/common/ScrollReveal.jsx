import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'

export const revealVariants = {
  fadeUp: {
    hidden: { opacity: 0, y: 28 },
    visible: (delay = 0) => ({
      opacity: 1,
      y: 0,
      transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1], delay },
    }),
  },
  slideLeft: {
    hidden: { opacity: 0, x: -32 },
    visible: (delay = 0) => ({
      opacity: 1,
      x: 0,
      transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1], delay },
    }),
  },
  slideRight: {
    hidden: { opacity: 0, x: 32 },
    visible: (delay = 0) => ({
      opacity: 1,
      x: 0,
      transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1], delay },
    }),
  },
}

export default function ScrollReveal({
  children,
  className = '',
  delay = 0,
  variant = revealVariants.fadeUp,
}) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-70px 0px' })

  return (
    <motion.div
      ref={ref}
      variants={variant}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      custom={delay}
      className={className}
    >
      {children}
    </motion.div>
  )
}
