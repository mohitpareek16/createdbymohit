import { COURSE } from '../data/studio'

// The festival look of /learn. It changes by itself at midnight India time on the dates in studio.ts.
// To preview one early, open /learn?season=newyear, sankranti, republic or january.
export type SeasonKey = 'newyear' | 'sankranti' | 'republic' | 'january'
export interface Season { key: SeasonKey; name: string; price: string; closing: string }

const LOOK: Record<SeasonKey, Omit<Season, 'key'>> = {
  newyear: { name: 'New Year offer', price: 'New Year price', closing: 'Make 2027 the year clients come to you.' },
  sankranti: { name: 'Makar Sankranti offer', price: 'Sankranti price', closing: 'Let your business fly higher this Sankranti.' },
  republic: { name: 'Republic Day offer', price: 'Republic Day price', closing: 'Build a business that brings its own clients.' },
  january: { name: 'January offer', price: 'January price', closing: 'Start the year with clients coming to you.' },
}

export function season(now = Date.now()): Season {
  let key: SeasonKey = 'january'
  const asked = typeof location === 'undefined' ? '' : new URLSearchParams(location.search).get('season') || ''
  if (asked in LOOK) key = asked as SeasonKey
  else for (const s of COURSE.seasons) if (now < new Date(s.until).getTime()) { key = s.key; break }
  return { key, ...LOOK[key] }
}

export const offerOpen = (now = Date.now()) => now < new Date(COURSE.offerEnds).getTime()
