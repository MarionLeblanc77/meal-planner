// import { join } from 'node:path';
import { APP_GUARD } from '@nestjs/core';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
// import { AuthenticationModule } from '@nestjs/authentication';
// import { FileTemplateEngine, LogMailTransport, MailModule, SmtpTransport } from '@nestjs/mail';
import { ImporterModule } from './importer/importer.module.js';
import { RecipesModule } from './recipes/recipes.module.js';
import { IngredientsModule } from './ingredients/ingredients.module.js';
import { CategoriesModule } from './categories/categories.module.js';
import { UsersModule } from './users/users.module.js';
import { AuthModule } from './auth/auth.module.js';
import { readFileSync } from 'node:fs';
import { JwtAuthGuard } from './auth/jwt-auth.guard.js';

@Module({
  imports: [
    RecipesModule,
    IngredientsModule,
    CategoriesModule,    
    ImporterModule,
    // MailModule.forRootAsync({
    //   useFactory: () => ({
    //     transport: process.env.SMTP_URL ? new SmtpTransport({ url: process.env.SMTP_URL }) : new LogMailTransport(),
    //     templates: new FileTemplateEngine({ dir: join(import.meta.dirname, 'mail/templates') }),
    //     from: 'Accounts <accounts@example.com>',
    //   }),
    // }),
    // AuthenticationModule.forRootAsync({
    //   useFactory: () => ({
    //     session: {
    //       absoluteTtl: '90d',
    //       idleTtl: '14d',
    //       trustedOrigins: ['http://localhost:5173'],
    //     },
    //     emailVerification: { url: `${process.env.APP_URL}/verify-email` },
    //     passwordReset: { url: `${process.env.APP_URL}/reset-password` },
    //   })
    // }),
    UsersModule,
    AuthModule,
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      useFactory: () => {
        const isDev = process.env.ENVIRONMENT === 'dev';
        const caPath = process.env.DATABASE_SSL_CA_PATH;
        
        if (!isDev && !caPath) {
          throw new Error('DATABASE_SSL_CA_PATH is required outside development');
        }
        return {
          type: 'mysql',
          host: 'localhost',
          port: 3306,
          username: process.env.DATABASE_USER,
          password: process.env.DATABASE_PASSWORD,
          database: process.env.DATABASE_NAME,
          autoLoadEntities: true,
          synchronize: isDev,
          ssl: caPath ? {
            ca: readFileSync(caPath, 'utf8'),
            rejectUnauthorized: true,
          } : undefined,
          extra: isDev ? { allowPublicKeyRetrieval: true} : {}

        }
      }
    }),
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard
    }
  ]
})

export class AppModule {}
