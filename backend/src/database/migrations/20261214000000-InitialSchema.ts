import { MigrationInterface, QueryRunner } from 'typeorm';

// Initial schema, matching the current entities (User, Article,
// Category, Tag + shared BaseEntity audit columns) as previously
// created by TypeORM synchronize. Column names follow the entities:
// camelCase properties without an explicit name (displayName) stay
// quoted camelCase in Postgres.
export class InitialSchema20261214000000 implements MigrationInterface {
  name = 'InitialSchema20261214000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" SERIAL NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "created_by" integer,
        "updated_at" TIMESTAMP,
        "updated_by" integer,
        "deleted_at" TIMESTAMP,
        "deleted_by" integer,
        "displayName" character varying NOT NULL,
        "password" text NOT NULL,
        "username" character varying NOT NULL,
        CONSTRAINT "UQ_users_username" UNIQUE ("username"),
        CONSTRAINT "PK_users" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "category" (
        "id" SERIAL NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "created_by" integer,
        "updated_at" TIMESTAMP,
        "updated_by" integer,
        "deleted_at" TIMESTAMP,
        "deleted_by" integer,
        "name" character varying NOT NULL,
        CONSTRAINT "PK_category" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "tags" (
        "id" SERIAL NOT NULL,
        "name" character varying(50),
        CONSTRAINT "UQ_tags_name" UNIQUE ("name"),
        CONSTRAINT "PK_tags" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_tags_id" ON "tags" ("id")`,
    );
    await queryRunner.query(`
      CREATE TABLE "articles" (
        "id" SERIAL NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "created_by" integer,
        "updated_at" TIMESTAMP,
        "updated_by" integer,
        "deleted_at" TIMESTAMP,
        "deleted_by" integer,
        "title" character varying NOT NULL,
        "content" text NOT NULL,
        "slug" character varying NOT NULL,
        "publish_status" text NOT NULL DEFAULT 'DRAFT',
        "is_public" boolean NOT NULL DEFAULT false,
        "category_id" integer,
        CONSTRAINT "UQ_articles_slug" UNIQUE ("slug"),
        CONSTRAINT "PK_articles" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "article_tags" (
        "article_id" integer NOT NULL,
        "tag_id" integer NOT NULL,
        CONSTRAINT "PK_article_tags" PRIMARY KEY ("article_id", "tag_id")
      )
    `);
    await queryRunner.query(`
      ALTER TABLE "articles"
        ADD CONSTRAINT "FK_articles_created_by" FOREIGN KEY ("created_by")
        REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
    `);
    await queryRunner.query(`
      ALTER TABLE "articles"
        ADD CONSTRAINT "FK_articles_category" FOREIGN KEY ("category_id")
        REFERENCES "category"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
    `);
    await queryRunner.query(`
      ALTER TABLE "article_tags"
        ADD CONSTRAINT "FK_article_tags_article" FOREIGN KEY ("article_id")
        REFERENCES "articles"("id") ON DELETE CASCADE ON UPDATE CASCADE
    `);
    await queryRunner.query(`
      ALTER TABLE "article_tags"
        ADD CONSTRAINT "FK_article_tags_tag" FOREIGN KEY ("tag_id")
        REFERENCES "tags"("id") ON DELETE CASCADE ON UPDATE CASCADE
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "article_tags" DROP CONSTRAINT "FK_article_tags_tag"`,
    );
    await queryRunner.query(
      `ALTER TABLE "article_tags" DROP CONSTRAINT "FK_article_tags_article"`,
    );
    await queryRunner.query(
      `ALTER TABLE "articles" DROP CONSTRAINT "FK_articles_category"`,
    );
    await queryRunner.query(
      `ALTER TABLE "articles" DROP CONSTRAINT "FK_articles_created_by"`,
    );
    await queryRunner.query(`DROP TABLE "article_tags"`);
    await queryRunner.query(`DROP TABLE "articles"`);
    await queryRunner.query(`DROP INDEX "IDX_tags_id"`);
    await queryRunner.query(`DROP TABLE "tags"`);
    await queryRunner.query(`DROP TABLE "category"`);
    await queryRunner.query(`DROP TABLE "users"`);
  }
}
