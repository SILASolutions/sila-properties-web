import type { ButtonVariant } from '@/design/buttons'
import { type ReactNode, useId } from 'react'

import { Prose } from '@/design/primitives/Prose'
import type { Locale } from '@/i18n/config'
import { getGlobal, getStatValues } from '@/lib/cms'
import { cx } from '@/lib/cx'
import type { FormStrings } from '@/lib/forms/messages'
import { type InputField, inputFields } from '@/lib/forms/rules'
import { localizePath } from '@/lib/links'
import { pagePaths } from '@/lib/page-paths'
import type { Form } from '@/payload-types'
import { hasText } from '@/lib/has-text'

import { FormShell, SelectControl } from './Component.client'

type Field = NonNullable<Form['fields']>[number]

const AUTOCOMPLETE: Record<string, string> = {
  name: 'name',
  company: 'organization',
  email: 'email',
  phone: 'tel',
}

/** The consent box's label, its {privacy} token made the link to the privacy notice. */
function ConsentLabel({ text, link, href }: { text: string; link: string; href?: string }) {
  const [before, after] = text.split('{privacy}')
  const anchor = <a href={href}>{link}</a>
  if (after === undefined) {
    return (
      <>
        {before}
        <span className="pl">{anchor}</span>
      </>
    )
  }
  return (
    <>
      {before}
      {anchor}
      {after}
    </>
  )
}

/** One field in the reference's markup (`.f`; `.f.w` spans both columns). */
function FormField({
  field,
  prefix,
  preselect,
  routedBy,
  privacy,
  chooseLabel,
}: {
  field: Field
  prefix: string
  preselect?: string
  /** The answer the form routes on (its routing field; the division by default, ADR-0006). */
  routedBy: string
  privacy?: string
  chooseLabel: string
}) {
  if (!('name' in field) || !field.name) return null
  const id = `${prefix}-${field.name}`
  const wide = (field.width ?? 100) > 50
  const label = 'label' in field ? (field.label ?? field.name) : field.name
  const placeholder = 'placeholder' in field ? (field.placeholder ?? undefined) : undefined

  switch (field.blockType) {
    case 'textarea':
      return (
        <div className={cx('f', wide && 'w')} data-required={field.required ? '' : undefined}>
          <label htmlFor={id}>{label}</label>
          <textarea
            id={id}
            name={field.name}
            placeholder={placeholder ?? ' '}
            required={Boolean(field.required)}
          />
        </div>
      )
    case 'select':
      return (
        <SelectControl
          id={id}
          name={field.name}
          label={label}
          placeholder={placeholder ?? chooseLabel}
          options={(field.options ?? []).map(({ label: text, value }) => ({ label: text, value }))}
          // The routed choice can come from the page (a project's own form) or the address
          // (?project=, ?division=: what a CTA's link carries).
          preselect={field.name === routedBy ? preselect : undefined}
          fromAddress={field.name === routedBy ? routedBy : undefined}
          className={wide ? 'w' : undefined}
          required={Boolean(field.required)}
        />
      )
    case 'consent':
      return (
        <div className={cx('f chk', wide && 'w')}>
          <input id={id} name={field.name} type="checkbox" required />
          <label htmlFor={id}>
            <ConsentLabel text={field.label} link={field.linkLabel} href={privacy} />
          </label>
        </div>
      )
    case 'text':
    case 'email':
    case 'number':
      return (
        <div className={cx('f', wide && 'w')} data-required={field.required ? '' : undefined}>
          <label htmlFor={id}>{label}</label>
          <input
            id={id}
            name={field.name}
            type={field.blockType === 'email' ? 'email' : field.name === 'phone' ? 'tel' : 'text'}
            inputMode={field.blockType === 'number' ? 'decimal' : undefined}
            autoComplete={AUTOCOMPLETE[field.name]}
            placeholder={placeholder ?? ' '}
            required={Boolean(field.required)}
          />
        </div>
      )
    default:
      return null
  }
}

/** The privacy notice's address in this language, for the consent box. */
async function privacyHref(fields: Field[], locale: Locale) {
  const consent = fields.find((field) => field.blockType === 'consent')
  if (!consent || consent.blockType !== 'consent') return undefined
  const id = typeof consent.page === 'object' ? consent.page?.id : consent.page
  const paths = id === undefined || id === null ? null : await pagePaths(id)
  return paths ? localizePath(paths[locale], locale) : undefined
}

/** What a form needs from the CMS besides itself: its words, bot check, privacy link and thank-you. */
export type FormContext = {
  strings: FormStrings
  chooseLabel: string
  siteKey?: string
  privacy?: string
  confirmation?: ReactNode
}

export async function formContext(form: Form, locale: Locale): Promise<FormContext> {
  const [strings, settings, stats, privacy] = await Promise.all([
    getGlobal('ui-strings', locale),
    getGlobal('site-settings', locale),
    getStatValues(locale),
    privacyHref(form.fields ?? [], locale),
  ])
  return {
    strings: strings.forms as FormStrings,
    chooseLabel: strings.forms.chooseDivision,
    siteKey:
      form.turnstile === false
        ? undefined
        : settings.turnstileSiteKey || process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || undefined,
    privacy,
    confirmation:
      form.confirmationType !== 'redirect' && hasText(form.confirmationMessage) ? (
        <Prose data={form.confirmationMessage} stats={stats} locale={locale} className="b24" />
      ) : undefined,
  }
}

/**
 * A form-builder form in the reference's form styling: the quick form of the enquiry band and
 * the home story (`.qf`), or the contact page's (`.cf`). It posts to /api/forms/submit (M8);
 * the submit button's label falls back to the form's. Its block loads the context.
 */
export function EnquiryForm({
  form,
  context,
  variant,
  locale,
  preselect,
  buttonLabel,
  buttonVariant = 'outline',
  intro,
  download,
}: {
  form: Form
  context: FormContext
  variant: 'quick' | 'contact'
  locale: Locale
  preselect?: string
  buttonLabel?: string | null
  buttonVariant?: ButtonVariant
  /** The contact form's label and intro, above the fields. */
  intro?: ReactNode
  /** A gated download the form unlocks. */
  download?: number
}) {
  const fields = form.fields ?? []
  const { strings, chooseLabel, siteKey, privacy, confirmation } = context
  // Unique per form on the page: two of the same form (a story panel and a band) never share ids.
  const prefix = `${variant}-${form.id}-${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const rules: InputField[] = inputFields(fields).map((field) => ({
    blockType: field.blockType,
    name: field.name,
    required: 'required' in field ? Boolean(field.required) : false,
    options:
      'options' in field && field.options
        ? field.options.map(({ value }) => ({ value }))
        : undefined,
  }))
  return (
    <FormShell
      className={variant === 'quick' ? 'qf' : 'cf'}
      formId={form.id}
      locale={locale}
      rules={rules}
      strings={strings}
      submitLabel={buttonLabel || form.submitButtonLabel || strings.submit}
      buttonVariant={buttonVariant}
      preselect={preselect}
      siteKey={siteKey}
      confirmation={confirmation}
      download={download}
    >
      {intro}
      {fields.map((field, i) => (
        <FormField
          key={field.id ?? i}
          field={field}
          prefix={prefix}
          preselect={preselect}
          routedBy={form.routing?.field || 'division'}
          privacy={privacy}
          chooseLabel={chooseLabel}
        />
      ))}
    </FormShell>
  )
}
