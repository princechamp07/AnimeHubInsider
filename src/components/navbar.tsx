
import { useState, useEffect } from "react"
import { Link, useLocation } from "react-router-dom"
import { motion } from "framer-motion"
import { Button } from "../components/ui/button"
import { Input } from "../components/ui/input"
import { ModeToggle } from "../components/mode-toggle"
import { Sheet, SheetContent, SheetTrigger } from "../components/ui/sheet"
import { Search, Menu, X, Heart, Home, Film, Tv, Compass } from "lucide-react"
import { cn } from "../lib/utils"
import { useMobile } from "../hooks/use-mobile"

export default function Navbar() {
  const location = useLocation()
  const pathname = location.pathname
  const isMobile = useMobile()
  const [isScrolled, setIsScrolled] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [isSearchOpen, setIsSearchOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10)
    }

    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      window.location.href = `/search?query=${encodeURIComponent(searchQuery)}`
    }
  }

  const navItems = [
    { name: "Home", to: "/", icon: Home },
    { name: "Anime", to: "/search", icon: Tv },
    { name: "Movies", to: "/movies", icon: Film },
    { name: "Genres", to: "/genres", icon: Compass },
    { name: "Favorites", to: "/favorites", icon: Heart },
  ]

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-200",
        isScrolled ? "bg-background/80 backdrop-blur-md border-b" : "bg-transparent",
      )}
    >
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center">
            <Link to="/" className="flex items-center mr-6">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3 }}
              >
                <span className="text-2xl font-bold">
                  AnimeHub<span className="text-primary">Insider</span>
                </span>
              </motion.div>
            </Link>

            {!isMobile && (
              <nav className="hidden md:flex items-center space-x-1">
                {navItems.map((item) => (
                  <Button
                    key={item.name}
                    variant="ghost"
                    asChild
                    className={cn("px-3", pathname === item.to && "bg-muted")}
                  >
                    <Link to={item.to}>
                      <item.icon className="mr-2 h-4 w-4" />
                      {item.name}
                    </Link>
                  </Button>
                ))}
              </nav>
            )}
          </div>

          <div className="flex items-center gap-2">
            {!isMobile ? (
              <form onSubmit={handleSearch} className="relative mr-2">
                <Search
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground"
                  size={16}
                />
                <Input
                  type="text"
                  placeholder="Search anime..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 w-[200px] focus:w-[300px] transition-all duration-300"
                />
              </form>
            ) : (
              <>
                {isSearchOpen ? (
                  <form onSubmit={handleSearch} className="flex-1 flex items-center">
                    <Input
                      type="text"
                      placeholder="Search anime..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="flex-1"
                      autoFocus
                    />
                    <Button type="button" variant="ghost" size="icon" onClick={() => setIsSearchOpen(false)}>
                      <X size={20} />
                    </Button>
                  </form>
                ) : (
                  <Button variant="ghost" size="icon" onClick={() => setIsSearchOpen(true)}>
                    <Search size={20} />
                  </Button>
                )}
              </>
            )}

            <ModeToggle />

            {isMobile && !isSearchOpen && (
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <Menu size={20} />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right">
                  <nav className="flex flex-col gap-4 mt-8">
                    {navItems.map((item) => (
                      <Button
                        key={item.name}
                        variant="ghost"
                        asChild
                        className={cn("justify-start", pathname === item.to && "bg-muted")}
                      >
                        <Link to={item.to}>
                          <item.icon className="mr-2 h-5 w-5" />
                          {item.name}
                        </Link>
                      </Button>
                    ))}
                  </nav>
                </SheetContent>
              </Sheet>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
