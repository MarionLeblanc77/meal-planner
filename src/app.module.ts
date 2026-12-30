import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ImporterModule } from './importer/importer.module.js';
import { RecipesModule } from './recipes/recipes.module.js';
import { IngredientsModule } from './ingredients/ingredients.module.js';
import { CategoriesModule } from './categories/categories.module.js';

@Module({
  imports: [
    RecipesModule,
    IngredientsModule,
    CategoriesModule,    
    ImporterModule,
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: () => ({
        type: 'mysql',
        host: process.env.DATABASE_HOST ?? 'localhost',
        port: Number(process.env.DATABASE_PORT ?? 3306),
        username: process.env.DATABASE_USER,
        password: process.env.DATABASE_PASSWORD,
        database: process.env.DATABASE_NAME,
        autoLoadEntities: true,
        extra: 
        process.env.ENVIRONMENT === 'dev'
          ? { allowPublicKeyRetrieval: true }
          : {},
      })
    })      
  ],
  controllers: [AppController],
  providers: [AppService],
})

export class AppModule {}
