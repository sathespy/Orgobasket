import { Facebook, Twitter, Instagram, Linkedin, Lock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Link } from "react-router-dom"

export default function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground mt-16">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* About */}
          <div>
            <h3 className="text-lg font-bold mb-4">About FreshBasket</h3>
            <p className="text-sm opacity-90">
              Your trusted online grocery store delivering fresh products to your doorstep with quality assurance.
            </p>
            <Link to="/admin">
              <Button 
                variant="secondary" 
                className="bg-white/10 mt-5 hover:bg-white/20 text-primary-foreground border border-white/20 shadow-lg"
              >
                <Lock className="mr-2 h-4 w-4" />
                Admin Login
              </Button>
            </Link>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-bold mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#" className="hover:underline">
                  About Us
                </a>
              </li>
              <li>
                <a href="#" className="hover:underline">
                  Contact Us
                </a>
              </li>
              <li>
                <a href="#" className="hover:underline">
                  FAQs
                </a>
              </li>
              <li>
                <a href="#" className="hover:underline">
                  Blog
                </a>
              </li>
            </ul>
          </div>

          {/* Policies */}
          <div>
            <h3 className="text-lg font-bold mb-4">Policies</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#" className="hover:underline">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#" className="hover:underline">
                  Terms & Conditions
                </a>
              </li>
              <li>
                <a href="#" className="hover:underline">
                  Return Policy
                </a>
              </li>
              <li>
                <a href="#" className="hover:underline">
                  Shipping Info
                </a>
              </li>
            </ul>
          </div>

          {/* Social */}
          <div>
            <h3 className="text-lg font-bold mb-4">Follow Us</h3>
            <div className="flex gap-4">
              <a href="#" className="hover:scale-110 transition">
                <Facebook size={24} />
              </a>
              <a href="#" className="hover:scale-110 transition">
                <Twitter size={24} />
              </a>
              <a href="#" className="hover:scale-110 transition">
                <Instagram size={24} />
              </a>
              <a href="#" className="hover:scale-110 transition">
                <Linkedin size={24} />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-primary-foreground/20 pt-8 text-center text-sm opacity-90">
          <div className="flex flex-col gap-4 items-center">
            <p>&copy; 2025 FreshBasket. All rights reserved.</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
