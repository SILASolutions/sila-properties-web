import * as migration_20261130_091547_initial from './20261130_091547_initial';
import * as migration_20261130_110542_m1_design_system from './20261130_110542_m1_design_system';
import * as migration_20261130_130337_m3a_drop_solutions_project_fields from './20261130_130337_m3a_drop_solutions_project_fields';
import * as migration_20261130_130350_m3b_content_model from './20261130_130350_m3b_content_model';
import * as migration_20261130_132126_m4_home_blocks from './20261130_132126_m4_home_blocks';
import * as migration_20261130_133611_m4_about_blocks from './20261130_133611_m4_about_blocks';
import * as migration_20261130_134447_m4_people_blocks from './20261130_134447_m4_people_blocks';
import * as migration_20261130_135402_m4_portfolio_blocks from './20261130_135402_m4_portfolio_blocks';
import * as migration_20261130_135945_m4_careers_contact_blocks from './20261130_135945_m4_careers_contact_blocks';
import * as migration_20261130_140425_m4_thank_you from './20261130_140425_m4_thank_you';
import * as migration_20261130_141414_m5_gallery_strings from './20261130_141414_m5_gallery_strings';
import * as migration_20261130_142050_m6_routing_field from './20261130_142050_m6_routing_field';
import * as migration_20261130_143522_m7a_careers_drops from './20261130_143522_m7a_careers_drops';
import * as migration_20261130_143538_m7b_careers_adds from './20261130_143538_m7b_careers_adds';
import * as migration_20261207_070030_m10_strings_defaults from './20261207_070030_m10_strings_defaults';

export const migrations = [
  {
    up: migration_20261130_091547_initial.up,
    down: migration_20261130_091547_initial.down,
    name: '20261130_091547_initial',
  },
  {
    up: migration_20261130_110542_m1_design_system.up,
    down: migration_20261130_110542_m1_design_system.down,
    name: '20261130_110542_m1_design_system',
  },
  {
    up: migration_20261130_130337_m3a_drop_solutions_project_fields.up,
    down: migration_20261130_130337_m3a_drop_solutions_project_fields.down,
    name: '20261130_130337_m3a_drop_solutions_project_fields',
  },
  {
    up: migration_20261130_130350_m3b_content_model.up,
    down: migration_20261130_130350_m3b_content_model.down,
    name: '20261130_130350_m3b_content_model',
  },
  {
    up: migration_20261130_132126_m4_home_blocks.up,
    down: migration_20261130_132126_m4_home_blocks.down,
    name: '20261130_132126_m4_home_blocks',
  },
  {
    up: migration_20261130_133611_m4_about_blocks.up,
    down: migration_20261130_133611_m4_about_blocks.down,
    name: '20261130_133611_m4_about_blocks',
  },
  {
    up: migration_20261130_134447_m4_people_blocks.up,
    down: migration_20261130_134447_m4_people_blocks.down,
    name: '20261130_134447_m4_people_blocks',
  },
  {
    up: migration_20261130_135402_m4_portfolio_blocks.up,
    down: migration_20261130_135402_m4_portfolio_blocks.down,
    name: '20261130_135402_m4_portfolio_blocks',
  },
  {
    up: migration_20261130_135945_m4_careers_contact_blocks.up,
    down: migration_20261130_135945_m4_careers_contact_blocks.down,
    name: '20261130_135945_m4_careers_contact_blocks',
  },
  {
    up: migration_20261130_140425_m4_thank_you.up,
    down: migration_20261130_140425_m4_thank_you.down,
    name: '20261130_140425_m4_thank_you',
  },
  {
    up: migration_20261130_141414_m5_gallery_strings.up,
    down: migration_20261130_141414_m5_gallery_strings.down,
    name: '20261130_141414_m5_gallery_strings',
  },
  {
    up: migration_20261130_142050_m6_routing_field.up,
    down: migration_20261130_142050_m6_routing_field.down,
    name: '20261130_142050_m6_routing_field',
  },
  {
    up: migration_20261130_143522_m7a_careers_drops.up,
    down: migration_20261130_143522_m7a_careers_drops.down,
    name: '20261130_143522_m7a_careers_drops',
  },
  {
    up: migration_20261130_143538_m7b_careers_adds.up,
    down: migration_20261130_143538_m7b_careers_adds.down,
    name: '20261130_143538_m7b_careers_adds',
  },
  {
    up: migration_20261207_070030_m10_strings_defaults.up,
    down: migration_20261207_070030_m10_strings_defaults.down,
    name: '20261207_070030_m10_strings_defaults'
  },
];
