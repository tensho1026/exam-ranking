import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateHttpSessions1797702852000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "http_sessions" (
        "sid" varchar PRIMARY KEY,
        "sess" json NOT NULL,
        "expire" timestamp(6) NOT NULL
      )
    `);
    await queryRunner.query(
      'CREATE INDEX "IDX_http_sessions_expire" ON "http_sessions" ("expire")',
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE "http_sessions"');
  }
}
