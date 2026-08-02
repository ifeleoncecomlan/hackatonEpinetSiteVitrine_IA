'use client';

import { GripVertical, Plus, Trash2 } from 'lucide-react';
import * as React from 'react';

import { SECTION_LABELS, type SectionKey, type SiteSchema, type SiteSections } from '@svia/schema';

import { SERVICE_ICON_NAMES } from '@/components/preview/media';
import { Field, Input, Select, Textarea } from '@/components/ui/field';
import { ImageDrop, UploadedPreview } from '@/components/ui/image-drop';
import { cn } from '@/lib/cn';

/**
 * Édition directe d'une section.
 *
 * Chaque champ écrit dans le JSON du projet, qui est la source de vérité —
 * exactement la même que celle qu'alimente l'édition par prompt. Aucun appel
 * au modèle ici : c'est le mode rapide et fiable, celui sur lequel on
 * s'appuie en démo live.
 */

type Patch = (recipe: (sections: SiteSections) => void) => void;

function Group({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3.5">
      {title && (
        <p className="text-[11px] font-medium tracking-[0.1em] text-ink-3 uppercase">{title}</p>
      )}
      {children}
    </div>
  );
}

function RepeatItem({
  label,
  onRemove,
  children,
}: {
  label: string;
  onRemove: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-md border border-line bg-surface-2/40 p-3">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-[11px] font-medium text-ink-3">
          <GripVertical className="h-3 w-3 opacity-50" aria-hidden />
          {label}
        </span>
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Supprimer ${label}`}
          className="rounded-xs p-1 text-ink-3 transition-colors hover:bg-danger/10 hover:text-danger"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="flex flex-col gap-3">{children}</div>
    </div>
  );
}

function AddButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-center gap-1.5 rounded-md border border-dashed border-line py-2 text-[12.5px] text-ink-3 transition-colors hover:border-accent hover:text-accent"
    >
      <Plus className="h-3.5 w-3.5" />
      {children}
    </button>
  );
}

/**
 * Champs d'une image du schéma.
 *
 * Deux provenances possibles, et la photo de l'utilisateur passe en premier :
 * c'est elle qui fait la valeur d'un site vitrine d'artisan. La banque
 * d'images ne sert qu'à combler ce qu'il n'a pas photographié.
 */
function ImageFields({
  image,
  onChange,
  label = 'Image',
  projectId,
  fieldId,
}: {
  image: NonNullable<SiteSections['hero']>['image'];
  onChange: (next: NonNullable<NonNullable<SiteSections['hero']>['image']>) => void;
  label?: string;
  projectId: string;
  fieldId: string;
}) {
  const current = image ?? { source: 'user_upload' as const, query: '', url: null, alt: '' };
  const [showUrlInput, setShowUrlInput] = React.useState(false);

  return (
    <Group title={label}>
      <Field label="Provenance" htmlFor={`${fieldId}-source`}>
        <Select
          id={`${fieldId}-source`}
          value={current.source}
          onChange={(event) =>
            onChange({ ...current, source: event.target.value as 'unsplash' | 'user_upload' })
          }
        >
          <option value="user_upload">Ma photo</option>
          <option value="unsplash">Banque d&apos;images (Unsplash)</option>
        </Select>
      </Field>

      {current.source === 'user_upload' ? (
        <div className="flex flex-col gap-2">
          {current.url && (
            <UploadedPreview
              url={current.url}
              alt={current.alt}
              onRemove={() => onChange({ ...current, url: null })}
            />
          )}

          <ImageDrop
            compact
            projectId={projectId}
            label={current.url ? 'Remplacer la photo' : 'Choisir une photo'}
            onUploaded={([result]) => {
              if (result) onChange({ ...current, source: 'user_upload', url: result.url });
            }}
          />

          {showUrlInput ? (
            <Field label="…ou une URL déjà en ligne" htmlFor={`${fieldId}-url`}>
              <Input
                id={`${fieldId}-url`}
                value={current.url ?? ''}
                onChange={(event) => onChange({ ...current, url: event.target.value || null })}
                placeholder="https://…/photo.webp"
              />
            </Field>
          ) : (
            <button
              type="button"
              onClick={() => setShowUrlInput(true)}
              className="self-start text-[11.5px] text-ink-3 underline-offset-2 transition-colors hover:text-accent hover:underline"
            >
              La photo est déjà en ligne ? Coller une URL
            </button>
          )}
        </div>
      ) : (
        <Field
          label="Mots-clés"
          htmlFor={`${fieldId}-query`}
          help="En anglais : ce sont eux qui sont envoyés à l'API Unsplash."
        >
          <Input
            id={`${fieldId}-query`}
            value={current.query ?? ''}
            onChange={(event) => onChange({ ...current, query: event.target.value })}
            placeholder="artisan wood workshop"
          />
        </Field>
      )}

      <Field
        label="Texte alternatif"
        htmlFor={`${fieldId}-alt`}
        help="Décrit l'image aux lecteurs d'écran. Son absence coûte directement des points d'accessibilité Lighthouse."
      >
        <Input
          id={`${fieldId}-alt`}
          value={current.alt ?? ''}
          onChange={(event) => onChange({ ...current, alt: event.target.value })}
          placeholder="Atelier de menuiserie avec établi"
        />
      </Field>
    </Group>
  );
}

export function SectionEditor({
  sectionKey,
  site,
  patch,
}: {
  sectionKey: SectionKey;
  site: SiteSchema;
  patch: Patch;
}) {
  const sections = site.sections;

  switch (sectionKey) {
    case 'hero': {
      const hero = sections.hero ?? {};
      return (
        <div className="flex flex-col gap-5">
          <Group>
            <Field label="Titre principal" htmlFor="hero-headline" hint={`${(hero.headline ?? '').length}/90`}>
              <Textarea
                id="hero-headline"
                rows={2}
                maxLength={90}
                value={hero.headline ?? ''}
                onChange={(event) => patch((draft) => void ((draft.hero ??= {}).headline = event.target.value))}
              />
            </Field>
            <Field label="Sous-titre" htmlFor="hero-sub">
              <Textarea
                id="hero-sub"
                rows={2}
                maxLength={160}
                value={hero.subheadline ?? ''}
                onChange={(event) => patch((draft) => void ((draft.hero ??= {}).subheadline = event.target.value))}
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Texte du bouton" htmlFor="hero-cta">
                <Input
                  id="hero-cta"
                  value={hero.ctaText ?? ''}
                  onChange={(event) =>
                    patch((draft) => void ((draft.hero ??= {}).ctaText = event.target.value || null))
                  }
                />
              </Field>
              <Field label="Lien" htmlFor="hero-cta-link">
                <Input
                  id="hero-cta-link"
                  value={hero.ctaLink ?? ''}
                  onChange={(event) =>
                    patch((draft) => void ((draft.hero ??= {}).ctaLink = event.target.value || null))
                  }
                  placeholder="#contact"
                />
              </Field>
            </div>
          </Group>

          <ImageFields
            image={hero.image}
            onChange={(next) => patch((draft) => void ((draft.hero ??= {}).image = next))}
            label="Image d'accueil"
            projectId={site.projectId}
            fieldId="hero-image"
          />
        </div>
      );
    }

    case 'about': {
      const about = sections.about ?? {};
      return (
        <div className="flex flex-col gap-5">
          <Group>
            <Field label="Titre" htmlFor="about-title">
              <Input
                id="about-title"
                value={about.title ?? ''}
                onChange={(event) => patch((draft) => void ((draft.about ??= {}).title = event.target.value))}
              />
            </Field>
            <Field label="Texte" htmlFor="about-content" hint={`${(about.content ?? '').length} caractères`}>
              <Textarea
                id="about-content"
                rows={7}
                value={about.content ?? ''}
                onChange={(event) => patch((draft) => void ((draft.about ??= {}).content = event.target.value))}
              />
            </Field>
          </Group>

          <Group title="Chiffres clés">
            {(about.stats ?? []).map((stat, index) => (
              <RepeatItem
                key={index}
                label={`Chiffre ${index + 1}`}
                onRemove={() => patch((draft) => void draft.about!.stats!.splice(index, 1))}
              >
                <div className="grid grid-cols-[5rem_1fr] gap-2">
                  <Field label="Valeur" htmlFor={`stat-value-${index}`}>
                    <Input
                      id={`stat-value-${index}`}
                      value={stat.value}
                      onChange={(event) => patch((draft) => void (draft.about!.stats![index].value = event.target.value))}
                    />
                  </Field>
                  <Field label="Libellé" htmlFor={`stat-label-${index}`}>
                    <Input
                      id={`stat-label-${index}`}
                      value={stat.label}
                      onChange={(event) => patch((draft) => void (draft.about!.stats![index].label = event.target.value))}
                    />
                  </Field>
                </div>
              </RepeatItem>
            ))}
            <AddButton
              onClick={() =>
                patch((draft) => {
                  const target = (draft.about ??= {});
                  (target.stats ??= []).push({ label: 'Nouveau libellé', value: '0' });
                })
              }
            >
              Ajouter un chiffre clé
            </AddButton>
          </Group>

          <ImageFields
            image={about.image}
            onChange={(next) => patch((draft) => void ((draft.about ??= {}).image = next))}
            label="Illustration"
            projectId={site.projectId}
            fieldId="about-image"
          />
        </div>
      );
    }

    case 'services': {
      const services = sections.services ?? {};
      return (
        <div className="flex flex-col gap-5">
          <Field label="Titre de la section" htmlFor="services-title">
            <Input
              id="services-title"
              value={services.title ?? ''}
              onChange={(event) => patch((draft) => void ((draft.services ??= {}).title = event.target.value))}
            />
          </Field>

          <Group title="Prestations">
            {(services.items ?? []).map((item, index) => (
              <RepeatItem
                key={item.id}
                label={item.name || `Service ${index + 1}`}
                onRemove={() => patch((draft) => void draft.services!.items!.splice(index, 1))}
              >
                <Field label="Nom" htmlFor={`srv-name-${index}`}>
                  <Input
                    id={`srv-name-${index}`}
                    value={item.name}
                    onChange={(event) => patch((draft) => void (draft.services!.items![index].name = event.target.value))}
                  />
                </Field>
                <Field label="Description" htmlFor={`srv-desc-${index}`}>
                  <Textarea
                    id={`srv-desc-${index}`}
                    rows={2}
                    value={item.description ?? ''}
                    onChange={(event) =>
                      patch((draft) => void (draft.services!.items![index].description = event.target.value))
                    }
                  />
                </Field>
                <div className="grid grid-cols-2 gap-2">
                  <Field label="Icône" htmlFor={`srv-icon-${index}`}>
                    <Select
                      id={`srv-icon-${index}`}
                      value={item.icon ?? 'sparkles'}
                      onChange={(event) =>
                        patch((draft) => void (draft.services!.items![index].icon = event.target.value))
                      }
                    >
                      {SERVICE_ICON_NAMES.map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Prix" htmlFor={`srv-price-${index}`}>
                    <Input
                      id={`srv-price-${index}`}
                      value={item.price ?? ''}
                      onChange={(event) =>
                        patch((draft) => void (draft.services!.items![index].price = event.target.value || null))
                      }
                      placeholder="à partir de…"
                    />
                  </Field>
                </div>
              </RepeatItem>
            ))}
            <AddButton
              onClick={() =>
                patch((draft) => {
                  const target = (draft.services ??= {});
                  const items = (target.items ??= []);
                  items.push({
                    id: `srv_${String(items.length + 1).padStart(2, '0')}_${Math.random().toString(36).slice(2, 5)}`,
                    name: 'Nouveau service',
                    description: '',
                    icon: 'sparkles',
                  });
                })
              }
            >
              Ajouter un service
            </AddButton>
          </Group>
        </div>
      );
    }

    case 'gallery': {
      const gallery = sections.gallery ?? {};
      return (
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Titre" htmlFor="gallery-title">
              <Input
                id="gallery-title"
                value={gallery.title ?? ''}
                onChange={(event) => patch((draft) => void ((draft.gallery ??= {}).title = event.target.value))}
              />
            </Field>
            <Field label="Disposition" htmlFor="gallery-layout">
              <Select
                id="gallery-layout"
                value={gallery.layout ?? 'grid'}
                onChange={(event) =>
                  patch((draft) => void ((draft.gallery ??= {}).layout = event.target.value as 'grid' | 'masonry' | 'carousel'))
                }
              >
                <option value="grid">Grille régulière</option>
                <option value="masonry">Mosaïque</option>
                <option value="carousel">Carrousel</option>
              </Select>
            </Field>
          </div>

          <Group title={`Images (${gallery.images?.length ?? 0})`}>
            {/* La galerie est LA section où l'utilisateur apporte ses propres
                photos, souvent une dizaine d'un coup. Le dépôt multiple passe
                donc avant tout le reste, et chaque photo n'est dépliée que si
                on veut en régler le détail. */}
            <ImageDrop
              multiple
              projectId={site.projectId}
              label="Ajouter mes photos"
              hint="Plusieurs à la fois. Cliquez, glissez, ou collez (Ctrl+V)."
              onUploaded={(results) =>
                patch((draft) => {
                  const target = (draft.gallery ??= {});
                  const images = (target.images ??= []);
                  for (const result of results) {
                    images.push({ source: 'user_upload', query: null, url: result.url, alt: '' });
                  }
                })
              }
            />

            {(gallery.images ?? []).some((image) => image?.url && !image.alt) && (
              <p className="rounded-md border border-warn/25 bg-warn/8 p-2.5 text-[12px] leading-relaxed text-ink-2">
                Certaines photos n&apos;ont pas de texte alternatif. Décrivez-les ci-dessous : c&apos;est
                ce qui fait la différence entre 94 et 100 en accessibilité.
              </p>
            )}

            {(gallery.images ?? []).map((image, index) => (
              <RepeatItem
                key={index}
                label={image?.alt || `Image ${index + 1}`}
                onRemove={() => patch((draft) => void draft.gallery!.images!.splice(index, 1))}
              >
                <ImageFields
                  image={image}
                  onChange={(next) => patch((draft) => void (draft.gallery!.images![index] = next))}
                  label={`Image ${index + 1}`}
                  projectId={site.projectId}
                  fieldId={`gallery-image-${index}`}
                />
              </RepeatItem>
            ))}

            <AddButton
              onClick={() =>
                patch((draft) => {
                  const target = (draft.gallery ??= {});
                  (target.images ??= []).push({ source: 'unsplash', query: '', url: null, alt: '' });
                })
              }
            >
              Ajouter une image de banque
            </AddButton>
          </Group>
        </div>
      );
    }

    case 'testimonials': {
      const testimonials = sections.testimonials ?? {};
      return (
        <div className="flex flex-col gap-5">
          <Field label="Titre" htmlFor="testimonials-title">
            <Input
              id="testimonials-title"
              value={testimonials.title ?? ''}
              onChange={(event) => patch((draft) => void ((draft.testimonials ??= {}).title = event.target.value))}
            />
          </Field>

          <Group title="Avis">
            {(testimonials.items ?? []).map((item, index) => (
              <RepeatItem
                key={index}
                label={item.author || `Avis ${index + 1}`}
                onRemove={() => patch((draft) => void draft.testimonials!.items!.splice(index, 1))}
              >
                <Field label="Témoignage" htmlFor={`tst-content-${index}`}>
                  <Textarea
                    id={`tst-content-${index}`}
                    rows={3}
                    value={item.content}
                    onChange={(event) =>
                      patch((draft) => void (draft.testimonials!.items![index].content = event.target.value))
                    }
                  />
                </Field>
                <div className="grid grid-cols-[1fr_1fr_4.5rem] gap-2">
                  <Field label="Auteur" htmlFor={`tst-author-${index}`}>
                    <Input
                      id={`tst-author-${index}`}
                      value={item.author}
                      onChange={(event) =>
                        patch((draft) => void (draft.testimonials!.items![index].author = event.target.value))
                      }
                    />
                  </Field>
                  <Field label="Rôle" htmlFor={`tst-role-${index}`}>
                    <Input
                      id={`tst-role-${index}`}
                      value={item.role ?? ''}
                      onChange={(event) =>
                        patch((draft) => void (draft.testimonials!.items![index].role = event.target.value || null))
                      }
                    />
                  </Field>
                  <Field label="Note" htmlFor={`tst-rating-${index}`}>
                    <Select
                      id={`tst-rating-${index}`}
                      value={String(item.rating ?? '')}
                      onChange={(event) =>
                        patch(
                          (draft) =>
                            void (draft.testimonials!.items![index].rating = event.target.value
                              ? Number(event.target.value)
                              : null),
                        )
                      }
                    >
                      <option value="">—</option>
                      {[1, 2, 3, 4, 5].map((value) => (
                        <option key={value} value={value}>
                          {value}
                        </option>
                      ))}
                    </Select>
                  </Field>
                </div>
              </RepeatItem>
            ))}
            <AddButton
              onClick={() =>
                patch((draft) => {
                  const target = (draft.testimonials ??= {});
                  (target.items ??= []).push({ author: 'Nouveau client', content: '', rating: 5 });
                })
              }
            >
              Ajouter un témoignage
            </AddButton>
          </Group>
        </div>
      );
    }

    case 'team': {
      const team = sections.team ?? {};
      return (
        <div className="flex flex-col gap-5">
          <Field label="Titre" htmlFor="team-title">
            <Input
              id="team-title"
              value={team.title ?? ''}
              onChange={(event) => patch((draft) => void ((draft.team ??= {}).title = event.target.value))}
            />
          </Field>

          <Group title="Membres">
            {(team.members ?? []).map((member, index) => (
              <RepeatItem
                key={index}
                label={member.name || `Membre ${index + 1}`}
                onRemove={() => patch((draft) => void draft.team!.members!.splice(index, 1))}
              >
                <div className="grid grid-cols-2 gap-2">
                  <Field label="Nom" htmlFor={`team-name-${index}`}>
                    <Input
                      id={`team-name-${index}`}
                      value={member.name}
                      onChange={(event) => patch((draft) => void (draft.team!.members![index].name = event.target.value))}
                    />
                  </Field>
                  <Field label="Fonction" htmlFor={`team-role-${index}`}>
                    <Input
                      id={`team-role-${index}`}
                      value={member.role ?? ''}
                      onChange={(event) =>
                        patch((draft) => void (draft.team!.members![index].role = event.target.value || null))
                      }
                    />
                  </Field>
                </div>
                <ImageFields
                  image={member.image}
                  onChange={(next) => patch((draft) => void (draft.team!.members![index].image = next))}
                  label={`Photo — ${member.name || index + 1}`}
                  projectId={site.projectId}
                  fieldId={`team-image-${index}`}
                />
              </RepeatItem>
            ))}
            <AddButton
              onClick={() =>
                patch((draft) => {
                  const target = (draft.team ??= {});
                  (target.members ??= []).push({ name: 'Nouveau membre', role: '' });
                })
              }
            >
              Ajouter un membre
            </AddButton>
          </Group>
        </div>
      );
    }

    case 'countdown': {
      const countdown = sections.countdown ?? {};
      const value = countdown.targetDate ? countdown.targetDate.slice(0, 16) : '';
      return (
        <div className="flex flex-col gap-4">
          <Field label="Intitulé" htmlFor="countdown-label">
            <Input
              id="countdown-label"
              value={countdown.label ?? ''}
              onChange={(event) => patch((draft) => void ((draft.countdown ??= {}).label = event.target.value))}
            />
          </Field>
          <Field
            label="Date et heure de l'événement"
            htmlFor="countdown-date"
            help="Le compte à rebours de la preview se met à jour chaque seconde."
          >
            <Input
              id="countdown-date"
              type="datetime-local"
              value={value}
              onChange={(event) =>
                patch(
                  (draft) =>
                    void ((draft.countdown ??= {}).targetDate = event.target.value
                      ? new Date(event.target.value).toISOString()
                      : undefined),
                )
              }
            />
          </Field>
        </div>
      );
    }

    case 'program': {
      const program = sections.program ?? {};
      return (
        <div className="flex flex-col gap-5">
          <Field label="Titre" htmlFor="program-title">
            <Input
              id="program-title"
              value={program.title ?? ''}
              onChange={(event) => patch((draft) => void ((draft.program ??= {}).title = event.target.value))}
            />
          </Field>

          {(program.days ?? []).map((day, dayIndex) => (
            <RepeatItem
              key={dayIndex}
              label={day.label || `Journée ${dayIndex + 1}`}
              onRemove={() => patch((draft) => void draft.program!.days!.splice(dayIndex, 1))}
            >
              <div className="grid grid-cols-2 gap-2">
                <Field label="Date" htmlFor={`day-date-${dayIndex}`}>
                  <Input
                    id={`day-date-${dayIndex}`}
                    type="date"
                    value={day.date.slice(0, 10)}
                    onChange={(event) => patch((draft) => void (draft.program!.days![dayIndex].date = event.target.value))}
                  />
                </Field>
                <Field label="Intitulé" htmlFor={`day-label-${dayIndex}`}>
                  <Input
                    id={`day-label-${dayIndex}`}
                    value={day.label ?? ''}
                    onChange={(event) =>
                      patch((draft) => void (draft.program!.days![dayIndex].label = event.target.value || null))
                    }
                    placeholder="Jour 1"
                  />
                </Field>
              </div>

              {day.items.map((item, itemIndex) => (
                <div key={itemIndex} className="rounded-sm border border-line bg-surface p-2.5">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-[11px] text-ink-3">Créneau {itemIndex + 1}</span>
                    <button
                      type="button"
                      onClick={() => patch((draft) => void draft.program!.days![dayIndex].items.splice(itemIndex, 1))}
                      aria-label="Supprimer le créneau"
                      className="rounded-xs p-1 text-ink-3 hover:text-danger"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                  <div className="grid grid-cols-[4.5rem_1fr] gap-2">
                    <Field label="Heure" htmlFor={`slot-time-${dayIndex}-${itemIndex}`}>
                      <Input
                        id={`slot-time-${dayIndex}-${itemIndex}`}
                        value={item.time}
                        onChange={(event) =>
                          patch((draft) => void (draft.program!.days![dayIndex].items[itemIndex].time = event.target.value))
                        }
                      />
                    </Field>
                    <Field label="Intitulé" htmlFor={`slot-title-${dayIndex}-${itemIndex}`}>
                      <Input
                        id={`slot-title-${dayIndex}-${itemIndex}`}
                        value={item.title}
                        onChange={(event) =>
                          patch((draft) => void (draft.program!.days![dayIndex].items[itemIndex].title = event.target.value))
                        }
                      />
                    </Field>
                  </div>
                </div>
              ))}

              <AddButton
                onClick={() =>
                  patch((draft) =>
                    void draft.program!.days![dayIndex].items.push({ time: '09:00', title: 'Nouveau créneau' }),
                  )
                }
              >
                Ajouter un créneau
              </AddButton>
            </RepeatItem>
          ))}

          <AddButton
            onClick={() =>
              patch((draft) => {
                const target = (draft.program ??= {});
                const days = (target.days ??= []);
                days.push({
                  date: new Date().toISOString().slice(0, 10),
                  label: `Jour ${days.length + 1}`,
                  items: [{ time: '09:00', title: 'Ouverture' }],
                });
              })
            }
          >
            Ajouter une journée
          </AddButton>
        </div>
      );
    }

    case 'offer': {
      const offer = sections.offer ?? {};
      return (
        <div className="flex flex-col gap-4">
          <Field label="Titre de l'offre" htmlFor="offer-title">
            <Input
              id="offer-title"
              value={offer.title ?? ''}
              onChange={(event) => patch((draft) => void ((draft.offer ??= {}).title = event.target.value))}
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Prix" htmlFor="offer-price">
              <Input
                id="offer-price"
                value={offer.price ?? ''}
                onChange={(event) => patch((draft) => void ((draft.offer ??= {}).price = event.target.value || null))}
                placeholder="25 000 FCFA"
              />
            </Field>
            <Field label="Prix barré" htmlFor="offer-original">
              <Input
                id="offer-original"
                value={offer.originalPrice ?? ''}
                onChange={(event) =>
                  patch((draft) => void ((draft.offer ??= {}).originalPrice = event.target.value || null))
                }
                placeholder="40 000 FCFA"
              />
            </Field>
          </div>
          <Field label="Description" htmlFor="offer-desc">
            <Textarea
              id="offer-desc"
              rows={3}
              value={offer.description ?? ''}
              onChange={(event) => patch((draft) => void ((draft.offer ??= {}).description = event.target.value))}
            />
          </Field>
          <Field
            label="Ce qui est inclus"
            htmlFor="offer-features"
            help="Une ligne par élément."
          >
            <Textarea
              id="offer-features"
              rows={3}
              value={(offer.features ?? []).join('\n')}
              onChange={(event) =>
                patch(
                  (draft) =>
                    void ((draft.offer ??= {}).features = event.target.value
                      .split('\n')
                      .map((line) => line.trim())
                      .filter(Boolean)),
                )
              }
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Texte du bouton" htmlFor="offer-cta">
              <Input
                id="offer-cta"
                value={offer.ctaText ?? ''}
                onChange={(event) => patch((draft) => void ((draft.offer ??= {}).ctaText = event.target.value || null))}
              />
            </Field>
            <Field label="Échéance" htmlFor="offer-deadline">
              <Input
                id="offer-deadline"
                type="date"
                value={offer.deadline ? offer.deadline.slice(0, 10) : ''}
                onChange={(event) =>
                  patch(
                    (draft) =>
                      void ((draft.offer ??= {}).deadline = event.target.value
                        ? new Date(event.target.value).toISOString()
                        : null),
                  )
                }
              />
            </Field>
          </div>
        </div>
      );
    }

    case 'contact': {
      const contact = sections.contact ?? {};
      return (
        <div className="flex flex-col gap-5">
          <Group>
            <Field label="Titre" htmlFor="contact-title">
              <Input
                id="contact-title"
                value={contact.title ?? ''}
                onChange={(event) => patch((draft) => void ((draft.contact ??= {}).title = event.target.value))}
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Téléphone" htmlFor="contact-phone">
                <Input
                  id="contact-phone"
                  value={contact.phone ?? ''}
                  onChange={(event) => patch((draft) => void ((draft.contact ??= {}).phone = event.target.value || null))}
                />
              </Field>
              <Field label="E-mail" htmlFor="contact-email">
                <Input
                  id="contact-email"
                  value={contact.email ?? ''}
                  onChange={(event) => patch((draft) => void ((draft.contact ??= {}).email = event.target.value || null))}
                />
              </Field>
            </div>
            <Field label="Adresse" htmlFor="contact-address">
              <Input
                id="contact-address"
                value={contact.address ?? ''}
                onChange={(event) => patch((draft) => void ((draft.contact ??= {}).address = event.target.value || null))}
              />
            </Field>
            <Field label="Horaires" htmlFor="contact-hours">
              <Input
                id="contact-hours"
                value={contact.hours ?? ''}
                onChange={(event) => patch((draft) => void ((draft.contact ??= {}).hours = event.target.value || null))}
                placeholder="Lundi – Samedi, 8h – 18h"
              />
            </Field>
          </Group>

          <Group title="WhatsApp">
            <Field label="Numéro" htmlFor="contact-wa">
              <Input
                id="contact-wa"
                value={contact.whatsapp?.number ?? ''}
                onChange={(event) =>
                  patch((draft) => {
                    const target = (draft.contact ??= {});
                    target.whatsapp = {
                      ...target.whatsapp,
                      number: event.target.value || null,
                      enabled: Boolean(event.target.value),
                    };
                  })
                }
                placeholder="+2290197000000"
              />
            </Field>
            <Field label="Message pré-rempli" htmlFor="contact-wa-msg">
              <Textarea
                id="contact-wa-msg"
                rows={2}
                value={contact.whatsapp?.prefilledMessage ?? ''}
                onChange={(event) =>
                  patch((draft) => {
                    const target = (draft.contact ??= {});
                    target.whatsapp = { ...target.whatsapp, prefilledMessage: event.target.value };
                  })
                }
              />
            </Field>
          </Group>

          <Group title="Réseaux sociaux">
            {(['facebook', 'instagram', 'linkedin'] as const).map((network) => (
              <Field key={network} label={network[0].toUpperCase() + network.slice(1)} htmlFor={`social-${network}`}>
                <Input
                  id={`social-${network}`}
                  value={contact.socials?.[network] ?? ''}
                  onChange={(event) =>
                    patch((draft) => {
                      const target = (draft.contact ??= {});
                      target.socials = { ...target.socials, [network]: event.target.value || null };
                    })
                  }
                />
              </Field>
            ))}
          </Group>
        </div>
      );
    }

    case 'footer': {
      const footer = sections.footer ?? {};
      return (
        <div className="flex flex-col gap-4">
          <Field label="Mentions légales" htmlFor="footer-legal">
            <Textarea
              id="footer-legal"
              rows={2}
              value={footer.legalMentions ?? ''}
              onChange={(event) =>
                patch((draft) => void ((draft.footer ??= {}).legalMentions = event.target.value || null))
              }
            />
          </Field>
          <label className="flex items-center gap-2 text-[13px] text-ink-2">
            <input
              type="checkbox"
              checked={footer.showSocials !== false}
              onChange={(event) => patch((draft) => void ((draft.footer ??= {}).showSocials = event.target.checked))}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            Afficher les réseaux sociaux dans le pied de page
          </label>
        </div>
      );
    }

    default:
      return (
        <p className={cn('text-[13px] text-ink-3')}>
          Aucun champ à éditer pour « {SECTION_LABELS[sectionKey]} ».
        </p>
      );
  }
}
