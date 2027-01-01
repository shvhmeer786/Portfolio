import { Preview } from './work-preview';
import Image from 'next/image';
import { ArrowUpRight } from '@phosphor-icons/react/dist/ssr';
import type { ExperienceEntry } from '@/content/portfolio';

export function ExperienceRow({ entry }: { entry: ExperienceEntry & { links?: { label: string; href: string }[] } }) {
  return <article className="experience-row" id={`experience-${entry.slug}`}>
    <div className="experience-identity">
      <a className={`experience-logo experience-logo-${entry.slug}`} href={entry.href} target="_blank" rel="noopener noreferrer" aria-label={`Visit ${entry.organization} website`}>
        <Image src={entry.logo} alt="" width={40} height={40} unoptimized />
      </a>
      <div className="experience-info">
        <h3><a className="experience-company-link" href={entry.href} target="_blank" rel="noopener noreferrer">{entry.organization}</a></h3>
        {entry.title && <p>{entry.title}</p>}
        {entry.team && <span className="experience-team">{entry.team}</span>}
        {entry.links && <div className="current-project-links">{entry.links.map(link => <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" aria-label={`${entry.organization} ${link.label}`}>{link.label}<ArrowUpRight size={13} aria-hidden="true" /></a>)}</div>}
      </div>
    </div>
    <div className="experience-summary">
      <p>{entry.summary}</p>
      {!entry.links && <Preview slug={entry.slug} label={entry.organization + " · " + entry.title} />}
    </div>
    {entry.links && <Preview slug={entry.slug} label={entry.organization} />}
    <div className="experience-meta"><span className="experience-date">{entry.date}</span><span className="experience-location">{entry.location}</span></div>
  </article>;
}
