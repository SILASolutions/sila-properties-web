import * as migration_20261130_091547_initial from './20261130_091547_initial';
import * as migration_20261130_110542_m1_design_system from './20261130_110542_m1_design_system';
import * as migration_20261130_130337_m3a_drop_solutions_project_fields from './20261130_130337_m3a_drop_solutions_project_fields';
import * as migration_20261130_130350_m3b_content_model from './20261130_130350_m3b_content_model';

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
    name: '20261130_130350_m3b_content_model'
  },
];
