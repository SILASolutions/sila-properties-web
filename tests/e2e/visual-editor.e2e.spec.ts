import { expect, type Page, test } from '@playwright/test'

import type { Page as PageDoc, User } from '@/payload-types'
import { fresh } from '@/visual-editor/layout-ops'

import { localPayload } from './payload'

/**
 * The visual editor (ADR-0024): a page changed on the page itself. Words typed over save to the
 * draft and leave the live page alone, sections move and come back with undo, a new one comes
 * from the picker, an editor can only send the page for review, and staff (only staff) see
 * "Edit this page" on the site. Everything happens to a scratch copy of About, never About.
 */
test.describe.configure({ mode: 'serial', timeout: 240_000 })

const RUN = Date.now().toString(36)
const PASSWORD = `Visual-${RUN}-pass!`
const SLUG = `ve-${RUN}`
const IN_PAGE = '.sila-ve-screen iframe[data-shown]'

/** Reading the draft back takes a few seconds on a busy dev server. */
const SLOW = { timeout: 30_000 }

let editor: User
let publisher: User
let doc: PageDoc

const makeUser = async (role: 'editor' | 'publisher') => {
  const cms = await localPayload()
  return cms.create({
    collection: 'users',
    data: {
      name: `Visual ${role} ${RUN}`,
      email: `ve-${role}-${RUN}@test.local`,
      password: PASSWORD,
      roles: [role],
    },
    context: { keepRoles: true },
  })
}

test.beforeAll(async () => {
  // Starting Payload in this worker takes a while when the dev server is busy too.
  test.setTimeout(300_000)
  const cms = await localPayload()
  editor = await makeUser('editor')
  publisher = await makeUser('publisher')
  const { docs } = await cms.find({
    collection: 'pages',
    where: { slug: { equals: 'about' } },
    depth: 0,
    limit: 1,
  })
  const about = docs[0]
  expect(about, 'the About page (pnpm seed)').toBeTruthy()
  doc = await cms.create({
    collection: 'pages',
    data: {
      title: `Visual ${RUN}`,
      slug: SLUG,
      // About's sections, with ids of their own.
      layout: fresh(about!.layout ?? []),
      _status: 'published',
    },
  })
})

test.afterAll(async () => {
  const cms = await localPayload()
  if (doc) await cms.delete({ collection: 'pages', id: doc.id }).catch(() => {})
  await cms
    .delete({
      collection: 'payload-jobs',
      where: { 'input.to': { contains: `-${RUN}@test.local` } },
    })
    .catch(() => {})
  // The page the new-page test made.
  await cms
    .delete({ collection: 'pages', where: { slug: { equals: `new-${RUN}` } } })
    .catch(() => {})
  for (const user of [editor, publisher]) {
    if (user) await cms.delete({ collection: 'users', id: user.id }).catch(() => {})
  }
})

const signIn = async (page: Page, user: User) => {
  const login = await page.request.post('/api/users/login', {
    data: { email: user.email, password: PASSWORD },
  })
  expect(login.ok()).toBe(true)
}

/** The page's draft, read as the signed-in person. */
const draft = (page: Page) =>
  page.evaluate(
    (id) =>
      fetch(`/api/pages/${id}?draft=true&depth=0`).then(
        (r) =>
          r.json() as Promise<{
            layout: { blockType: string; header?: { title?: string } }[]
            reviewStatus?: string
          }>,
      ),
    doc.id,
  )

const order = async (page: Page) => (await draft(page)).layout.map((b) => b.blockType).join(',')

const openEditor = async (page: Page) => {
  await page.goto(`/admin/visual/${doc.id}`)
  const frame = page.frameLocator(IN_PAGE)
  await expect(frame.locator('[data-sila-edit]').first()).toBeVisible({ timeout: 120_000 })
  // An earlier test's colleague may still hold the page (ADR-0027): take it over, as anyone would.
  await expect(page.locator('.sila-ve')).not.toHaveAttribute('data-lock', 'checking', SLOW)
  if ((await page.locator('.sila-ve').getAttribute('data-lock')) === 'theirs')
    await page
      .getByRole('alertdialog', { name: /has this page open/ })
      .getByRole('button', { name: 'Take over' })
      .click()
  await expect(page.locator('.sila-ve')).toHaveAttribute('data-lock', 'mine', SLOW)
  return frame
}

const saved = (page: Page) =>
  expect(page.locator('.sila-ve-status--saved')).toBeVisible({ timeout: 60_000 })

test('words typed over on the page save to the draft, and the live page keeps its own', async ({
  page,
}) => {
  await signIn(page, editor)
  const frame = await openEditor(page)
  const title = frame.locator('[data-sila-section] >> nth=1').locator('[data-sila-edit]').filter({
    hasText: 'SIXTEEN',
  })
  await title.click()
  await page.keyboard.press('Control+a')
  await page.keyboard.type('Built to last.')
  await page.keyboard.press('Enter')
  // The sidebar types along with the page.
  await expect(
    page.locator('.sila-ve-side textarea').filter({ hasText: 'Built to last.' }),
  ).toHaveCount(1)
  await saved(page)
  await expect
    .poll(async () => JSON.stringify((await draft(page)).layout), { timeout: 30_000 })
    .toContain('Built to last.')
  const live = await page.evaluate(
    (id) => fetch(`/api/pages/${id}?depth=0`).then((r) => r.text()),
    doc.id,
  )
  expect(live).not.toContain('Built to last.')
})

test('a section moves from its toolbar, and undo, pressed in the page, puts it back', async ({
  page,
}) => {
  await signIn(page, editor)
  const frame = await openEditor(page)
  const before = await order(page)
  await frame.locator('[data-sila-section] >> nth=1').hover()
  await frame.locator('.sila-ve-bar [data-action="down"]').click()
  await saved(page)
  const [first, second, third, ...rest] = before.split(',')
  await expect.poll(() => order(page), SLOW).toBe([first, third, second, ...rest].join(','))
  await frame.locator('body').press('Control+z')
  await saved(page)
  await expect.poll(() => order(page), SLOW).toBe(before)
})

test('a new section comes from the picker, with words to type over', async ({ page }) => {
  await signIn(page, editor)
  const frame = await openEditor(page)
  const before = await order(page)
  await frame.locator('[data-sila-section]').first().hover()
  await frame.locator('.sila-ve-add').click()
  const picker = page.getByRole('dialog', { name: 'Add a section' })
  await expect(picker).toBeVisible()
  await picker.getByRole('searchbox').fill('CTA band')
  await picker.getByRole('button', { name: /CTA band/ }).click()
  await saved(page)
  const [first, ...rest] = before.split(',')
  await expect.poll(() => order(page), SLOW).toBe([first, 'ctaBand', ...rest].join(','))
  // It's drawn on the page with its starter words, ready to type over.
  await expect(
    frame.locator('[data-sila-section] >> nth=1').locator('[data-sila-edit]').first(),
  ).toBeVisible({
    timeout: 60_000,
  })
  await page.getByRole('button', { name: 'Undo', exact: true }).click()
  await saved(page)
  await expect.poll(() => order(page), SLOW).toBe(before)
})

test('a section’s look and place change on the page at once, from the panel’s list', async ({
  page,
}) => {
  await signIn(page, editor)
  const frame = await openEditor(page)
  const before = await order(page)
  const list = page.getByRole('list', { name: 'Sections, top to bottom' })
  const second = await frame
    .locator('[data-sila-section] >> nth=1')
    .getAttribute('data-sila-section')
  const section = frame.locator(`[data-sila-section="${second}"]`)
  const ids = () =>
    frame
      .locator('[data-sila-section]:not([data-sila-gone])')
      .evaluateAll((els) =>
        els
          .filter((el) => !el.parentElement?.closest('[data-sila-section]'))
          .map((el) => el.getAttribute('data-sila-section')),
      )

  // Its background changes before the change is saved, let alone drawn again (ADR-0027).
  await list.getByRole('button').nth(1).click()
  await page
    .getByRole('group', { name: 'Background' })
    .getByRole('button', { name: 'Terracotta' })
    .click()
  await expect(section).toHaveClass(/\bnavy\b/, { timeout: 500 })
  await saved(page)
  await expect
    .poll(async () => JSON.stringify((await draft(page)).layout[1]), SLOW)
    .toContain('"navy"')

  // Moved from the list with the keyboard: at once on the page, then saved.
  await page.getByRole('button', { name: 'Back to the page' }).click()
  await list.getByRole('button').nth(1).press('Alt+ArrowUp')
  await expect.poll(async () => (await ids())[0], { timeout: 500 }).toBe(second)
  await saved(page)
  const [first, two, ...rest] = before.split(',')
  await expect.poll(() => order(page), SLOW).toBe([two, first, ...rest].join(','))

  // Dragged in the list: the first section to third place.
  await list.getByRole('button').nth(0).dragTo(list.getByRole('button').nth(2))
  await saved(page)
  await expect.poll(() => order(page), SLOW).toBe([first, rest[0], two, ...rest.slice(1)].join(','))
  // The page is drawn afresh behind and shown once ready: the sections in their new order.
  await expect.poll(async () => (await ids())[2], { timeout: 60_000 }).toBe(second)

  // Undo, three times, puts it all back.
  const undo = page.getByRole('button', { name: 'Undo', exact: true })
  for (let i = 0; i < 3; i++) await undo.click()
  await saved(page)
  await expect.poll(() => order(page), SLOW).toBe(before)
  await expect
    .poll(async () => JSON.stringify((await draft(page)).layout[1]), SLOW)
    .not.toContain('"navy"')
})

test('an editor can only send the page for review; a publisher publishes it', async ({ page }) => {
  await signIn(page, editor)
  await openEditor(page)
  await expect(page.locator('.sila-ve-top').getByRole('button', { name: /^Publish/ })).toHaveCount(
    0,
  )
  await page
    .locator('.sila-ve-top')
    .getByRole('button', { name: /Submit for review/ })
    .click()
  // First, what changes, in words (ADR-0027).
  const review = page.getByRole('dialog', { name: 'Send these changes for review?' })
  await expect(review.getByText(/words: /).first()).toBeVisible()
  await review.getByRole('button', { name: 'Send for review' }).click()
  // Saving the draft as a version and telling the publishers takes a few seconds.
  await expect(
    page.locator('.sila-ve-top').getByRole('button', { name: /Waiting for review/ }),
  ).toBeVisible({
    timeout: 60_000,
  })
  await expect.poll(async () => (await draft(page)).reviewStatus, SLOW).toBe('pending')
  // The server refuses an editor's publish however it's asked.
  const refused = await page.evaluate(
    (id) =>
      fetch(`/api/pages/${id}`, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ _status: 'published' }),
      }).then((r) => r.status),
    doc.id,
  )
  expect(refused).toBe(403)

  await page.context().clearCookies()
  await signIn(page, publisher)
  await openEditor(page)
  await page
    .locator('.sila-ve-top')
    .getByRole('button', { name: /^Publish/ })
    .click()
  await page
    .getByRole('dialog', { name: 'Publish these changes?' })
    .getByRole('button', { name: 'Publish' })
    .click()
  await expect(page.getByText('Published. The site shows it within seconds.')).toBeVisible({
    timeout: 60_000,
  })
  const live = await page.evaluate(
    (id) => fetch(`/api/pages/${id}?depth=0`).then((r) => r.text()),
    doc.id,
  )
  expect(live).toContain('Built to last.')
})

test('discard goes back to the live page, History brings a version back, and publishing says what changes', async ({
  page,
}) => {
  await signIn(page, publisher)
  await openEditor(page)
  const status = page.locator('.sila-ve-status')
  await expect(status).toContainText('Same as the live page')
  const name = page.getByRole('textbox', { name: 'Page name' })
  const title = `Visual ${RUN}`

  // A change: one change not live yet, and Discard takes it away, as one step Undo takes back.
  await name.fill(`${title} renamed`)
  await saved(page)
  await expect(status).toContainText('1 change not live yet')
  await page.getByRole('button', { name: 'Discard changes' }).click()
  await page.getByRole('button', { name: 'Go back to live' }).click()
  await expect(name).toHaveValue(title)
  await saved(page)
  await expect(status).toContainText('Same as the live page')
  await page.getByRole('button', { name: 'Undo', exact: true }).click()
  await expect(name).toHaveValue(`${title} renamed`)
  await saved(page)

  // Publishing lists the changes first; "Not yet" leaves it all as it was.
  await page
    .locator('.sila-ve-top')
    .getByRole('button', { name: /^Publish/ })
    .click()
  const review = page.getByRole('dialog', { name: 'Publish these changes?' })
  await expect(review).toContainText(`Page name: “${title}” → “${title} renamed”`)
  await review.getByRole('button', { name: 'Not yet' }).click()
  await expect(review).toHaveCount(0)

  // History: the version that's live, used again, is the draft.
  await page.getByRole('button', { name: 'History', exact: true }).click()
  const history = page.getByRole('dialog', { name: 'History' })
  const published = history.getByRole('listitem').filter({ hasText: 'Published' }).first()
  await expect(published).toBeVisible({ timeout: 30_000 })
  await published.getByRole('button', { name: 'Use this version' }).click()
  await expect(history).toHaveCount(0)
  await expect(name).toHaveValue(title)
  await saved(page)
  await expect(status).toContainText('Same as the live page')
  await expect
    .poll(async () => ((await draft(page)) as unknown as { title: string }).title, SLOW)
    .toBe(title)
})

test('a colleague with the page open: look only or take over; a headline grown long gets a note', async ({
  page,
  browser,
}) => {
  // The editor has the page open.
  await signIn(page, editor)
  const frame = await openEditor(page)

  // A headline typed much longer gets a gentle note beside it, and in the panel (ADR-0027).
  // About's second section's headline, as the first test typed it (or as it was).
  const headline = frame
    .locator('[data-sila-section] >> nth=1')
    .locator('[data-sila-edit]')
    .filter({ hasText: /INTEGRATED|Built to last\./ })
  await headline.click()
  await page.keyboard.press('End')
  await page.keyboard.type(
    // Long enough to run past its lines whatever the earlier tests left it as.
    ' And built to stay, for every building we look after, in every city we serve, every day of the year, with the same care from the first visit to the last.',
  )
  await expect(frame.locator('.sila-ve-fit')).toContainText('This headline now runs to', SLOW)
  await page.keyboard.press('Enter')
  await expect(page.locator('.sila-ve-fit-note').first()).toContainText('Headlines read best short')
  await saved(page)
  await page.getByRole('button', { name: 'Undo', exact: true }).click()
  await saved(page)
  await expect(frame.locator('.sila-ve-fit')).toBeHidden(SLOW)

  // A publisher opens it too: told who has it, and asked.
  const other = await browser.newContext()
  const theirs = await other.newPage()
  await signIn(theirs, publisher)
  await theirs.goto(`/admin/visual/${doc.id}`)
  const asked = theirs.getByRole('alertdialog', { name: `Visual editor ${RUN} has this page open` })
  await expect(asked).toBeVisible({ timeout: 120_000 })
  await asked.getByRole('button', { name: 'Just look' }).click()
  await expect(theirs.locator('.sila-ve-lockbar')).toContainText('You’re looking only.')
  await expect(
    theirs.locator('.sila-ve-top').getByRole('button', { name: /^Publish/ }),
  ).toBeDisabled()

  // They take over: the editor's next change isn't saved over theirs, and they're told who.
  const written = theirs.waitForResponse(
    (r) => r.url().includes('/api/payload-locked-documents') && r.request().method() === 'POST',
  )
  await theirs.locator('.sila-ve-lockbar').getByRole('button', { name: 'Take over' }).click()
  await expect(theirs.locator('.sila-ve-lockbar')).toHaveCount(0)
  expect((await written).status()).toBe(201)
  await page.getByRole('button', { name: 'Back to the page' }).click()
  await page.getByRole('textbox', { name: 'Page name' }).fill(`Visual ${RUN} again`)
  await expect(page.locator('.sila-ve-lockbar')).toContainText(
    `Visual publisher ${RUN} took over this page.`,
    SLOW,
  )
  await other.close()
})

test('a new page from a starting layout opens in the editor; its search fields show and save', async ({
  page,
}) => {
  await signIn(page, editor)
  await page.goto('/admin/collections/pages')
  await page.getByRole('link', { name: '+ New page from a layout' }).click()
  // The Pages list's pictures are being drawn too: a busy dev server takes its time.
  await expect(page.locator('.sila-ve-top__title')).toContainText('Start a new page', {
    timeout: 120_000,
  })

  await page.getByRole('textbox', { name: 'Page name' }).fill(`New ${RUN}`)
  await expect(page.getByRole('textbox', { name: 'The end of its address' })).toHaveValue(
    `new-${RUN}`,
  )
  // The text page scrolls down, as policies do.
  await page.locator('.sila-ve-start').filter({ hasText: 'Text page' }).click()
  await expect(page.getByRole('checkbox', { name: /Scroll sideways/ })).not.toBeChecked()
  await page.getByRole('button', { name: 'Make the page and open it' }).click()

  await expect(page).toHaveURL(/\/admin\/visual\/\d+$/, { timeout: 120_000 })
  const frame = page.frameLocator(IN_PAGE)
  await expect(frame.locator('[data-sila-edit]').first()).toBeVisible({ timeout: 120_000 })
  const list = page.getByRole('list', { name: 'Sections, top to bottom' })
  await expect(list.getByRole('button')).toHaveCount(2)
  await expect(page.locator('.sila-ve-status')).toContainText('Not on the site yet')

  // Search and sharing: the Google result as it would read, and the description saved.
  const description = 'Everything about our new service, in one place, for every city we serve.'
  await page.getByRole('textbox', { name: 'Search description' }).fill(description)
  await expect(page.locator('.sila-ve-google__title')).toContainText(`New ${RUN} |`)
  await expect(page.locator('.sila-ve-google__text')).toHaveText(description)
  await page.getByRole('textbox', { name: 'Page name' }).click()
  await saved(page)
  const id = Number(/\/visual\/(\d+)/.exec(page.url())![1])
  await expect
    .poll(
      () =>
        page.evaluate(
          (pageId) =>
            fetch(`/api/pages/${pageId}?draft=true&depth=0`)
              .then(
                (r) => r.json() as Promise<{ meta?: { description?: string }; sideways?: boolean }>,
              )
              .then((d) => `${d.meta?.description}|${d.sideways}`),
          id,
        ),
      SLOW,
    )
    .toBe(`${description}|false`)
})

test('a publisher pins a note and asks for changes; the editor sees it, and the Pages list says so', async ({
  page,
}) => {
  // Three people's turns, each opening the editor: slow on a busy dev server.
  test.setTimeout(480_000)
  // The editor changes the page and sends it for review.
  await signIn(page, editor)
  await openEditor(page)
  await page.getByRole('textbox', { name: 'Page name' }).fill(`Visual ${RUN} for review`)
  await page.getByRole('textbox', { name: 'Page name' }).blur()
  await saved(page)
  await page
    .locator('.sila-ve-top')
    .getByRole('button', { name: /Submit for review/ })
    .click()
  await page
    .getByRole('dialog', { name: 'Send these changes for review?' })
    .getByRole('button', { name: 'Send for review' })
    .click()
  await expect(
    page.locator('.sila-ve-top').getByRole('button', { name: /Waiting for review/ }),
  ).toBeVisible({ timeout: 60_000 })

  // The publisher pins a note to the second section, and sends the page back.
  await page.context().clearCookies()
  await signIn(page, publisher)
  const frame = await openEditor(page)
  const list = page.getByRole('list', { name: 'Sections, top to bottom' })
  await list.getByRole('button').nth(1).click()
  await page
    .getByRole('textbox', { name: 'A note for whoever changes this section' })
    .fill('Shorter, please.')
  await page.getByRole('button', { name: 'Pin the note' }).click()
  await expect(page.locator('.sila-ve-notes li')).toContainText('Shorter, please.', SLOW)
  await expect(frame.locator('.sila-ve-notemark')).toHaveText('1 note', SLOW)
  await page.locator('.sila-ve-top').getByRole('button', { name: 'Ask for changes' }).click()
  const ask = page.getByRole('dialog', { name: 'Ask for changes' })
  await ask.getByRole('textbox', { name: 'What to change' }).fill('Tighten the headlines.')
  await ask.getByRole('button', { name: 'Send it back' }).click()
  await expect(page.getByText('Sent back with your notes.')).toBeVisible(SLOW)

  // The Pages list, as pictures: the page's state on its card.
  await page.goto('/admin/collections/pages')
  const card = page.locator('.sila-pages-card').filter({ hasText: `Visual ${RUN} for review` })
  await expect(card).toContainText('Changes not live yet', SLOW)
  await expect(card).toContainText('Changes asked for')
  await expect(card).toContainText('1 note')
  // Its picture, drawn once the card is on screen: the page, still.
  await card.scrollIntoViewIfNeeded()
  await expect(card.locator('iframe')).toHaveAttribute('src', `/${SLUG}?still`, SLOW)

  // The editor sees what to change, reads the note on its section, and marks it done.
  await page.context().clearCookies()
  await signIn(page, editor)
  await openEditor(page)
  await expect(page.locator('.sila-ve-reviewbar')).toContainText('Tighten the headlines.')
  await expect(list.getByRole('button').nth(1)).toContainText('1 note')
  await list.getByRole('button').nth(1).click()
  const note = page.locator('.sila-ve-notes li').filter({ hasText: 'Shorter, please.' })
  await expect(note).toContainText(`Visual publisher ${RUN}`)
  await note.getByRole('button', { name: 'Done' }).click()
  await expect(note).toHaveCount(0)
  await expect(
    page.locator('.sila-ve-top').getByRole('button', { name: 'Submit again for review' }),
  ).toBeVisible()
})

test('staff see “Edit this page” on the site; visitors don’t, and never ask', async ({
  page,
  browser,
}) => {
  await signIn(page, editor)
  // The admin leaves the hint that someone's signed in.
  await page.goto('/admin')
  await expect(page.locator('[data-tour="quick-actions"]')).toBeVisible({ timeout: 120_000 })
  await page.goto(`/${SLUG}`)
  const bar = page.getByRole('navigation', { name: 'Admin' })
  // The cookie banner has the bottom of the screen until it's answered.
  const banner = page.locator('.cb')
  // It appears once the page has started; answering it gives the bottom of the screen back.
  await banner
    .getByRole('button', { name: /necessary only/i })
    .click({ timeout: 15_000 })
    .catch(() => {})
  await expect(bar).toBeVisible({ timeout: 60_000 })
  await expect(bar.getByRole('link', { name: 'Edit this page' })).toHaveAttribute(
    'href',
    `/admin/visual/${doc.id}`,
  )
  // The page has a draft not yet live, sent back for changes (ADR-0027).
  await expect(bar).toContainText('Changes not live yet', SLOW)
  await expect(bar).toContainText('Changes asked for')

  const visitor = await browser.newContext({ storageState: { cookies: [], origins: [] } })
  const anyone = await visitor.newPage()
  const asked: string[] = []
  anyone.on('request', (request) => {
    if (request.url().includes('/api/users/me')) asked.push(request.url())
  })
  await anyone.goto(`/${SLUG}`)
  await anyone.waitForTimeout(3_000)
  await expect(anyone.getByRole('navigation', { name: 'Admin' })).toHaveCount(0)
  expect(asked).toEqual([])
  await visitor.close()
})
