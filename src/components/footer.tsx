import { Link } from "react-router-dom"
import { Button } from "../components/ui/button"
import { Input } from "../components/ui/input"
import { Facebook, Twitter, Instagram, Youtube, Mail } from "lucide-react"

export default function Footer() {
  return (
    <footer className="border-t bg-muted/40">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1">
            <h2 className="text-2xl font-bold mb-4">
              AnimeHub<span className="text-primary">Insider</span>
            </h2>
            <p className="text-muted-foreground mb-4">Your one-stop destination for all your favorite media content.</p>
            <div className="flex space-x-4">
              <Button variant="ghost" size="icon" aria-label="Facebook">
                <Facebook size={20} />
              </Button>
              <Button variant="ghost" size="icon" aria-label="Twitter">
                <Twitter size={20} />
              </Button>
              <Button variant="ghost" size="icon" aria-label="Instagram">
                <Instagram size={20} />
              </Button>
              <Button variant="ghost" size="icon" aria-label="YouTube">
                <Youtube size={20} />
              </Button>
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-lg mb-3">Explore</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/genres/movie" className="text-muted-foreground hover:text-foreground">
                  Movies
                </Link>
              </li>
              <li>
                <Link to="/genres/tv" className="text-muted-foreground hover:text-foreground">
                  TV Shows
                </Link>
              </li>
              <li>
                <Link to="/genres/music" className="text-muted-foreground hover:text-foreground">
                  Music
                </Link>
              </li>
              <li>
                <Link to="/genres" className="text-muted-foreground hover:text-foreground">
                  Genres
                </Link>
              </li>
              <li>
                <Link to="/favorites" className="text-muted-foreground hover:text-foreground">
                  Favorites
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-lg mb-3">Company</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/about" className="text-muted-foreground hover:text-foreground">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-muted-foreground hover:text-foreground">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/careers" className="text-muted-foreground hover:text-foreground">
                  Careers
                </Link>
              </li>
              <li>
                <Link to="/press" className="text-muted-foreground hover:text-foreground">
                  Press
                </Link>
              </li>
              <li>
                <Link to="/blog" className="text-muted-foreground hover:text-foreground">
                  Blog
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-lg mb-3">Subscribe</h3>
            <p className="text-muted-foreground mb-4">Stay updated with our latest releases and news.</p>
            <form className="flex gap-2">
              <Input type="email" placeholder="Your email" className="flex-1" />
              <Button type="submit" size="sm">
                <Mail size={16} className="mr-2" />
                Subscribe
              </Button>
            </form>
          </div>
        </div>

        <div className="border-t mt-12 pt-6 flex flex-col md:flex-row justify-between items-center">
          <p className="text-sm text-muted-foreground mb-4 md:mb-0">
            © {new Date().getFullYear()} MediaExplorer. All rights reserved.
          </p>
          <div className="flex flex-wrap gap-4 text-sm">
            <Link to="/terms" className="text-muted-foreground hover:text-foreground">
              Terms of Service
            </Link>
            <Link to="/privacy" className="text-muted-foreground hover:text-foreground">
              Privacy Policy
            </Link>
            <Link to="/cookies" className="text-muted-foreground hover:text-foreground">
              Cookie Policy
            </Link>
            <Link to="/accessibility" className="text-muted-foreground hover:text-foreground">
              Accessibility
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
