'use client';

import {
  Clock,
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Star,
} from 'lucide-react';
import * as React from 'react';

import { SECTION_LABELS, visibleSections, type SectionKey, type SiteSchema } from '@svia/schema';

import { ServiceIcon, SiteMedia } from '@/components/preview/media';
import { cn } from '@/lib/cn';
import { formatDayDate, formatLongDate } from '@/lib/format';

/**
 * Rendu du site généré, à l'intérieur du dashboard.
 *
 * Ce composant est le pendant React des templates Astro de la Personne 4 :
 * même JSON en entrée, même ordre de sections, même hiérarchie visuelle.
 * Il n'est pas le site livré — il sert à voir immédiatement l'effet d'une
 * modification sans attendre un build ni un déploiement.
 *
 * Contrainte tenue partout ici : AUCUNE couleur du dashboard ne fuit dans la
 * preview. Tout passe par les variables `--site-*` dérivées de `theme`.
 */

const SERIF_FONTS = [
  'Playfair Display',
  'Cormorant Garamond',
  'Libre Baskerville',
  'Fraunces',
  'Lora',
  'Merriweather',
];

/** Empile la police du thème sur une réserve locale crédible. */
function fontStack(name: string | undefined, kind: 'heading' | 'body'): string {
  const fallback =
    kind === 'heading' && SERIF_FONTS.includes(name ?? '')
      ? `'Iowan Old Style', 'Palatino Linotype', Georgia, serif`
      : `ui-sans-serif, system-ui, 'Segoe UI', Roboto, sans-serif`;
  return name ? `'${name}', ${fallback}` : fallback;
}

function themeVars(site: SiteSchema): React.CSSProperties {
  const { primaryColor, secondaryColor, accentColor, fontHeading, fontBody } = site.theme;
  return {
    '--site-primary': primaryColor,
    '--site-secondary': secondaryColor ?? primaryColor,
    '--site-accent': accentColor ?? primaryColor,
    '--site-ink': `color-mix(in oklab, ${primaryColor} 22%, #14110d)`,
    '--site-bg': `color-mix(in oklab, ${primaryColor} 4%, #ffffff)`,
    '--site-surface': '#ffffff',
    '--site-line': `color-mix(in oklab, ${primaryColor} 16%, #e7e2d9)`,
    '--site-font-heading': fontStack(fontHeading, 'heading'),
    '--site-font-body': fontStack(fontBody, 'body'),
  } as React.CSSProperties;
}

// ── Petits blocs réutilisés ──────────────────────────────────────────────

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p
      className="mb-2 text-[10px] font-semibold tracking-[0.18em] uppercase"
      style={{ color: 'var(--site-accent)' }}
    >
      {children}
    </p>
  );
}

function Heading({
  children,
  level = 2,
  className,
}: {
  children: React.ReactNode;
  level?: 1 | 2 | 3;
  className?: string;
}) {
  const Tag = ({ 1: 'h1', 2: 'h2', 3: 'h3' } as const)[level];
  const sizes = {
    1: 'text-[clamp(1.75rem,4.5cqw,2.9rem)] leading-[1.08]',
    2: 'text-[clamp(1.25rem,2.8cqw,1.75rem)] leading-[1.15]',
    3: 'text-[clamp(1rem,1.9cqw,1.15rem)] leading-snug',
  };
  return (
    <Tag
      className={cn('font-medium tracking-tight text-balance', sizes[level], className)}
      style={{ fontFamily: 'var(--site-font-heading)', color: 'var(--site-ink)' }}
    >
      {children}
    </Tag>
  );
}

function Cta({ children }: { children: React.ReactNode }) {
  return (
    <span
      className="inline-flex items-center justify-center rounded-[3px] px-5 py-2.5 text-[13px] font-medium"
      style={{ background: 'var(--site-primary)', color: '#fff' }}
    >
      {children}
    </span>
  );
}

function Band({
  children,
  tinted,
  id,
}: {
  children: React.ReactNode;
  tinted?: boolean;
  id?: string;
}) {
  return (
    <section
      id={id}
      className="px-[6cqw] py-[6cqw]"
      style={{ background: tinted ? 'var(--site-bg)' : 'var(--site-surface)' }}
    >
      <div className="mx-auto max-w-[68rem]">{children}</div>
    </section>
  );
}

// ── Sections ─────────────────────────────────────────────────────────────

function HeroSectionView({ site }: { site: SiteSchema }) {
  const hero = site.sections.hero ?? {};
  const portfolio = site.meta.category === 'portfolio';

  if (portfolio) {
    return (
      <section
        className="relative flex min-h-[38cqw] flex-col items-center justify-center px-[6cqw] py-[9cqw] text-center"
        style={{ background: 'var(--site-surface)' }}
      >
        <Heading level={1} className="max-w-[16ch]">
          {hero.headline || site.meta.businessName}
        </Heading>
        {hero.subheadline && (
          <p
            className="mt-3 text-[clamp(0.75rem,1.5cqw,0.95rem)] tracking-[0.16em] uppercase opacity-60"
            style={{ fontFamily: 'var(--site-font-body)', color: 'var(--site-ink)' }}
          >
            {hero.subheadline}
          </p>
        )}
        {hero.ctaText && <div className="mt-7">
          <Cta>{hero.ctaText}</Cta>
        </div>}
      </section>
    );
  }

  return (
    <section className="relative grid gap-[4cqw] px-[6cqw] py-[7cqw] md:grid-cols-[1.05fr_0.95fr] md:items-center"
      style={{ background: 'var(--site-surface)' }}
    >
      <div>
        {site.meta.tagline && <Eyebrow>{site.meta.tagline.slice(0, 60)}</Eyebrow>}
        <Heading level={1} className="max-w-[18ch]">
          {hero.headline || site.meta.businessName}
        </Heading>
        {hero.subheadline && (
          <p
            className="mt-3.5 max-w-[46ch] text-[clamp(0.8rem,1.55cqw,1rem)] leading-relaxed opacity-72"
            style={{ fontFamily: 'var(--site-font-body)', color: 'var(--site-ink)' }}
          >
            {hero.subheadline}
          </p>
        )}
        {hero.ctaText && (
          <div className="mt-6 flex items-center gap-3">
            <Cta>{hero.ctaText}</Cta>
          </div>
        )}
      </div>
      <SiteMedia
        image={hero.image}
        ratio="aspect-[5/4]"
        className="rounded-[4px]"
      />
    </section>
  );
}

function AboutSectionView({ site }: { site: SiteSchema }) {
  const about = site.sections.about ?? {};
  const hasStats = Boolean(about.stats?.length);

  return (
    <Band tinted id="about">
      <div className={cn('grid gap-[4cqw]', about.image && 'md:grid-cols-[0.9fr_1.1fr] md:items-center')}>
        {about.image && <SiteMedia image={about.image} ratio="aspect-[4/3]" className="rounded-[4px]" />}
        <div>
          <Eyebrow>{SECTION_LABELS.about}</Eyebrow>
          <Heading>{about.title || 'À propos'}</Heading>
          {about.content && (
            <p
              className="mt-3.5 max-w-[62ch] text-[clamp(0.78rem,1.45cqw,0.95rem)] leading-[1.75] opacity-75"
              style={{ fontFamily: 'var(--site-font-body)', color: 'var(--site-ink)' }}
            >
              {about.content}
            </p>
          )}
          {hasStats && (
            <dl className="mt-7 grid grid-cols-3 gap-[2cqw] border-t pt-5" style={{ borderColor: 'var(--site-line)' }}>
              {about.stats!.map((stat) => (
                <div key={stat.label}>
                  <dt className="sr-only">{stat.label}</dt>
                  <dd
                    className="text-[clamp(1.15rem,2.6cqw,1.75rem)] leading-none font-medium tabular-nums"
                    style={{ fontFamily: 'var(--site-font-heading)', color: 'var(--site-primary)' }}
                  >
                    {stat.value}
                  </dd>
                  <p
                    className="mt-1.5 text-[clamp(0.6rem,1.1cqw,0.72rem)] leading-snug opacity-60"
                    style={{ fontFamily: 'var(--site-font-body)', color: 'var(--site-ink)' }}
                  >
                    {stat.label}
                  </p>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
    </Band>
  );
}

function ServicesSectionView({ site }: { site: SiteSchema }) {
  const services = site.sections.services ?? {};
  const items = services.items ?? [];

  return (
    <Band id="services">
      <Eyebrow>{SECTION_LABELS.services}</Eyebrow>
      <Heading>{services.title || 'Nos services'}</Heading>
      <div className="mt-7 grid gap-[2cqw] sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <article
            key={item.id}
            className="rounded-[4px] border p-[2.4cqw]"
            style={{ borderColor: 'var(--site-line)', background: 'var(--site-bg)' }}
          >
            <span
              className="mb-3 inline-grid h-9 w-9 place-items-center rounded-[3px]"
              style={{ background: 'color-mix(in oklab, var(--site-accent) 22%, transparent)' }}
            >
              <ServiceIcon name={item.icon} className="h-4 w-4" />
            </span>
            <Heading level={3}>{item.name}</Heading>
            {item.description && (
              <p
                className="mt-1.5 text-[clamp(0.7rem,1.3cqw,0.85rem)] leading-relaxed opacity-70"
                style={{ fontFamily: 'var(--site-font-body)', color: 'var(--site-ink)' }}
              >
                {item.description}
              </p>
            )}
            {item.price && (
              <p
                className="mt-3 text-[clamp(0.75rem,1.4cqw,0.9rem)] font-medium"
                style={{ color: 'var(--site-primary)' }}
              >
                {item.price}
              </p>
            )}
          </article>
        ))}
      </div>
    </Band>
  );
}

function GallerySectionView({ site }: { site: SiteSchema }) {
  const gallery = site.sections.gallery ?? {};
  const images = gallery.images ?? [];
  const masonry = gallery.layout === 'masonry';

  return (
    <Band tinted id="gallery">
      <Eyebrow>{SECTION_LABELS.gallery}</Eyebrow>
      <Heading>{gallery.title || 'Nos réalisations'}</Heading>
      <div className={cn('mt-7 grid gap-[1.6cqw]', masonry ? 'grid-cols-2 md:grid-cols-3' : 'grid-cols-2 md:grid-cols-4')}>
        {images.map((image, index) => (
          <SiteMedia
            key={index}
            image={image}
            ratio={masonry && index % 3 === 0 ? 'aspect-[3/4]' : 'aspect-square'}
            className="rounded-[3px]"
          />
        ))}
      </div>
    </Band>
  );
}

function TestimonialsSectionView({ site }: { site: SiteSchema }) {
  const testimonials = site.sections.testimonials ?? {};
  const items = testimonials.items ?? [];

  return (
    <Band id="testimonials">
      <Eyebrow>{SECTION_LABELS.testimonials}</Eyebrow>
      <Heading>{testimonials.title || 'Ils nous font confiance'}</Heading>
      <div className="mt-7 grid gap-[2cqw] md:grid-cols-2">
        {items.map((item, index) => (
          <figure
            key={index}
            className="rounded-[4px] border p-[2.4cqw]"
            style={{ borderColor: 'var(--site-line)' }}
          >
            {typeof item.rating === 'number' && (
              <div className="mb-2.5 flex gap-0.5" aria-label={`${item.rating} sur 5`}>
                {Array.from({ length: 5 }, (_, star) => (
                  <Star
                    key={star}
                    className="h-3 w-3"
                    style={{
                      color: 'var(--site-accent)',
                      fill: star < item.rating! ? 'var(--site-accent)' : 'transparent',
                    }}
                    aria-hidden
                  />
                ))}
              </div>
            )}
            <blockquote
              className="text-[clamp(0.75rem,1.4cqw,0.92rem)] leading-relaxed"
              style={{ fontFamily: 'var(--site-font-body)', color: 'var(--site-ink)' }}
            >
              « {item.content} »
            </blockquote>
            <figcaption
              className="mt-3 text-[clamp(0.65rem,1.2cqw,0.78rem)] opacity-60"
              style={{ fontFamily: 'var(--site-font-body)', color: 'var(--site-ink)' }}
            >
              <span className="font-medium">{item.author}</span>
              {item.role && ` — ${item.role}`}
            </figcaption>
          </figure>
        ))}
      </div>
    </Band>
  );
}

function TeamSectionView({ site }: { site: SiteSchema }) {
  const team = site.sections.team ?? {};
  const members = team.members ?? [];

  return (
    <Band tinted id="team">
      <Eyebrow>{SECTION_LABELS.team}</Eyebrow>
      <Heading>{team.title || 'Notre équipe'}</Heading>
      <div className="mt-7 grid gap-[2cqw] sm:grid-cols-2 lg:grid-cols-4">
        {members.map((member, index) => (
          <div key={index}>
            <SiteMedia image={member.image} ratio="aspect-[4/5]" className="rounded-[4px]" />
            <Heading level={3} className="mt-3">
              {member.name}
            </Heading>
            {member.role && (
              <p
                className="mt-0.5 text-[clamp(0.65rem,1.2cqw,0.78rem)] opacity-60"
                style={{ fontFamily: 'var(--site-font-body)', color: 'var(--site-ink)' }}
              >
                {member.role}
              </p>
            )}
          </div>
        ))}
      </div>
    </Band>
  );
}

const COUNTDOWN_UNITS = ['jours', 'heures', 'minutes', 'secondes'] as const;

/**
 * Temps restant avant la date cible.
 *
 * Renvoie `null` tant que le composant n'est pas monté : « maintenant » n'a
 * pas la même valeur au rendu serveur et à l'hydratation, et une seconde
 * d'écart suffirait à faire diverger le HTML. Les chiffres n'apparaissent
 * donc qu'après montage — le gabarit, lui, est rendu tout de suite pour que
 * rien ne bouge à l'écran.
 */
function useCountdown(target?: string): Record<(typeof COUNTDOWN_UNITS)[number], number> | null {
  const [now, setNow] = React.useState<number | null>(null);

  React.useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  if (!target || now === null) return null;

  const diff = Math.max(0, new Date(target).getTime() - now);
  return {
    jours: Math.floor(diff / 864e5),
    heures: Math.floor((diff / 36e5) % 24),
    minutes: Math.floor((diff / 6e4) % 60),
    secondes: Math.floor((diff / 1000) % 60),
  };
}

function CountdownSectionView({ site }: { site: SiteSchema }) {
  const countdown = site.sections.countdown ?? {};
  const remaining = useCountdown(countdown.targetDate);

  return (
    <section
      className="px-[6cqw] py-[5cqw] text-center"
      style={{ background: 'var(--site-primary)' }}
    >
      <p
        className="text-[10px] font-semibold tracking-[0.18em] text-white/70 uppercase"
        style={{ fontFamily: 'var(--site-font-body)' }}
      >
        {countdown.label || "L'événement commence dans"}
      </p>
      <div className="mt-4 flex items-start justify-center gap-[3cqw]">
        {COUNTDOWN_UNITS.map((unit) => (
          <div key={unit}>
            <p
              className="text-[clamp(1.4rem,4cqw,2.6rem)] leading-none font-medium text-white tabular-nums"
              style={{ fontFamily: 'var(--site-font-heading)' }}
            >
              {remaining ? String(remaining[unit]).padStart(2, '0') : '--'}
            </p>
            <p className="mt-1.5 text-[clamp(0.55rem,1cqw,0.68rem)] tracking-[0.14em] text-white/60 uppercase">
              {unit}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

function ProgramSectionView({ site }: { site: SiteSchema }) {
  const program = site.sections.program ?? {};
  const days = program.days ?? [];

  return (
    <Band id="program">
      <Eyebrow>{SECTION_LABELS.program}</Eyebrow>
      <Heading>{program.title || 'Programme'}</Heading>
      <div className="mt-7 space-y-[3cqw]">
        {days.map((day, dayIndex) => (
          <div key={dayIndex}>
            <p
              className="mb-3 text-[clamp(0.7rem,1.3cqw,0.85rem)] font-medium"
              style={{ fontFamily: 'var(--site-font-body)', color: 'var(--site-primary)' }}
            >
              {day.label ? `${day.label} — ` : ''}
              {formatDayDate(day.date)}
            </p>
            <ol className="border-l pl-[2.5cqw]" style={{ borderColor: 'var(--site-line)' }}>
              {day.items.map((item, itemIndex) => (
                <li key={itemIndex} className="relative pb-[2cqw] last:pb-0">
                  <span
                    className="absolute top-1.5 -left-[calc(2.5cqw+4.5px)] h-2 w-2 rounded-full"
                    style={{ background: 'var(--site-accent)' }}
                    aria-hidden
                  />
                  <div className="flex flex-wrap items-baseline gap-x-3">
                    <span
                      className="text-[clamp(0.65rem,1.2cqw,0.78rem)] font-medium tabular-nums opacity-55"
                      style={{ fontFamily: 'var(--site-font-body)', color: 'var(--site-ink)' }}
                    >
                      {item.time}
                    </span>
                    <Heading level={3}>{item.title}</Heading>
                  </div>
                  {item.description && (
                    <p
                      className="mt-1 text-[clamp(0.68rem,1.25cqw,0.82rem)] leading-relaxed opacity-65"
                      style={{ fontFamily: 'var(--site-font-body)', color: 'var(--site-ink)' }}
                    >
                      {item.description}
                    </p>
                  )}
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </Band>
  );
}

function OfferSectionView({ site }: { site: SiteSchema }) {
  const offer = site.sections.offer ?? {};

  return (
    <Band tinted id="offer">
      <div
        className="mx-auto max-w-[38rem] rounded-[6px] border p-[4cqw] text-center"
        style={{ borderColor: 'var(--site-line)', background: 'var(--site-surface)' }}
      >
        <Eyebrow>Offre</Eyebrow>
        <Heading>{offer.title || "L'offre du moment"}</Heading>

        <div className="mt-5 flex items-baseline justify-center gap-3">
          {offer.price && (
            <span
              className="text-[clamp(1.5rem,4cqw,2.4rem)] leading-none font-medium"
              style={{ fontFamily: 'var(--site-font-heading)', color: 'var(--site-primary)' }}
            >
              {offer.price}
            </span>
          )}
          {offer.originalPrice && (
            <span
              className="text-[clamp(0.8rem,1.6cqw,1rem)] line-through opacity-45"
              style={{ fontFamily: 'var(--site-font-body)', color: 'var(--site-ink)' }}
            >
              {offer.originalPrice}
            </span>
          )}
        </div>

        {offer.description && (
          <p
            className="mx-auto mt-3 max-w-[46ch] text-[clamp(0.75rem,1.4cqw,0.9rem)] leading-relaxed opacity-72"
            style={{ fontFamily: 'var(--site-font-body)', color: 'var(--site-ink)' }}
          >
            {offer.description}
          </p>
        )}

        {offer.features && offer.features.length > 0 && (
          <ul className="mx-auto mt-5 flex max-w-[32rem] flex-wrap justify-center gap-x-4 gap-y-1.5">
            {offer.features.map((feature) => (
              <li
                key={feature}
                className="text-[clamp(0.68rem,1.25cqw,0.8rem)] opacity-65"
                style={{ fontFamily: 'var(--site-font-body)', color: 'var(--site-ink)' }}
              >
                · {feature}
              </li>
            ))}
          </ul>
        )}

        {offer.ctaText && (
          <div className="mt-6">
            <Cta>{offer.ctaText}</Cta>
          </div>
        )}

        {offer.deadline && (
          <p
            className="mt-3 text-[clamp(0.62rem,1.15cqw,0.74rem)] opacity-55"
            style={{ fontFamily: 'var(--site-font-body)', color: 'var(--site-ink)' }}
          >
            Jusqu&apos;au {formatLongDate(offer.deadline)}
          </p>
        )}
      </div>
    </Band>
  );
}

function ContactSectionView({ site }: { site: SiteSchema }) {
  const contact = site.sections.contact ?? {};
  const rows = [
    contact.phone && { icon: Phone, value: contact.phone },
    contact.email && { icon: Mail, value: contact.email },
    contact.address && { icon: MapPin, value: contact.address },
    contact.hours && { icon: Clock, value: contact.hours },
    contact.whatsapp?.enabled && contact.whatsapp.number
      ? { icon: MessageCircle, value: `WhatsApp — ${contact.whatsapp.number}` }
      : null,
  ].filter(Boolean) as { icon: typeof Phone; value: string }[];

  return (
    <Band id="contact">
      <div className="grid gap-[4cqw] md:grid-cols-2">
        <div>
          <Eyebrow>{SECTION_LABELS.contact}</Eyebrow>
          <Heading>{contact.title || 'Contactez-nous'}</Heading>
          <ul className="mt-5 space-y-3">
            {rows.map((row) => (
              <li key={row.value} className="flex items-start gap-2.5">
                <row.icon
                  className="mt-0.5 h-3.5 w-3.5 shrink-0"
                  style={{ color: 'var(--site-accent)' }}
                  aria-hidden
                />
                <span
                  className="text-[clamp(0.72rem,1.35cqw,0.88rem)] leading-snug opacity-75"
                  style={{ fontFamily: 'var(--site-font-body)', color: 'var(--site-ink)' }}
                >
                  {row.value}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {contact.showForm !== false ? (
          <div
            className="rounded-[4px] border p-[2.8cqw]"
            style={{ borderColor: 'var(--site-line)', background: 'var(--site-bg)' }}
          >
            {['Nom', 'E-mail'].map((label) => (
              <div key={label} className="mb-3">
                <p
                  className="mb-1 text-[clamp(0.6rem,1.1cqw,0.72rem)] opacity-60"
                  style={{ fontFamily: 'var(--site-font-body)', color: 'var(--site-ink)' }}
                >
                  {label}
                </p>
                <div className="h-8 rounded-[3px] border" style={{ borderColor: 'var(--site-line)', background: 'var(--site-surface)' }} />
              </div>
            ))}
            <p
              className="mb-1 text-[clamp(0.6rem,1.1cqw,0.72rem)] opacity-60"
              style={{ fontFamily: 'var(--site-font-body)', color: 'var(--site-ink)' }}
            >
              Message
            </p>
            <div className="mb-4 h-16 rounded-[3px] border" style={{ borderColor: 'var(--site-line)', background: 'var(--site-surface)' }} />
            <Cta>Envoyer</Cta>
          </div>
        ) : contact.showMap ? (
          <div
            className="bg-grid rounded-[4px] border"
            style={{ borderColor: 'var(--site-line)', minHeight: '14cqw' }}
            aria-hidden
          />
        ) : null}
      </div>
    </Band>
  );
}

function FooterSectionView({ site }: { site: SiteSchema }) {
  const footer = site.sections.footer ?? {};
  const socials = site.sections.contact?.socials ?? {};
  const links = [
    socials.facebook && { icon: Facebook, href: socials.facebook, label: 'Facebook' },
    socials.instagram && { icon: Instagram, href: socials.instagram, label: 'Instagram' },
    socials.linkedin && { icon: Linkedin, href: socials.linkedin, label: 'LinkedIn' },
  ].filter(Boolean) as { icon: typeof Facebook; href: string; label: string }[];

  return (
    <footer
      className="flex flex-wrap items-center justify-between gap-3 px-[6cqw] py-[3.5cqw]"
      style={{ background: 'var(--site-ink)' }}
    >
      <p
        className="text-[clamp(0.62rem,1.15cqw,0.75rem)] text-white/55"
        style={{ fontFamily: 'var(--site-font-body)' }}
      >
        {footer.legalMentions || `${site.meta.businessName} © ${new Date().getFullYear()}`}
      </p>
      {footer.showSocials !== false && links.length > 0 && (
        <div className="flex items-center gap-3">
          {links.map((link) => (
            <span key={link.label} title={link.label}>
              <link.icon className="h-3.5 w-3.5 text-white/55" aria-hidden />
              <span className="sr-only">{link.label}</span>
            </span>
          ))}
        </div>
      )}
    </footer>
  );
}

const RENDERERS: Record<SectionKey, React.ComponentType<{ site: SiteSchema }>> = {
  hero: HeroSectionView,
  about: AboutSectionView,
  services: ServicesSectionView,
  gallery: GallerySectionView,
  testimonials: TestimonialsSectionView,
  team: TeamSectionView,
  countdown: CountdownSectionView,
  program: ProgramSectionView,
  offer: OfferSectionView,
  contact: ContactSectionView,
  footer: FooterSectionView,
};

// ── Enveloppe ────────────────────────────────────────────────────────────

/**
 * Cadre cliquable autour d'une section.
 *
 * C'est le support de l'« édition directe » : cliquer sur une section de la
 * preview ouvre son panneau d'édition. Le survol dessine un liseré et une
 * étiquette, sans jamais décaler la mise en page (outline, pas border).
 */
function SectionFrame({
  sectionKey,
  selected,
  onSelect,
  children,
}: {
  sectionKey: SectionKey;
  selected: boolean;
  onSelect?: (key: SectionKey) => void;
  children: React.ReactNode;
}) {
  if (!onSelect) return <>{children}</>;

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`Modifier la section ${SECTION_LABELS[sectionKey]}`}
      onClick={() => onSelect(sectionKey)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onSelect(sectionKey);
        }
      }}
      className={cn(
        'group relative cursor-pointer outline-offset-[-2px] transition-[outline-color] duration-150',
        selected
          ? 'outline-2 outline-[var(--accent)]'
          : 'outline-2 outline-transparent hover:outline-[color-mix(in_oklab,var(--accent)_55%,transparent)]',
      )}
    >
      <span
        className={cn(
          'pointer-events-none absolute top-1.5 left-1.5 z-10 rounded-xs px-1.5 py-0.5 text-[10px] font-medium tracking-wide transition-opacity duration-150',
          'bg-accent text-accent-fg',
          selected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100',
        )}
      >
        {SECTION_LABELS[sectionKey]}
      </span>
      {children}
    </div>
  );
}

export function SitePreview({
  site,
  selectedSection,
  onSelectSection,
  className,
}: {
  site: SiteSchema;
  selectedSection?: SectionKey | null;
  onSelectSection?: (key: SectionKey) => void;
  className?: string;
}) {
  const keys = visibleSections(site);

  return (
    <div
      className={cn('@container', className)}
      style={{
        ...themeVars(site),
        containerType: 'inline-size',
        background: 'var(--site-surface)',
        color: 'var(--site-ink)',
      }}
    >
      {keys.length === 0 ? (
        <div className="px-8 py-20 text-center">
          <p className="text-sm opacity-60" style={{ color: 'var(--site-ink)' }}>
            Toutes les sections sont masquées. Réactivez-en une dans le panneau de gauche.
          </p>
        </div>
      ) : (
        keys.map((key) => {
          const Renderer = RENDERERS[key];
          return (
            <SectionFrame
              key={key}
              sectionKey={key}
              selected={selectedSection === key}
              onSelect={onSelectSection}
            >
              <Renderer site={site} />
            </SectionFrame>
          );
        })
      )}
    </div>
  );
}
