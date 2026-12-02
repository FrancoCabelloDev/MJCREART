import * as migration_20261202_155505_postgres_initial from './20261202_155505_postgres_initial';

export const migrations = [
  {
    up: migration_20261202_155505_postgres_initial.up,
    down: migration_20261202_155505_postgres_initial.down,
    name: '20261202_155505_postgres_initial'
  },
];
