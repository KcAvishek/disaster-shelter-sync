
import AppSidebar from './AppSidebar'
import AppHeader from './AppHeader'

function DashboardLayout({ activePage, setActivePage, children }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <AppSidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      <main className="min-h-screen md:pl-64">
        <AppHeader activePage={activePage} />

        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  )
}

export default DashboardLayout
