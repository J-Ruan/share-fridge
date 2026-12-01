import type { ReactNode } from 'react'
import { Inbox } from 'lucide-react'
import Dialog from '../../components/Dialog'
import type { SlotStatus, OrderStatus } from '../../store'
import { orderLabels, statusLabels } from '../../store'

export type View =
  | 'overview'
  | 'devices'
  | 'slots'
  | 'orders'
  | 'temperature'
  | 'analytics'
  | 'controls'
export type ConfirmAction = {
  title: string
  description: string
  label: string
  perform: () => Promise<unknown>
  success: string
  danger?: boolean
}
export type Confirm = (action: ConfirmAction) => void
export const money = (value: number) =>
  value.toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
export const time = (value: number) =>
  new Intl.DateTimeFormat('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(value)

export function Status({ status }: { status: SlotStatus | OrderStatus }) {
  const label =
    status in statusLabels
      ? statusLabels[status as SlotStatus]
      : orderLabels[status as OrderStatus]
  return (
    <span className={'ad-status ad-status-' + status}>
      <i />
      {label}
    </span>
  )
}

export function Empty({ title, detail }: { title: string; detail?: string }) {
  return (
    <div className="ad-empty">
      <Inbox size={28} strokeWidth={1.4} />
      <strong>{title}</strong>
      {detail && <span>{detail}</span>}
    </div>
  )
}

export function Panel({
  title,
  aside,
  children,
  className = '',
}: {
  title: string
  aside?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section className={'ad-panel ' + className}>
      <div className="ad-panel-head">
        <h2>{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  )
}

export function TableScroll({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div
      className="ad-table-scroll"
      role="region"
      aria-label={label}
      tabIndex={0}
    >
      {children}
    </div>
  )
}

export function Modal({
  children,
  ...props
}: {
  title: string
  children: ReactNode
  onClose: () => void
  busy?: boolean
}) {
  return (
    <Dialog {...props}>
      <div className="ad-modal">{children}</div>
    </Dialog>
  )
}
