import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1798672938980 implements MigrationInterface {
    name = 'InitialSchema1798672938980'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`ingredient\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(255) NOT NULL, \`onSeason\` tinyint NOT NULL, \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deletedAt\` datetime(6) NULL, UNIQUE INDEX \`IDX_b6802ac7fbd37aa71d856a95d8\` (\`name\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`recipe_to_ingredient\` (\`recipeToIngredientId\` int NOT NULL AUTO_INCREMENT, \`quantity\` float NOT NULL, \`unit\` varchar(255) NOT NULL, \`recipe_id\` int NULL, \`ingredient_id\` int NULL, PRIMARY KEY (\`recipeToIngredientId\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`recipe\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(255) NOT NULL, \`instructions\` text NULL, \`basePortions\` int NULL, \`status\` enum ('0', '1', '2') NOT NULL DEFAULT '0', \`originalSource\` varchar(255) NULL, \`ovenTemperatureCelsius\` int NULL, \`ovenMode\` text NULL, \`cookMinutes\` int NULL, \`totalMinutes\` int NULL, \`comments\` text NULL, \`importedIngredients\` text NULL, \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deletedAt\` datetime(6) NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`category\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(255) NOT NULL, UNIQUE INDEX \`IDX_23c05c292c439d77b0de816b50\` (\`name\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`recipe_categories_category\` (\`recipeId\` int NOT NULL, \`categoryId\` int NOT NULL, INDEX \`IDX_5ccd26151b1b1dbc4610aa9143\` (\`recipeId\`), INDEX \`IDX_20b2cfc776de9e8424c519d099\` (\`categoryId\`), PRIMARY KEY (\`recipeId\`, \`categoryId\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`recipe_to_ingredient\` ADD CONSTRAINT \`FK_27d84295e67139772fdb6ea085b\` FOREIGN KEY (\`recipe_id\`) REFERENCES \`recipe\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`recipe_to_ingredient\` ADD CONSTRAINT \`FK_0bf05a871a6c5d06a67f46d5a2a\` FOREIGN KEY (\`ingredient_id\`) REFERENCES \`ingredient\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`recipe_categories_category\` ADD CONSTRAINT \`FK_5ccd26151b1b1dbc4610aa9143a\` FOREIGN KEY (\`recipeId\`) REFERENCES \`recipe\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE \`recipe_categories_category\` ADD CONSTRAINT \`FK_20b2cfc776de9e8424c519d0997\` FOREIGN KEY (\`categoryId\`) REFERENCES \`category\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`recipe_categories_category\` DROP FOREIGN KEY \`FK_20b2cfc776de9e8424c519d0997\``);
        await queryRunner.query(`ALTER TABLE \`recipe_categories_category\` DROP FOREIGN KEY \`FK_5ccd26151b1b1dbc4610aa9143a\``);
        await queryRunner.query(`ALTER TABLE \`recipe_to_ingredient\` DROP FOREIGN KEY \`FK_0bf05a871a6c5d06a67f46d5a2a\``);
        await queryRunner.query(`ALTER TABLE \`recipe_to_ingredient\` DROP FOREIGN KEY \`FK_27d84295e67139772fdb6ea085b\``);
        await queryRunner.query(`DROP INDEX \`IDX_20b2cfc776de9e8424c519d099\` ON \`recipe_categories_category\``);
        await queryRunner.query(`DROP INDEX \`IDX_5ccd26151b1b1dbc4610aa9143\` ON \`recipe_categories_category\``);
        await queryRunner.query(`DROP TABLE \`recipe_categories_category\``);
        await queryRunner.query(`DROP INDEX \`IDX_23c05c292c439d77b0de816b50\` ON \`category\``);
        await queryRunner.query(`DROP TABLE \`category\``);
        await queryRunner.query(`DROP TABLE \`recipe\``);
        await queryRunner.query(`DROP TABLE \`recipe_to_ingredient\``);
        await queryRunner.query(`DROP INDEX \`IDX_b6802ac7fbd37aa71d856a95d8\` ON \`ingredient\``);
        await queryRunner.query(`DROP TABLE \`ingredient\``);
    }

}
