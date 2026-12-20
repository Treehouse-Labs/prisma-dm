import fs from "fs-extra";
import path from "path";
import { ConfigT } from "../config/DEFAULT_CONFIG";

export class Validator {
  private migrationsDirEntries?: Set<string>;

  constructor(private readonly config: ConfigT) {}

  private getMigrationsDirEntries(): Set<string> {
    if (!this.migrationsDirEntries) {
      const migrationsDirPath = path.join(process.cwd(), this.config.migrationsDir);
      this.migrationsDirEntries = new Set(fs.readdirSync(migrationsDirPath));
    }

    return this.migrationsDirEntries;
  }

  isMigrationWithPrismaSchema(migrationName: string) {
    if (!this.isMigration(migrationName)) {
      return false;
    }

    const migrationPath = path.join(this.config.migrationsDir, migrationName);
    return fs.existsSync(path.join(migrationPath, this.config.migrationSchemaFileName));
  }

  isMigrationWithPostScript(migrationName: string) {
    if (!this.isMigration(migrationName)) {
      return false;
    }

    const migrationPath = path.join(this.config.migrationsDir, migrationName);
    const files = fs.readdirSync(migrationPath);
    return files.some((file) => /^post(\.[a-zA-Z0-9]+)?$/.test(file));
  }

  isMigration(name: string) {
    return (
      name !== "migration_lock.toml" &&
      name !== ".DS_Store" &&
      this.getMigrationsDirEntries().has(name)
    );
  }

  validateMigrationName(name: string) {
    if (!this.isMigration(name)) {
      throw new Error(`Migration with name ${name} does not exist`);
    }
  }
}
