import {defineArrayMember, defineField, defineType} from 'sanity'

export const persbericht = defineType({
  name: 'persbericht',
  title: 'Persbericht',
  type: 'document',
  fields: [
    defineField({name: 'titel', title: 'Titel', type: 'string', validation: (r) => r.required()}),
    defineField({
      name: 'slug',
      title: 'Webadres',
      description: 'Wordt het adres van het artikel: /artikel/<webadres>. Klik op "Generate".',
      type: 'slug',
      options: {source: 'titel', maxLength: 96},
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'datum',
      title: 'Publicatiedatum',
      description: 'Bepaalt de volgorde op de site (nieuwste eerst).',
      type: 'date',
      initialValue: () => new Date().toISOString().slice(0, 10),
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'samenvatting',
      title: 'Samenvatting',
      description: 'Twee à drie regels. Op de homepage wordt na twee regels afgekapt.',
      type: 'text',
      rows: 3,
    }),
    defineField({
      name: 'beeld',
      title: 'Beeld',
      type: 'image',
      options: {hotspot: true},
      fields: [defineField({name: 'alt', title: 'Alternatieve tekst', type: 'string'})],
    }),
    defineField({
      name: 'inhoud',
      title: 'Tekst',
      description: 'Laat leeg als het bericht alleen een pdf is (dan geen "Lees meer").',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'block',
          styles: [
            {title: 'Normaal', value: 'normal'},
            {title: 'Tussenkop', value: 'h2'},
            {title: 'Citaat', value: 'blockquote'},
          ],
        }),
        defineArrayMember({
          type: 'image',
          fields: [defineField({name: 'alt', title: 'Alternatieve tekst', type: 'string'})],
        }),
      ],
    }),
    defineField({
      name: 'pdf',
      title: 'Pdf',
      description: 'Optioneel: de downloadversie van het persbericht.',
      type: 'file',
      options: {accept: 'application/pdf'},
    }),
  ],
  orderings: [{title: 'Publicatiedatum, nieuwste eerst', name: 'datumDesc', by: [{field: 'datum', direction: 'desc'}]}],
  preview: {select: {title: 'titel', subtitle: 'datum', media: 'beeld'}},
})
