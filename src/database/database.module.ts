import { Module } from '@nestjs/common';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { TypeOrmModule } from '@nestjs/typeorm';

export const getDBPath = (): string => process.env.SQLITE_PATH ?? ':memory:';

function ensureParentDir(path: string) {
  if (path !== ':memory:') {
    mkdirSync(dirname(path), { recursive: true });
  }
}

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: () => {
        const database = getDBPath();
        ensureParentDir(database);

        return {
          type: 'better-sqlite3',
          database,
          enableForeignKeys: true,
          autoLoadEntities: true,
          entities: [],
          synchronize: true,
        };
      },
    }),
  ],
})
export class DatabaseModule {}
