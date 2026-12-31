import { profile } from '@/content/portfolio';
import { ArrowUpRight } from '@phosphor-icons/react/dist/ssr';
import Link from 'next/link';
import { Reveal } from './reveal';
import { FooterWidgetStack } from './footer-widget-stack';
import { FooterWordmark } from './footer-wordmark';
import { FooterPostcards } from './footer-postcards';
import { SocialLinks } from './social-links';
import { FooterGreeting } from './footer-greeting';

export function Footer() {
  return <footer className="site-footer dark-section" id="contact"><div className="shell">
    <div className="contact-inner"><FooterGreeting /><a className="contact-email" href={`mailto:${profile.email}`}>{profile.email}<ArrowUpRight size={21} /></a></div>
    <FooterPostcards><Reveal className="footer-information footer-with-widgets">
      <FooterWidgetStack />
      <div className="footer-information-block footer-note"><h3>A small note</h3><p>Based in {profile.location}.</p><p>A space for research, ideas, and the person behind them.</p></div>
      <nav className="footer-information-block footer-navigation" aria-label="Footer navigation"><h3>Explore</h3><Link href="/#experience">Experience</Link><Link href="/#main">Back to top <ArrowUpRight size={13} /></Link></nav>
    </Reveal>
    <div className="footer-art-space"><span>Drag to rearrange</span></div>
    <Reveal className="footer-signature"><FooterWordmark /><div className="signature-caption"><span>{profile.focus}</span></div></Reveal></FooterPostcards>
    <div className="footer-bottom"><SocialLinks /><span>© {new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', year: 'numeric' }).format(new Date())} Shahmeer Ali</span></div>
  </div></footer>;
}
