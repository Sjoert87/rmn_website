import {defineArrayMember, defineField, defineType} from 'sanity'

/* Alles is optioneel: een leeg veld laat de tekst/foto uit de HTML staan. */
const beeldVeld = (name: string, title: string) =>
  defineField({
    name,
    title,
    type: 'image',
    options: {hotspot: true},
    fields: [defineField({name: 'alt', title: 'Alternatieve tekst', type: 'string'})],
  })

export const homepage = defineType({
  name: 'homepage',
  title: 'Homepage',
  type: 'document',
  groups: [
    {name: 'home', title: 'Home', default: true},
    {name: 'themas', title: 'Thema’s'},
    {name: 'bestuur', title: 'Bestuur'},
    {name: 'contact', title: 'Contact'},
  ],
  fields: [
    defineField({name: 'heroTitel', title: 'Kop', type: 'string', group: 'home'}),
    defineField({name: 'heroIntro', title: 'Intro', type: 'text', rows: 4, group: 'home'}),
    defineField({name: 'themasIntro', title: 'Intro thema’s', type: 'text', rows: 4, group: 'themas'}),
    defineField({
      name: 'themas',
      title: 'Thema’s',
      description: 'Vier thema’s, in de volgorde van de site.',
      type: 'array',
      group: 'themas',
      validation: (r) => r.max(4),
      of: [
        defineArrayMember({
          type: 'object',
          name: 'thema',
          fields: [
            defineField({name: 'titel', title: 'Titel', type: 'string'}),
            defineField({name: 'tekst', title: 'Tekst', type: 'text', rows: 5}),
            beeldVeld('beeld', 'Foto'),
          ],
          preview: {select: {title: 'titel', media: 'beeld'}},
        }),
      ],
    }),
    defineField({
      name: 'bestuur',
      title: 'Bestuursleden',
      description: 'Vier personen, in de volgorde van de site.',
      type: 'array',
      group: 'bestuur',
      validation: (r) => r.max(4),
      of: [
        defineArrayMember({
          type: 'object',
          name: 'persoon',
          fields: [
            defineField({name: 'naam', title: 'Naam', type: 'string'}),
            defineField({name: 'rol', title: 'Rol', type: 'string'}),
            beeldVeld('foto', 'Portret'),
          ],
          preview: {select: {title: 'naam', subtitle: 'rol', media: 'foto'}},
        }),
      ],
    }),
    defineField({
      name: 'kanalen',
      title: 'Contactkanalen',
      description: 'Algemeen, Voor leden, Lid worden, Media (in deze volgorde).',
      type: 'array',
      group: 'contact',
      validation: (r) => r.max(4),
      of: [
        defineArrayMember({
          type: 'object',
          name: 'kanaal',
          fields: [
            defineField({name: 'label', title: 'Kop', type: 'string'}),
            defineField({name: 'telefoon', title: 'Telefoon', type: 'string'}),
            defineField({name: 'email', title: 'E-mail', type: 'string', validation: (r) => r.email()}),
          ],
          preview: {select: {title: 'label', subtitle: 'email'}},
        }),
      ],
    }),
    defineField({name: 'postadres', title: 'Postadres', type: 'text', rows: 2, group: 'contact'}),
    defineField({name: 'bezoekadres', title: 'Bezoekadres', type: 'text', rows: 2, group: 'contact'}),
  ],
  preview: {prepare: () => ({title: 'Homepage'})},
})
