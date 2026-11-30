/**
 * Reference copy for the dev-only scroll demo (home direction C, lines ~916–966, and the
 * reference's DIV, HOME_SECTORS and COUNTED data). On real pages it comes from the CMS (M5–M6).
 */
export const STORY = {
  label: 'Home',
  intro: {
    statement: 'INTEGRATED FACILITIES MANAGEMENT.',
    primary: { label: 'Explore Our Services', href: '/services' },
    secondary: { label: 'Request a Proposal', href: '/contact' },
    title: ['FURTHER', 'TOGETHER.'],
    scroll: 'Scroll',
  },
  imagePair: { mosaic: 'Facade cleaning', inset: 'Looking up at the tower' },
  statement: {
    label: 'Who we are',
    title: ['KEEPING', 'YOU AHEAD.'],
    body: 'SILA Solutions plans, runs and improves real estate across India. Through four divisions, Integrated Facility Management, Real Estate Advisory, Material Handling Equipment Solutions and Food Services, we cover an asset from its first plan to its daily operation.',
    link: { label: 'About SILA', href: '/about' },
  },
  footprint: {
    label: 'The SILA footprint',
    title: 'ONE OF INDIA’S LEADING INTEGRATED SERVICES PLATFORMS.',
    body: 'Every figure below reflects the trust our clients place in us, and the scale we continue to build across India.',
    figures: [
      ['450M+', 'Sq. Ft. Under Management'],
      ['650+', 'Cities'],
      ['9,217', 'Sites'],
      ['60,000+', 'Dedicated Professionals'],
      ['1,100+', 'Clients'],
      ['95%', 'Contract Retention'],
      ['16+', 'Years of Operation'],
    ] as [string, string][],
  },
  divisions: {
    label: 'From advisory to operations.',
    title: 'FOUR SPECIALIST DIVISIONS, ONE SHARED STANDARD.',
    body: 'Each SILA division is a specialist in its field, supported by shared systems, governance and leadership. Together, they cover the full life of an asset, from design review and due diligence to daily operation, equipment and food services.',
    cards: [
      {
        kind: 'ifm',
        name: 'SILA FM',
        caption: 'Integrated Facility Management',
        line: 'Keeps buildings operational through engineering maintenance, workplace services, compliance support and day-to-day facility operations.',
        link: 'Explore Integrated Facility Management',
        href: '/services/facilities',
      },
      {
        kind: 'adv',
        name: 'SILA Advisory',
        caption: 'Real Estate Advisory',
        line: 'Partners with investors, developers and landowners to deliver data-driven real estate strategy and execution.',
        link: 'Explore Real Estate Advisory',
        href: '/services/advisory',
      },
      {
        kind: 'mhe',
        name: 'SILA MHE',
        caption: 'Material Handling Equipment Solutions',
        line: 'Provides material handling equipment on rental, with fleet support and operating options tailored to the requirements of industrial and logistics environments.',
        link: 'Explore Material Handling Equipment Solutions',
        href: '/services/equipment',
      },
      {
        kind: 'ffs',
        name: 'FFS Food Services, a SILA company',
        caption: 'Institutional Catering',
        line: 'Delivers workplace, industrial and institutional food services, from menu planning and kitchen operations to food safety and service management.',
        link: 'Explore Food Services',
        href: '/services/food',
      },
    ] as const,
  },
  sectors: {
    label: 'Sectors',
    title: 'BUILT ON TRUST. DRIVEN BY RELATIONSHIPS.',
    items: [
      'Commercial Offices & IT Parks',
      'Industrial Parks & Manufacturing',
      'Warehousing & Logistics',
      'GCCs',
      'Data Centres',
      'Healthcare & Medical Facilities',
      'Education Campuses',
      'Hospitality & Clubs',
      'Retail Stores & Banks',
      'Residential & Mixed-Use Developments',
      'Airports & Ports',
      'Critical Environments: Pharma, Healthcare, Data Centres',
    ],
    link: { label: 'View Our Clients', href: '/clients' },
  },
  clients: {
    label: 'Clients',
    title: 'A PORTFOLIO OF EXCELLENCE.',
    names: [
      'Godrej',
      'Lodha',
      'Oberoi',
      'Piramal',
      'Brigade',
      'Taj',
      'Four Seasons',
      'JSW Group',
      'Decathlon',
    ],
  },
  contact: {
    label: 'Get in touch',
    title: ['READY TO', 'MOVE FURTHER?'],
    body: 'Tell us about your site, asset or portfolio. We’ll come back with a proposal built around it.',
    button: { label: 'Request a Proposal', href: '/contact' },
    copyright: '© 2026 SILA Solutions. All rights reserved.',
  },
}

export const SECTIONS = {
  who: {
    label: 'About',
    title: 'ONE PARTNER FOR THE LIFE OF EVERY ASSET.',
    body: 'Sections that fit the screen are one stop each. Use the wheel, a trackpad, the keyboard or a swipe: one gesture moves one section.',
    jump: 'Jump to the enquiry band',
  },
  tall: {
    label: 'A tall section',
    title: 'THIS SECTION SCROLLS FREELY.',
    rows: Array.from({ length: 10 }, (_, i) => ({
      title: `Service ${i + 1}`,
      text: 'Taller than the screen: it scrolls inside until its bottom edge meets the bottom of the screen, then the next gesture moves on.',
    })),
  },
  cta: {
    title: 'READY TO MOVE FURTHER?',
    body: 'A short band (under 45% of the screen) shares a stop with the section after it.',
  },
  figures: {
    label: 'The SILA footprint',
    title: 'THE LAST SECTION.',
  },
}
