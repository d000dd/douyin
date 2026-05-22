import { NavLink, Route, Routes } from 'react-router-dom'
import { AssetsPage } from './pages/AssetsPage'
import { ChecklistPage } from './pages/ChecklistPage'
import { ResultDetailPage } from './pages/ResultDetailPage'
import { TemplatesPage } from './pages/TemplatesPage'
import { WorkbenchPage } from './pages/WorkbenchPage'
import { useWorkbenchStore } from './store/useWorkbenchStore'

const navItems = [
  { to: '/', label: '工作台' },
  { to: '/templates', label: '模板库' },
  { to: '/assets', label: '素材库' },
  { to: '/checklist', label: '需求检查' },
]

function App() {
  const templateCount = useWorkbenchStore((state) => state.templates.length)
  const draftCount = useWorkbenchStore((state) => state.drafts.length)

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <h1>抖音电商素材工作台</h1>
          <p>批量生成商品图文草稿，沉淀复用模板</p>
        </div>
        <div className="topbar-stats">
          <span>当前草稿 {draftCount}</span>
          <span>模板总数 {templateCount}</span>
        </div>
      </header>

      <nav className="tabs">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => (isActive ? 'tab active' : 'tab')}
            end={item.to === '/'}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      <main className="page">
        <Routes>
          <Route path="/" element={<WorkbenchPage />} />
          <Route path="/templates" element={<TemplatesPage />} />
          <Route path="/assets" element={<AssetsPage />} />
          <Route path="/checklist" element={<ChecklistPage />} />
          <Route path="/results/:draftId" element={<ResultDetailPage />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
