import React, { memo } from 'react'
import { El, LOGO, PAGE_H, PAGE_W, Page, fontCss } from './model'

const BORDER_RADIUS = 26

export function BorderArt({ border }: { border: Page['border'] }) {
  const { style, color, width: w, margin: m } = border
  if (style === 'none') return null
  const line = { fill: 'none', stroke: color, strokeWidth: w }
  const box = (inset: number, rx = 0, extra: React.SVGProps<SVGRectElement> = {}) => (
    <rect
      key={`${inset}-${rx}`}
      x={m + inset} y={m + inset}
      width={PAGE_W - 2 * (m + inset)} height={PAGE_H - 2 * (m + inset)}
      rx={rx} {...line} {...extra}
    />
  )
  const [x0, y0, x1, y1] = [m, m, PAGE_W - m, PAGE_H - m]
  const thin = { strokeWidth: Math.max(0.75, w * 0.5) }
  const r = BORDER_RADIUS
  let art: React.ReactNode
  switch (style) {
    case 'double': art = [box(0), box(w * 2 + 3, 0, thin)]; break
    case 'triple': art = [box(0, 0, thin), box(w + 3.5), box(w * 2 + 8, 0, thin)]; break
    case 'dashed': art = box(0, 0, { strokeDasharray: `${w * 5 + 4} ${w * 3 + 3}` }); break
    case 'rounded': art = box(0, r); break
    case 'roundedDouble': art = [box(0, r), box(w * 2 + 4, r - 6, thin)]; break
    case 'concave': {
      const path = (i: number) => {
        const [a, b, c, d] = [x0 + i, y0 + i, x1 - i, y1 - i]
        return `M${a + r},${b}H${c - r}A${r},${r} 0 0 0 ${c},${b + r}V${d - r}A${r},${r} 0 0 0 ${c - r},${d}H${a + r}A${r},${r} 0 0 0 ${a},${d - r}V${b + r}A${r},${r} 0 0 0 ${a + r},${b}Z`
      }
      art = [<path key="a" d={path(0)} {...line} />, <path key="b" d={path(w * 2 + 4)} {...line} {...thin} />]
      break
    }
    case 'corners': {
      const l = 90
      art = (
        <path
          {...line} strokeWidth={w * 2}
          d={`M${x0},${y0 + l}V${y0}H${x0 + l}M${x1 - l},${y0}H${x1}V${y0 + l}M${x1},${y1 - l}V${y1}H${x1 - l}M${x0 + l},${y1}H${x0}V${y1 - l}`}
        />
      )
      break
    }
    case 'crossed': {
      const o = Math.min(18, m)
      art = (
        <path
          {...line}
          d={`M${x0 - o},${y0}H${x1 + o}M${x0 - o},${y1}H${x1 + o}M${x0},${y0 - o}V${y1 + o}M${x1},${y0 - o}V${y1 + o}`}
        />
      )
      break
    }
    case 'certificate': {
      const s = 30
      const corner = (x: number, y: number) => (
        <g key={`${x}-${y}`}>
          <rect x={x} y={y} width={s} height={s} fill="#fff" stroke={color} strokeWidth={w} />
          <rect x={x + s / 2 - 5} y={y + s / 2 - 5} width={10} height={10} fill={color} transform={`rotate(45 ${x + s / 2} ${y + s / 2})`} />
        </g>
      )
      art = [box(0, 0, { strokeWidth: w * 2 }), box(w * 2 + 6, 0, thin),
        corner(x0, y0), corner(x1 - s, y0), corner(x0, y1 - s), corner(x1 - s, y1 - s)]
      break
    }
    case 'logo':
      art = ['#0b6b2a', '#f2d21b', '#d3202a'].map((c, i) =>
        box(i * (w * 1.5 + 0.5), 0, { stroke: c, strokeWidth: w * 1.5 }))
      break
    default: art = box(0)
  }
  return (
    <svg
      aria-hidden="true" width={PAGE_W} height={PAGE_H} viewBox={`0 0 ${PAGE_W} ${PAGE_H}`}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    >
      {art}
    </svg>
  )
}

export const boxStyle = (el: El): React.CSSProperties => ({
  position: 'absolute',
  left: el.x,
  top: el.y,
  width: el.w,
  height: el.type === 'text' ? undefined : el.h,
  transform: el.rot ? `rotate(${el.rot}deg)` : undefined,
  opacity: el.opacity,
})

export const textCss = (el: Extract<El, { type: 'text' }>): React.CSSProperties => ({
  fontFamily: fontCss(el.font),
  fontSize: el.size,
  fontWeight: el.bold ? 700 : 400,
  fontStyle: el.italic ? 'italic' : undefined,
  textDecoration: el.underline ? 'underline' : undefined,
  textUnderlineOffset: '0.18em',
  color: el.color,
  textAlign: el.align,
  lineHeight: el.lineHeight,
  letterSpacing: el.spacing ? `${el.spacing}px` : undefined,
  overflowWrap: 'break-word',
  whiteSpace: 'pre-wrap',
  minHeight: `${el.lineHeight}em`,
})

const DASH = { solid: undefined, double: undefined, dashed: [4, 3], dotted: [0.01, 2.2] }

export const ElementArt = memo(function ElementArt({ el }: { el: El }) {
  if (el.type === 'text')
    return <div className="studio-text" style={textCss(el)} dangerouslySetInnerHTML={{ __html: el.html }} />

  if (el.type === 'image')
    return <img src={el.src} alt="" draggable={false} style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />

  if (el.type === 'shape') {
    const w = el.strokeWidth
    const dash = DASH[el.dash]?.map((d) => d * Math.max(w, 1)).join(' ')
    const common = {
      stroke: el.stroke, strokeWidth: w, strokeDasharray: dash,
      strokeLinecap: el.dash === 'dotted' ? ('round' as const) : ('butt' as const),
    }
    if (el.shape === 'line')
      return (
        <svg width="100%" height="100%" style={{ display: 'block', overflow: 'visible' }}>
          {el.dash === 'double' ? (
            <>
              <line x1="0" x2="100%" y1={-w} y2={-w} {...common} />
              <line x1="0" x2="100%" y1={w + 1} y2={w + 1} {...common} />
            </>
          ) : (
            <line x1="0" x2="100%" y1="50%" y2="50%" {...common} />
          )}
        </svg>
      )
    const inner = (inset: number, extra = {}) =>
      el.shape === 'ellipse' ? (
        <ellipse
          cx={el.w / 2} cy={el.h / 2}
          rx={Math.max(0, el.w / 2 - inset)} ry={Math.max(0, el.h / 2 - inset)}
          fill={el.fill} {...common} {...extra}
        />
      ) : (
        <rect
          x={inset} y={inset}
          width={Math.max(0, el.w - inset * 2)} height={Math.max(0, el.h - inset * 2)}
          rx={Math.max(0, Math.min(el.radius, el.w / 2, el.h / 2) - (inset > w ? inset : 0))}
          fill={el.fill} {...common} {...extra}
        />
      )
    return (
      <svg width="100%" height="100%" style={{ display: 'block', overflow: 'visible' }}>
        {inner(w / 2)}
        {el.dash === 'double' && inner(w * 2.5 + 1, { fill: 'none' })}
      </svg>
    )
  }

  return (
    <table
      style={{
        width: '100%', height: '100%', borderCollapse: 'collapse', tableLayout: 'fixed',
        fontFamily: fontCss(el.font), fontSize: el.size, color: el.color, textAlign: el.align, lineHeight: 1.35,
      }}
    >
      <colgroup>{el.cols.map((c, i) => <col key={i} style={{ width: `${c * 100}%` }} />)}</colgroup>
      <tbody>
        {el.cells.map((cells, r) => (
          <tr key={r}>
            {cells.map((cell, c) => {
              const head = (el.headRow && r === 0) || (el.headCol && c === 0)
              return (
                <td
                  key={c} data-cell={`${r}-${c}`}
                  style={{
                    border: `1px solid ${el.line}`, padding: `${el.pad}px 10px`, whiteSpace: 'pre-line',
                    overflowWrap: 'break-word', verticalAlign: 'middle', fontWeight: head || el.bold ? 700 : 400,
                    background: el.headRow && r === 0 ? el.headFill : undefined,
                    textAlign: el.headRow && r === 0 ? 'center' : el.headCol && c === 0 ? 'left' : undefined,
                  }}
                >
                  {cell || '\u00a0'}
                </td>
              )
            })}
          </tr>
        ))}
      </tbody>
    </table>
  )
})

export function PageBackdrop({ page }: { page: Page }) {
  return (
    <>
      {page.watermark > 0 && (
        <img
          src={LOGO} alt="" draggable={false}
          style={{ position: 'absolute', left: 202, top: 399, width: 390, height: 325, objectFit: 'contain', opacity: page.watermark, pointerEvents: 'none' }}
        />
      )}
      <BorderArt border={page.border} />
    </>
  )
}

/** The finished page, exactly as it exports and prints. */
export const PageView = memo(function PageView({ page }: { page: Page }) {
  return (
    <div
      className="studio-page"
      style={{ position: 'relative', width: PAGE_W, height: PAGE_H, overflow: 'hidden', background: page.bg, color: '#000' }}
    >
      <PageBackdrop page={page} />
      {page.els.map((el) => (
        <div key={el.id} style={boxStyle(el)}>
          <ElementArt el={el} />
        </div>
      ))}
    </div>
  )
})
