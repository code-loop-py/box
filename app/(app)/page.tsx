import type { Metadata } from 'next'
import { PanelGeneralView } from '@/components/features/dashboard/panel-general-view'

export const metadata: Metadata = {
  title: 'Panel general · BOX',
}

export default function Page() {
  return <PanelGeneralView />
}
