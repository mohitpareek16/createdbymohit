import { motion } from 'framer-motion'
import { ReactNode, useEffect } from 'react'

export default function PageWrapper({ children }: { children: ReactNode }) {
  useEffect(() => {
    const m = document.querySelector('main')
    if (m) { m.id = 'main'; m.setAttribute('tabindex', '-1') }
  }, [])
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  )
}
