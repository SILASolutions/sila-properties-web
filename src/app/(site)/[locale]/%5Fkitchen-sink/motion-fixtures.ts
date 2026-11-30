/**
 * Sample content for the kitchen sink's motion section, copied from the design reference. On
 * real pages it comes from block fields and collections (M5).
 */
import type { CycleStep } from '@/motion/diagrams/Cycle'
import type { ModelCell } from '@/motion/diagrams/Model4M'
import type { OptionCard } from '@/motion/diagrams/OptionCards'
import type { PathStep } from '@/motion/diagrams/StepPath'
import type { Milestone } from '@/motion/diagrams/Timeline'

export const HERO = {
  label: 'About',
  sub: 'From design to daily operation.',
  title: ['ONE PARTNER FOR THE', 'LIFE OF EVERY ASSET.'],
}

export const CYCLE: [CycleStep, CycleStep, CycleStep] = [
  { title: 'Monitor', text: 'Real-time data from every site, so issues are identified early.' },
  {
    title: 'Benchmark',
    text: 'Comparisons across asset classes and cities, so every decision is evidence-led.',
  },
  { title: 'Act', text: 'Teams on the ground who turn insight into action without delay.' },
]

export const OUTPUT_MODEL = {
  label: 'The output model',
  steps: ['Management fee', 'Agreed SLAs and KPIs'] as [string, string],
  outcome: 'A scorecard you can see',
}

export const PATH: { label: string; highlight: number; steps: PathStep[] } = {
  label: 'From selection to site',
  highlight: 2,
  steps: [
    { label: 'Step 01', text: 'Psychometric assessment' },
    { label: 'Step 02', text: 'Background verification' },
    { label: 'Step 03', text: 'Four-day induction' },
    { label: 'Step 04', text: 'Site-specific training' },
    { label: 'Step 05', text: 'Certification and deployment' },
  ],
}

export const MODEL_4M: { label: string; cells: [ModelCell, ModelCell, ModelCell, ModelCell] } = {
  label: 'The 4M Model',
  cells: [
    { word: 'Machine', text: 'Advanced equipment fleet' },
    { word: 'Man', text: 'Skilled operator workforce' },
    { word: 'Maintenance', text: 'Proactive service support' },
    { word: 'Method', text: 'Process-led excellence' },
  ],
}

export const OPTIONS: OptionCard[] = [
  { title: 'Wet lease', text: 'Equipment with trained SILA operators.', icon: 'with' },
  { title: 'Dry lease', text: 'Equipment alone.', icon: 'without' },
]

export const PRICE_ROW = {
  title: 'Brands and Pricing',
  text: 'In-house, partner and pop-up brands, with meals from INR 50 to INR 1,000.',
  from: 'INR 50',
  to: 'INR 1,000',
}

export const COMPOSITION = {
  title: '12 services, three groups.',
  segments: [
    { label: 'Soft', count: 6 },
    { label: 'Technical', count: 3 },
    { label: 'Industrial', count: 3 },
  ],
}

export const RESULTS = [
  { value: '30 to 40%', label: 'Reduction in Operating Costs', meter: 30, range: 10 },
  { value: '25%', label: 'Improved Productivity', meter: 25, delay: 150 },
  { value: '99%', label: 'Equipment Uptime', meter: 99, delay: 300 },
]

export const COUNTED = {
  value: '1,200+',
  label: 'Children supported, from pre-primary to secondary school',
  unit: '1 square = 10 children',
  squares: 120,
}

export const MILESTONES: Milestone[] = [
  { year: '2010', text: 'Founded in Mumbai as an Integrated Facility Management company.' },
  {
    year: '2014',
    text: 'Formed a joint venture with Construction Management & Development (CM&D), USA, marking our entry into project management and real estate advisory.',
  },
  { year: '2015', text: 'Received investment from prominent family offices and INSEAD faculty.' },
  {
    year: '2018',
    text: 'Acquired CM&D’s full stake in the joint venture and began building our proprietary technology platform.',
  },
  { year: '2019', text: 'Secured private equity investment from Norwest Venture Partners, USA.' },
  { year: '2022', text: 'Acquired 100% of FFS Food Services from the Shapoorji Pallonji Group.' },
  {
    year: '2024',
    text: 'Crossed an INR 1,000 Cr revenue run rate in the services business. MS Dhoni Family Office invested in SILA.',
  },
  { year: '2025', text: 'Launched the Material Handling Equipment business.' },
  { year: '2026', text: 'Acquired 100% of SMS Integrated Facility Services from Samara Capital.' },
]

export const IMAGE_ALT = 'Sample image built from brand-coloured squares'
