import { useState } from 'react'
import { Link, Outlet, useLocation, useParams, useSearchParams } from 'react-router-dom'
import './fonts.css'
import { DemoProvider, type Layout } from './DemoContext'
import { demoThemes } from './themes'
import s from './DemoStore.module.css'

export default function DemoStore() {
  const { themeId } = useParams()
  const [params] = useSearchParams()
  const { pathname } = useLocation()
  const [layout, setLayout] = useState<Layout>('grid')
  const [open, setOpen] = useState(false)
  const theme = demoThemes.find((t) => t.id === themeId)
  if (!theme) return <div style={{ padding: 40 }}>Theme not found. <Link to="/themes">Back to themes</Link></div>
  const embed = params.get('embed') === '1'
  const { Header, Footer } = theme

  return (
    <DemoProvider base={`/themes/${theme.id}`} layout={layout} themeId={theme.id}>
      {embed ? null : (
        <div className={s.bar}>
          <Link className={s.barLink} to="/themes">← All themes</Link>
          <strong>{theme.name}</strong>
          <div className={s.barRight}>
            <button className={s.barBtn} onClick={() => setOpen(!open)} type="button">
              Customize {open ? '▴' : '▾'}
            </button>
            <button className={s.use} type="button">Use this theme</button>
          </div>
          {open ? (
            <div className={s.drawer}>
              <span>Product layout</span>
              {(['grid', 'list'] as Layout[]).map((l) => (
                <button
                  key={l}
                  aria-pressed={layout === l}
                  className={layout === l ? s.optOn : s.opt}
                  onClick={() => setLayout(l)}
                  type="button"
                >
                  {l === 'grid' ? 'Grid' : 'List'}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      )}
      <div className={theme.wrapClass} data-theme={theme.id} key={pathname.startsWith(`/themes/${theme.id}`) ? theme.id : ''} style={{ minHeight: '100vh' }}>
        <Header />
        <Outlet />
        <Footer />
      </div>
    </DemoProvider>
  )
}
