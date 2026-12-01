import type { PartnersGridBlock } from '@/payload-types'
import { refImage } from '@/seed/images'

const logo = (file: string, name: string) => refImage(`partner-${file}`, `${name} logo`)

/**
 * People, "Partners we build with" (reference/v7 d-people-2): twelve partners, their logos cut
 * from the design. "[Rohan Lifescapes]" and "[Credit to confirm]" are the design's placeholders.
 */
export const partnersGridSeed: PartnersGridBlock = {
  blockType: 'partnersGrid',
  header: { layout: 'stacked', label: 'Partners', title: 'PARTNERS WE\nBUILD WITH.' },
  partners: [
    {
      discipline: 'Architecture',
      name: 'Architect Hafeez Contractor',
      logo: logo('hafeez-contractor', 'Architect Hafeez Contractor'),
      project: 'SILA Tower',
    },
    {
      discipline: 'Architecture',
      name: 'Panthaki Architects',
      logo: logo('panthaki-architects', 'Panthaki Architects'),
      project: '30 Little Gibbs',
    },
    {
      discipline: 'Interior design',
      name: 'MuseLAB',
      logo: logo('muselab', 'MuseLAB'),
      project: 'SILA Tower',
    },
    {
      discipline: 'Interior design',
      name: 'Supriya Hiremath Vora',
      logo: logo('supriya-hiremath-vora', 'Supriya Hiremath Vora'),
      project: '30 Little Gibbs',
    },
    { discipline: 'Design', name: 'Pinakin Patel', logo: null, project: 'Inner Circle' },
    { discipline: 'Engineering', name: 'Terrell', logo: null, project: '30 Little Gibbs' },
    { discipline: 'Engineering', name: 'Sterling', logo: null, project: '30 Little Gibbs' },
    {
      discipline: 'Engineering',
      name: 'S.N. Joshi Consultants',
      logo: null,
      project: '30 Little Gibbs',
    },
    {
      discipline: 'Construction',
      name: 'Eversendai',
      logo: logo('eversendai', 'Eversendai'),
      project: '30 Little Gibbs',
    },
    {
      discipline: 'Wellness',
      name: 'The Wellness',
      logo: logo('the-wellness', 'The Wellness'),
      project: '30 Little Gibbs',
    },
    {
      discipline: 'Smart buildings',
      name: 'Hereworks',
      logo: logo('hereworks', 'Hereworks'),
      project: 'SILA Tower',
    },
    {
      discipline: 'Development',
      name: '[Rohan Lifescapes]',
      logo: null,
      project: '[Credit to confirm]',
    },
  ],
  section: { theme: 'ivory', spacingTop: '160', spacingBottom: '160' },
}
