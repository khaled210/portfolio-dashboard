import { useEffect, useState } from 'react'

type Lang = 'ar' | 'en'
type Theme = 'light' | 'dark'

const copy = {
  ar: {
    title: 'لوحة مبيعات المتجر',
    demo: 'بيانات تجريبية',
    switchLang: 'English',
    dark: 'الوضع الداكن',
    light: 'الوضع الفاتح',
    revenue: 'الإيرادات',
    orders: 'عدد الطلبات',
    average: 'متوسط الطلب',
    monthly: 'الإيرادات الشهرية',
    recent: 'آخر الطلبات',
    search: 'ابحث باسم العميل أو المدينة',
    customer: 'العميل',
    city: 'المدينة',
    amount: 'المبلغ',
    date: 'التاريخ',
    empty: 'لا توجد نتائج',
  },
  en: {
    title: 'Store Sales Dashboard',
    demo: 'Sample data',
    switchLang: 'العربية',
    dark: 'Dark mode',
    light: 'Light mode',
    revenue: 'Revenue',
    orders: 'Orders',
    average: 'Average order',
    monthly: 'Monthly revenue',
    recent: 'Recent orders',
    search: 'Search by customer or city',
    customer: 'Customer',
    city: 'City',
    amount: 'Amount',
    date: 'Date',
    empty: 'No results',
  },
}

const months = [
  { date: '2026-01-01', value: 42000 },
  { date: '2026-02-01', value: 38500 },
  { date: '2026-03-01', value: 51200 },
  { date: '2026-04-01', value: 47800 },
  { date: '2026-05-01', value: 56300 },
  { date: '2026-06-01', value: 61900 },
]

const orders = [
  { id: 1, name: { ar: 'سارة أحمد', en: 'Sara Ahmed' }, city: { ar: 'الرياض', en: 'Riyadh' }, amount: 740, date: '2026-06-28' },
  { id: 2, name: { ar: 'محمد علي', en: 'Mohamed Ali' }, city: { ar: 'القاهرة', en: 'Cairo' }, amount: 315, date: '2026-06-27' },
  { id: 3, name: { ar: 'ليلى حسن', en: 'Laila Hassan' }, city: { ar: 'دبي', en: 'Dubai' }, amount: 1280, date: '2026-06-26' },
  { id: 4, name: { ar: 'عمر خالد', en: 'Omar Khaled' }, city: { ar: 'جدة', en: 'Jeddah' }, amount: 465, date: '2026-06-24' },
  { id: 5, name: { ar: 'نور سمير', en: 'Nour Samir' }, city: { ar: 'عمّان', en: 'Amman' }, amount: 590, date: '2026-06-22' },
]

// Gregorian calendar and Western digits in both languages.
const locale = (lang: Lang) => (lang === 'ar' ? 'ar-EG-u-nu-latn-ca-gregory' : 'en-GB')

export default function App() {
  const [lang, setLang] = useState<Lang>('ar')
  const [theme, setTheme] = useState<Theme>(() =>
    window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
  )
  const [query, setQuery] = useState('')
  const t = copy[lang]

  useEffect(() => {
    const root = document.documentElement
    root.lang = lang
    root.dir = lang === 'ar' ? 'rtl' : 'ltr'
    root.dataset.theme = theme
    document.title = t.title
  }, [lang, theme, t.title])

  // Arabic spells the currency out: the "US$" symbol reorders badly in RTL text.
  const money = (value: number) =>
    lang === 'ar'
      ? `${new Intl.NumberFormat(locale(lang), { maximumFractionDigits: 0 }).format(value)} دولار`
      : new Intl.NumberFormat(locale(lang), { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value)
  const date = (value: string, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale(lang), options).format(new Date(value))

  const revenue = months.reduce((sum, m) => sum + m.value, 0)
  const orderCount = 862
  const max = Math.max(...months.map((m) => m.value))
  const needle = query.trim().toLowerCase()
  const rows = orders.filter((o) => `${o.name[lang]} ${o.city[lang]}`.toLowerCase().includes(needle))

  return (
    <main>
      <header>
        <div>
          <h1>{t.title}</h1>
          <p className="muted">{t.demo}</p>
        </div>
        <div className="actions">
          <button onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>{t.switchLang}</button>
          <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
            {theme === 'dark' ? t.light : t.dark}
          </button>
        </div>
      </header>

      <section className="stats">
        {[
          [t.revenue, money(revenue)],
          [t.orders, new Intl.NumberFormat(locale(lang)).format(orderCount)],
          [t.average, money(revenue / orderCount)],
        ].map(([label, value]) => (
          <article className="card" key={label}>
            <p className="muted">{label}</p>
            <strong>{value}</strong>
          </article>
        ))}
      </section>

      <section className="card">
        <h2>{t.monthly}</h2>
        <ul className="chart">
          {months.map((m) => (
            <li key={m.date}>
              <span>{date(m.date, { month: 'short' })}</span>
              <span className="track">
                <span className="bar" style={{ inlineSize: `${(m.value / max) * 100}%` }} />
              </span>
              <span>{money(m.value)}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h2>{t.recent}</h2>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.search}
          aria-label={t.search}
        />
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>{t.customer}</th>
                <th>{t.city}</th>
                <th>{t.amount}</th>
                <th>{t.date}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((o) => (
                <tr key={o.id}>
                  <td>{o.name[lang]}</td>
                  <td>{o.city[lang]}</td>
                  <td>{money(o.amount)}</td>
                  <td>{date(o.date, { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && <p className="muted">{t.empty}</p>}
      </section>
    </main>
  )
}
