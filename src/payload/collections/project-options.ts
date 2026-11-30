/** Projects' fixed choices, shared by the collection and the blocks that show projects. */

/** The Portfolio's tabs. Their public names are UI Strings (Project pages and portfolio). */
export const PROJECT_CATEGORIES = [
  { label: 'City Residences', value: 'city-residences' },
  { label: 'Second Homes', value: 'second-homes' },
  { label: 'Grade A Workplaces', value: 'workplaces' },
] as const

/**
 * The at-a-glance icons the design draws: thin outline icons in Fired Clay (Material Symbols
 * Sharp, unfilled; an exception the owner approved, ADR-0002).
 */
export const GLANCE_ICONS = [
  { label: 'Building (storeys, floors)', value: 'building' },
  { label: 'Home (homes, units, villas)', value: 'home' },
  { label: 'Bed (BHK)', value: 'bed' },
  { label: 'Calendar (completion)', value: 'calendar' },
  { label: 'Tick (delivered, certificate received)', value: 'check' },
  { label: 'Bars (phases)', value: 'phase' },
  { label: 'Plan (acres, plots)', value: 'area' },
  { label: 'Layers (floor plates)', value: 'layers' },
  { label: 'Height (floor to floor)', value: 'height' },
  { label: 'Leaf (certification)', value: 'leaf' },
  { label: 'Pin (location, connectivity)', value: 'location' },
  { label: 'Architect', value: 'architect' },
] as const
