import { useEffect, useState } from 'react'
import { X } from 'lucide-react'

const IN_APP = /FBAN|FBAV|FB_IAB|Instagram|Messenger|musical_ly|Bytedance|Snapchat|\bLine\//i

/** Links opened inside Facebook, Messenger and similar apps cannot save files. */
export function InAppNotice() {
  const [show, setShow] = useState(false)
  const [copied, setCopied] = useState(false)
  useEffect(() => setShow(IN_APP.test(navigator.userAgent)), [])
  if (!show) return null

  const { host, pathname, href } = window.location
  const android = /Android/i.test(navigator.userAgent)
  const action = 'min-h-10 shrink-0 cursor-pointer rounded-md bg-marker px-3 py-2 text-sm font-bold text-forest'
  return (
    <div role="alert" className="no-print relative z-50 flex items-center gap-3 bg-[#07261a] px-4 py-2.5 text-sm text-white">
      <p className="min-w-0 flex-1 leading-snug">
        Downloads may not work inside this app. Open the page in {android ? 'Chrome' : 'Safari'} first.
      </p>
      {android ? (
        <a href={`intent://${host}${pathname}#Intent;scheme=https;end`} className={action}>Open</a>
      ) : (
        <button
          type="button"
          className={action}
          onClick={() => navigator.clipboard?.writeText(href).then(() => setCopied(true), () => {})}
        >
          {copied ? 'Copied' : 'Copy link'}
        </button>
      )}
      <button type="button" aria-label="Close" onClick={() => setShow(false)} className="-mr-2 flex h-10 w-9 shrink-0 cursor-pointer items-center justify-center">
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}
