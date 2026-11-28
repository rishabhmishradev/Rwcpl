import { Link } from 'react-router-dom'
import { MapPin, Mail, Phone, ArrowRight } from 'lucide-react'
import { FOOTER_NAV, ROUTES } from '../../routes/routeConfig'
import { COMPANY } from '../../data/company'
import logoImg from '../../assets/logo/logo.webp'

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="bg-navy text-white">
      {/* Top CTA Strip */}
      <div className="bg-navy border-b border-steel/30">
        <div className="container-site py-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <p className="section-label">Start Your Project</p>
            <h3 className="font-display text-2xl lg:text-3xl font-bold text-white leading-tight">
              Ready to build something remarkable?
            </h3>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <Link to={ROUTES.QUOTE} className="btn-primary">
              Get a Quote
              <ArrowRight size={15} />
            </Link>
            <Link to={ROUTES.CONTACT} className="btn-outline-white">
              Contact Us
            </Link>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="container-site py-14 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8">

          {/* Brand Column */}
          <div className="lg:col-span-2">
            {/* Logo */}
            <Link to={ROUTES.HOME} className="inline-flex items-center gap-3 mb-6 group">
              <img
                src={logoImg}
                alt="Right Way Commerce Private Limited"
                className="h-10 w-auto object-contain"
                draggable={false}
              />
              <div>
                <div className="font-display font-bold text-white text-sm leading-tight tracking-wide group-hover:text-gold transition-colors">
                  RIGHT WAY COMMERCE
                </div>
                <div className="text-white/40 text-[9px] uppercase tracking-[0.2em] font-medium">
                  Private Limited
                </div>
              </div>
            </Link>

            <p className="text-white/60 text-sm leading-relaxed mb-6 max-w-xs">
              A premier construction and infrastructure company located at {COMPANY.fullAddress}, committed to building quality infrastructure across India.
            </p>

            {/* Contact */}
            <ul className="space-y-3">
              <li className="flex items-start gap-3 text-sm text-white/60">
                <MapPin size={15} className="text-gold mt-0.5 shrink-0" />
                <span>{COMPANY.fullAddress}</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-white/60">
                <Mail size={15} className="text-gold shrink-0" />
                <a href={`mailto:${COMPANY.email}`} className="hover:text-white transition-colors break-all">
                  {COMPANY.email}
                </a>
              </li>
              <li className="flex items-start gap-3 text-sm text-white/60">
                <Phone size={15} className="text-gold mt-0.5 shrink-0" />
                <div className="flex flex-col gap-1">
                  {COMPANY.phones.map((item) => (
                    <a key={item.number} href={item.href} className="hover:text-white transition-colors">
                      {item.number}
                    </a>
                  ))}
                </div>
              </li>
            </ul>
          </div>

          {/* Nav Columns */}
          {FOOTER_NAV.map((section) => (
            <div key={section.title}>
              <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold mb-5">
                {section.title}
              </h4>
              <ul className="space-y-3">
                {section.links.map((link) => (
                  <li key={link.path}>
                    <Link
                      to={link.path}
                      className="text-sm text-white/60 hover:text-white transition-colors duration-150"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-steel/30 bg-black/20">
        <div className="container-site py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-white/40">
            © {year} Right Way Commerce Private Limited. All rights reserved.
          </p>
          <p className="text-xs text-white/30">
            {COMPANY.fullAddress}
          </p>
        </div>
      </div>
    </footer>
  )
}
