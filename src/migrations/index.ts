import * as migration_20261126_174507_initial_payload from './20261126_174507_initial_payload';
import * as migration_20261126_175423_catalogo from './20261126_175423_catalogo';
import * as migration_20261126_181411_servicios_empresa from './20261126_181411_servicios_empresa';
import * as migration_20261126_182424_servicio_mensaje from './20261126_182424_servicio_mensaje';
import * as migration_20261126_183024_consultas from './20261126_183024_consultas';
import * as migration_20261126_183354_destinatario_consultas from './20261126_183354_destinatario_consultas';

export const migrations = [
  {
    up: migration_20261126_174507_initial_payload.up,
    down: migration_20261126_174507_initial_payload.down,
    name: '20261126_174507_initial_payload',
  },
  {
    up: migration_20261126_175423_catalogo.up,
    down: migration_20261126_175423_catalogo.down,
    name: '20261126_175423_catalogo',
  },
  {
    up: migration_20261126_181411_servicios_empresa.up,
    down: migration_20261126_181411_servicios_empresa.down,
    name: '20261126_181411_servicios_empresa',
  },
  {
    up: migration_20261126_182424_servicio_mensaje.up,
    down: migration_20261126_182424_servicio_mensaje.down,
    name: '20261126_182424_servicio_mensaje',
  },
  {
    up: migration_20261126_183024_consultas.up,
    down: migration_20261126_183024_consultas.down,
    name: '20261126_183024_consultas',
  },
  {
    up: migration_20261126_183354_destinatario_consultas.up,
    down: migration_20261126_183354_destinatario_consultas.down,
    name: '20261126_183354_destinatario_consultas'
  },
];
