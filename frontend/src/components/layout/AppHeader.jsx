
function AppHeader({ activePage }) {
  return (
    <header className="flex h-16 items-center border-b px-6">
      <div>
        <p className="text-sm font-semibold">{activePage}</p>
        <p className="text-xs text-muted-foreground">
          Disaster Shelter Synchronisation
        </p>
      </div> 
    </header>
  )
}

export default AppHeader
