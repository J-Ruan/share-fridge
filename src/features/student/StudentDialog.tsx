import type { ReactNode } from 'react'
import Dialog from '../../components/Dialog'

export default function StudentDialog({
  children,
  ...props
}: {
  title: string
  onClose: () => void
  busy: boolean
  children: ReactNode
}) {
  return (
    <Dialog {...props}>
      <div className="xc-dialog">{children}</div>
    </Dialog>
  )
}
