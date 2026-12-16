import type { Metadata } from 'next'
import { AthleteHomeView } from '@/components/features/athlete-home/athlete-home-view'

export const metadata: Metadata = {
  title: 'Inicio · BOX',
}

export default function AthleteHomePage() {
  return <AthleteHomeView />
}
