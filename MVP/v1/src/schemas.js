const { z } = require('zod')

const boolish = z.union([z.boolean(), z.literal('ja'), z.literal('nee')]).transform(v => {
  if (v === 'ja') return true
  if (v === 'nee') return false
  return v
})

const enumWithEmpty = (values) =>
  z.union([z.enum(values), z.literal('')]).transform(v => (v === '' ? undefined : v))

const boolishWithEmpty = z.union([boolish, z.literal('')]).transform(v => (v === '' ? undefined : v))

const answersSchema = z.object({
  gezag: z
    .object({
      wieBepaaltWerktijden: enumWithEmpty(['opdrachtgever', 'samen', 'zelf']).optional(),
      kunJeOpdrachtenWeigeren: boolishWithEmpty.optional(),
      moetJeRapporteren: boolishWithEmpty.optional()
    })
    .partial()
    .optional(),
  persoonlijkeArbeid: z
    .object({
      magUitbesteden: boolishWithEmpty.optional(),
      eigenTools: boolishWithEmpty.optional(),
      werkLocatie: enumWithEmpty(['bij_opdrachtgever', 'hybride', 'remote']).optional()
    })
    .partial()
    .optional(),
  loon: z
    .object({
      betalingBasis: enumWithEmpty(['uur', 'dag', 'resultaat']).optional(),
      eigenPrijzen: boolishWithEmpty.optional(),
      factuurBTW: boolishWithEmpty.optional()
    })
    .partial()
    .optional(),
  ondernemerschap: z
    .object({
      meerdereOpdrachtgevers: boolishWithEmpty.optional(),
      eigenWebsiteMarketing: boolishWithEmpty.optional(),
      kvk: boolishWithEmpty.optional(),
      btwNummer: boolishWithEmpty.optional()
    })
    .partial()
    .optional()
}).optional()

const extractedSchema = z
  .object({
    rateAmount: z.number().nullable().optional(),
    rateType: z.enum(['hour', 'day']).nullable().optional(),
    location: z.enum(['client', 'remote', 'hybrid']).nullable().optional(),
    workingHours: z.enum(['fixed', 'flexible']).nullable().optional(),
    substitutability: z.enum(['allowed', 'restricted', 'forbidden']).nullable().optional(),
    duration: z
      .object({
        value: z.number().nullable(),
        unit: z.enum(['days', 'weeks', 'months', 'years', 'indefinite'])
      })
      .nullable()
      .optional(),
    exclusivity: z.boolean().nullable().optional(),
    otherClientsMentioned: z.number().nullable().optional()
  })
  .optional()

module.exports = { answersSchema, extractedSchema }


