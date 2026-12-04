import { ArrowUpRight } from 'lucide-react'

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div><span className="eyebrow">THE TOY PITSHOP</span><h2>THE PASSION<br />NEVER PARKS.</h2></div>
        <a className="footer-contact" href="mailto:hello@thetoypitshop.com">LET'S TALK <ArrowUpRight size={18} /></a>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} THE TOY PITSHOP</span>
        <span>BUILT FOR COLLECTORS. DRIVEN BY PASSION.</span>
        <div><a href="/privacy">PRIVACY</a><a href="/terms">TERMS</a></div>
      </div>
    </footer>
  )
}