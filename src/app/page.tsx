import { WorkGallery } from '@/components/work-preview';
import './showcase.css';
import './internships.css';
import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/site';
import { ArrowUpRight } from '@phosphor-icons/react/dist/ssr';
import { profile, internshipExperiences, currentProjects } from '@/content/portfolio';
import { PhotoGallery } from '@/components/photo-gallery';
import { Reveal } from '@/components/reveal';
import { SocialLinks } from '@/components/social-links';
import { ExperienceHighlight } from '@/components/experience-highlight';
import { ExperienceRow } from '@/components/experience-row';

export const metadata: Metadata = {
  alternates: { canonical: SITE_URL },
  robots: { index: true, follow: true },
  verification: { google: 'aEdtf6tKZquR1SLvpDsKR7_OYNbMDiuf8X37UHvB4OU' },
};

export default function Home() {
  return <main id="main" className="home-page">
    <div className="hero-band"><section className="home-hero shell" aria-labelledby="intro-heading">
      <Reveal className="hero-copy"><h1 id="intro-heading">{profile.introduction}</h1><p className="hero-biography">{profile.biography}</p><p className="hero-location">Based in {profile.location}.</p><div className="hero-links"><a className="text-link" href="#experience">View my experience <ArrowUpRight size={18} /></a><a className="text-link secondary-link" href={`mailto:${profile.email}`}>Say hello <ArrowUpRight size={18} /></a><a className="text-link secondary-link" href="/Shahmeer-Ali-Resume.pdf" target="_blank" rel="noopener noreferrer">Résumé <ArrowUpRight size={18} /><span className="sr-only"> (PDF, opens in a new tab)</span></a></div><SocialLinks /></Reveal>
      <Reveal delay={0.1}><PhotoGallery /></Reveal>
    </section></div>
    <WorkGallery><div className="experience-band">
    <section id="current" className="experience-section section-gap shell" aria-labelledby="current-heading"><Reveal><div className="section-heading"><h2 id="current-heading">What I’m up to</h2><p>A few things I’m building right now.</p></div></Reveal>
      <div className="studio-projects">{currentProjects.map((entry, i) => <Reveal key={entry.slug} delay={i * 0.04}><ExperienceRow entry={entry} /></Reveal>)}</div>
    </section>
    <section id="experience" className="experience-section section-gap shell" aria-labelledby="experience-heading"><Reveal><div className="section-heading"><h2 id="experience-heading">Experience</h2><p>Research, building, and learning along the way.</p></div></Reveal>
      <ExperienceHighlight>
        {internshipExperiences.map((entry, i) => <Reveal key={entry.slug} delay={Math.min(i * 0.04, 0.16)}><ExperienceRow entry={entry} /></Reveal>)}
      </ExperienceHighlight>
    </section></div></WorkGallery>
  </main>;
}
