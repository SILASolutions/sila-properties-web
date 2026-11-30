import * as migration_20261130_091547_initial from './20261130_091547_initial';
import * as migration_20261130_110542_m1_design_system from './20261130_110542_m1_design_system';

export const migrations = [
  {
    up: migration_20261130_091547_initial.up,
    down: migration_20261130_091547_initial.down,
    name: '20261130_091547_initial',
  },
  {
    up: migration_20261130_110542_m1_design_system.up,
    down: migration_20261130_110542_m1_design_system.down,
    name: '20261130_110542_m1_design_system'
  },
];
