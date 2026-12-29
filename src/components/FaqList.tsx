import { ChevronDown } from 'lucide-react'
import { Faq } from '../config/site'

export function FaqList({ faqs }: { faqs: Faq[] }) {
  return (
    <div className="border-t border-forest/20">
      {faqs.map((f) => (
        <details key={f.q} className="group border-b border-forest/20">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold text-slate-900 [&::-webkit-details-marker]:hidden">
            {f.q}
            <ChevronDown className="h-5 w-5 shrink-0 text-leaf transition-transform group-open:rotate-180" />
          </summary>
          <p className="max-w-[68ch] pb-5 leading-relaxed text-slate-700">{f.a}</p>
        </details>
      ))}
    </div>
  )
}
