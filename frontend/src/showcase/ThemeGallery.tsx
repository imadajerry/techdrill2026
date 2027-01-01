import { Link } from 'react-router-dom'
import { demoThemes } from './themes'
import s from './ThemeGallery.module.css'

export default function ThemeGallery() {
  return (
    <div className={s.page}>
      <header className={s.head}>
        <p className={s.kicker}>TechDrill themes</p>
        <h1>Pick a storefront design</h1>
        <p className={s.lede}>
          Each theme is a complete demo shop — home, products, product page and
          bag. Open one to click through it.
        </p>
      </header>
      <div className={s.grid}>
        {demoThemes.map((t) => (
          <article className={s.card} key={t.id}>
            <Link className={s.preview} to={`/themes/${t.id}`} aria-label={`Open ${t.name} demo`}>
              <iframe
                className={s.frame}
                loading="lazy"
                src={`/themes/${t.id}?embed=1`}
                tabIndex={-1}
                title={`${t.name} preview`}
              />
            </Link>
            <div className={s.meta}>
              <h2>{t.name}</h2>
              <p>{t.tagline}</p>
              <p className={s.best}>Best for: {t.bestFor}</p>
              <ul>{t.features.map((f) => <li key={f}>{f}</li>)}</ul>
              <Link className={s.open} to={`/themes/${t.id}`}>View demo →</Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
