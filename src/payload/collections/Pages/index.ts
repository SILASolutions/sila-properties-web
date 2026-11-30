import { createBreadcrumbsField, createParentField } from '@payloadcms/plugin-nested-docs'
import type { Block, CollectionConfig, Field } from 'payload'

import { NumberedListBlock } from '@/blocks/NumberedList/config'
import { GroupedServicesBlock } from '@/blocks/GroupedServices/config'
import { RowListBlock } from '@/blocks/RowList/config'
import { ItemGridBlock } from '@/blocks/ItemGrid/config'
import { ValuesBlock } from '@/blocks/Values/config'
import { CycleBlock } from '@/blocks/Cycle/config'
import { OutputModelBlock } from '@/blocks/OutputModel/config'
import { StepPathBlock } from '@/blocks/StepPath/config'
import { Model4MBlock } from '@/blocks/Model4M/config'
import { OptionCardsBlock } from '@/blocks/OptionCards/config'
import { FeatureFM360Block } from '@/blocks/FeatureFM360/config'
import { CitiesStripBlock } from '@/blocks/CitiesStrip/config'
import { DivisionCardsBlock } from '@/blocks/DivisionCards/config'
import { ServiceRowsBlock } from '@/blocks/ServiceRows/config'
import { TimelineBlock } from '@/blocks/Timeline/config'
import { LeadersSliderBlock } from '@/blocks/LeadersSlider/config'
import { ClientGroupsBlock } from '@/blocks/ClientGroups/config'
import { ProjectDirectoryBlock } from '@/blocks/ProjectDirectory/config'
import { InsightsGridBlock } from '@/blocks/InsightsGrid/config'
import { JobsListBlock } from '@/blocks/JobsList/config'
import { DownloadsListBlock } from '@/blocks/DownloadsList/config'
import { EnquiryBandBlock } from '@/blocks/EnquiryBand/config'
import { CareersApplyBlock } from '@/blocks/CareersApply/config'
import { ContactBlockBlock } from '@/blocks/ContactBlock/config'
import { CareersBandBlock } from '@/blocks/CareersBand/config'
import { CountedFiguresBlock } from '@/blocks/CountedFigures/config'
import { CTABandBlock } from '@/blocks/CTABand/config'
import { FigureGridBlock } from '@/blocks/FigureGrid/config'
import { FootprintBlock } from '@/blocks/Footprint/config'
import { HeroFieldBlock } from '@/blocks/HeroField/config'
import { HeroMosaicBlock } from '@/blocks/HeroMosaic/config'
import { HeroSitesGridBlock } from '@/blocks/HeroSitesGrid/config'
import { HorizontalStoryBlock } from '@/blocks/HorizontalStory/config'
import { ImagePairBlock } from '@/blocks/ImagePair/config'
import { IntroBlock } from '@/blocks/Intro/config'
import { RichTextBlock } from '@/blocks/RichText/config'
import { SplitBlock } from '@/blocks/Split/config'
import { StatGroupsBlock } from '@/blocks/StatGroups/config'
import { TileImageBlock } from '@/blocks/TileImage/config'
import { generatePreviewPath } from '@/lib/preview/generate-preview-path'
import type { Page } from '@/payload-types'

import { contentAccess } from '../../access/roles'
import { seoFields } from '../../fields/seo'
import { localizedSlugField } from '../../fields/slug'
import { populatePublishedAt } from '../../hooks/populate-published-at'
import { deletePageNotes } from '../ReviewNotes'
import { withReview } from '../with-review'

/**
 * A section's design settings (background, spacing, animation) fold away under "Advanced", so its
 * words and pictures come first (ADR-0023). Presentational only: the data stays `section`.
 */
const foldDesignSettings = (field: Field): Field =>
  field.type === 'group' && 'name' in field && field.name === 'section'
    ? {
        type: 'collapsible',
        label: 'Advanced: design settings',
        admin: {
          initCollapsed: true,
          description:
            'Background colour, space above and below, and animation. Most sections never need these changed.',
        },
        // Inside the fold the group has no place of its own: a "sidebar" position there leaves
        // the admin looking for a field that isn't in the form.
        fields: [{ ...field, label: false, admin: { ...field.admin, position: undefined } }],
      }
    : field

/**
 * A block in the page builder, as the admin shows it (ADR-0023):
 * - its kitchen-sink thumbnail in the picker, 480×320, the 3:2 the picker expects (`pnpm
 *   thumbnails` makes them in public/block-thumbnails);
 * - its row named by what it says ("02 · Split · Who we are"), not "Untitled";
 * - its design settings folded under "Advanced".
 */
const forTheAdmin = (block: Block): Block => {
  const label = typeof block.labels?.singular === 'string' ? block.labels.singular : block.slug
  return {
    ...block,
    fields: block.fields.map(foldDesignSettings),
    admin: {
      ...block.admin,
      components: {
        ...block.admin?.components,
        Label: { path: '/payload/admin-components/BlockLabel#BlockLabel', clientProps: { label } },
      },
      images: {
        thumbnail: {
          url: `/block-thumbnails/${block.slug}.jpg`,
          alt: `A preview of the ${label} block`,
        },
      },
    },
  }
}

export const Pages: CollectionConfig<'pages'> = withReview(
  {
    slug: 'pages',
    // Editors draft and submit for review; publishers publish (BLUEPRINT §7).
    access: contentAccess(),
    // What a link to a page reads: breadcrumbs carry a nested page's full path (pagePath).
    defaultPopulate: {
      title: true,
      slug: true,
      breadcrumbs: true,
    },
    admin: {
      defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
      livePreview: {
        url: ({ data, req }) => generatePreviewPath({ doc: data, collection: 'pages', req }),
      },
      preview: (data, { req }) =>
        generatePreviewPath({ doc: data as Partial<Page>, collection: 'pages', req }),
      useAsTitle: 'title',
      group: 'Content',
      components: {
        // A new page from a starting layout (ADR-0027).
        beforeListTable: ['/visual-editor/PagesListTools#PagesListTools'],
        views: {
          edit: {
            // The visual editor, a tab beside the form (ADR-0024).
            visual: {
              tab: {
                label: 'Visual editor',
                href: ({ id }) => `/admin/visual/${id}`,
                order: 50,
              },
            },
          },
        },
      },
    },
    fields: [
      {
        name: 'title',
        type: 'text',
        required: true,
        localized: true,
        // In the Pages list the title opens the visual editor (ADR-0024).
        admin: { components: { Cell: '/visual-editor/PageTitleCell#PageTitleCell' } },
      },
      {
        type: 'tabs',
        tabs: [
          {
            label: 'Content',
            fields: [
              {
                name: 'layout',
                type: 'blocks',
                // "Add section" rather than Payload's default "Add Layout".
                labels: { singular: 'Section', plural: 'Sections' },
                label: 'Sections',
                // Every block registers here and in src/blocks/RenderBlocks.tsx (CLAUDE.md checklist).
                blocks: [
                  // Heroes
                  HeroFieldBlock,
                  HeroSitesGridBlock,
                  HeroMosaicBlock,
                  HorizontalStoryBlock,
                  // Content
                  SplitBlock,
                  IntroBlock,
                  TileImageBlock,
                  ImagePairBlock,
                  RichTextBlock,
                  // Numbers
                  FootprintBlock,
                  StatGroupsBlock,
                  FigureGridBlock,
                  CountedFiguresBlock,
                  // Lists
                  NumberedListBlock,
                  GroupedServicesBlock,
                  RowListBlock,
                  ItemGridBlock,
                  ValuesBlock,
                  // Diagrams
                  CycleBlock,
                  OutputModelBlock,
                  StepPathBlock,
                  Model4MBlock,
                  OptionCardsBlock,
                  FeatureFM360Block,
                  CitiesStripBlock,
                  // Collections
                  DivisionCardsBlock,
                  ServiceRowsBlock,
                  TimelineBlock,
                  LeadersSliderBlock,
                  ClientGroupsBlock,
                  ProjectDirectoryBlock,
                  InsightsGridBlock,
                  JobsListBlock,
                  DownloadsListBlock,
                  // Conversion
                  CTABandBlock,
                  EnquiryBandBlock,
                  ContactBlockBlock,
                  CareersBandBlock,
                  CareersApplyBlock,
                ].map(forTheAdmin),
                admin: {
                  initCollapsed: true,
                  description:
                    'The page’s sections, top to bottom. Open one to change its words and pictures; drag the dots on the left to move it; “Add section” adds one.',
                },
              },
            ],
          },
          {
            name: 'meta',
            label: 'SEO',
            fields: seoFields(),
          },
        ],
      },
      // Per language, so a language added later can give a page a slug of its own (ADR-0017).
      localizedSlugField(),
      // The nested-docs plugin's fields, in plain words: where the page sits, and its trail of
      // parent pages, which the plugin keeps up to date and nobody needs to see (ADR-0023).
      createParentField('pages', {
        label: 'Sits under',
        admin: {
          position: 'sidebar',
          description:
            'Leave empty for a main page. Pick a page to put this one under it, as Facilities sits under Services (its address becomes /services/facilities).',
        },
      }),
      createBreadcrumbsField('pages', { admin: { hidden: true } }),
      {
        type: 'collapsible',
        label: 'Advanced page settings',
        admin: { position: 'sidebar', initCollapsed: true },
        fields: [
          {
            name: 'sideways',
            type: 'checkbox',
            label: 'Scroll sideways on laptops and desktops',
            admin: {
              description:
                'The page’s sections run left to right, a screen each. Phones and tablets still scroll down. Leave it off for pages of long text, such as policies.',
            },
          },
          {
            name: 'hideFooterOnDesktop',
            type: 'checkbox',
            label: 'Hide the footer on desktop',
            admin: {
              description:
                'Only for a page that ends on its own last panel, like the home page’s story. Phones still show the footer.',
            },
          },
          {
            name: 'publishedAt',
            type: 'date',
            label: 'First published',
            admin: { description: 'Filled in when the page is first published.' },
          },
        ],
      },
    ],
    // Cache tags are revalidated for every collection by the site hooks plugin.
    hooks: {
      beforeChange: [populatePublishedAt],
      // Its review notes go with it (ADR-0027).
      beforeDelete: [deletePageNotes],
    },
  },
  // Autosave keeps live preview responsive; scheduled publishing runs through the jobs queue.
  { autosave: true, schedule: true },
)
