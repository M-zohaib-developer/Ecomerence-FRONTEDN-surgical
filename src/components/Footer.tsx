import { Link } from 'react-router-dom';
import { Instagram, Facebook, Youtube, ArrowUpRight } from 'lucide-react';
import Reveal from './Reveal';

const COLUMNS: { title: string; links: { label: string; to: string }[] }[] = [
  {
    title: 'Shop',
    links: [
      { label: 'All Products', to: '/shop' },
      { label: 'Collections', to: '/collections' },
      { label: 'Wishlist', to: '/wishlist' },
      { label: 'Cart', to: '/cart' },
    ],
  },
  {
    title: 'House',
    links: [
      { label: 'About Us', to: '/about' },
      { label: 'Craftsmanship', to: '/craftsmanship' },
      { label: 'Contact', to: '/contact' },
      { label: 'FAQ', to: '/faq' },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'My Account', to: '/account' },
      { label: 'Order History', to: '/orders' },
      { label: 'Checkout', to: '/checkout' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-walnut text-ivory">
      <div className="container-editorial pb-10 pt-20 lg:pt-28">
        <Reveal>
          <Link to="/" className="block">
            <span className="block font-display text-[16vw] sm:text-[12vw] lg:text-[9rem] leading-[0.95] font-medium tracking-tight">
              Pingint<span className="text-copper">3</span>
            </span>
          </Link>
        </Reveal>

        <div className="mt-14 grid gap-12 border-t border-ivory/15 pt-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <p className="max-w-xs text-sm leading-relaxed text-ivory/65">
              Furniture and objects shaped by hand from sustainably harvested wood. Built slowly, made to last generations.
            </p>
            <div className="mt-6 flex gap-3">
              {[
                { Icon: Instagram, label: 'Instagram' },
                { Icon: Facebook, label: 'Facebook' },
                { Icon: Youtube, label: 'YouTube' },
              ].map(({ Icon, label }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={label}
                  className="group grid h-11 w-11 place-items-center rounded-full border border-ivory/20 transition-all duration-300 hover:border-copper hover:bg-copper"
                >
                  <Icon className="h-[18px] w-[18px] transition group-hover:scale-110" />
                </a>
              ))}
            </div>
          </div>

          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <p className="eyebrow text-copper">{col.title}</p>
              <ul className="mt-5 space-y-3">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="group inline-flex items-center gap-1 text-sm text-ivory/70 transition hover:text-ivory"
                    >
                      {link.label}
                      <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-16 flex flex-col gap-3 border-t border-ivory/15 pt-6 text-xs text-ivory/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Pingint3. All rights reserved.</p>
          <p>Designed with patience. Built with wood.</p>
        </div>
      </div>
    </footer>
  );
}
