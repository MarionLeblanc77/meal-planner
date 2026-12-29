// import { Injectable } from '@nestjs/common';
// import { AuthenticationRegistry, EmailVerificationHandler, type EmailVerificationLink } from '@nestjs/authentication';
// import { Mailer, type Mailable } from '@nestjs/mail';
// import { UsersService } from '../users/users.service.js';

// @Injectable()
// export class VerifyEmailMail implements Mailable<EmailVerificationLink> {
//   render({ url }: EmailVerificationLink) {
//     return {
//       subject: 'Confirm your email address',
//       template: 'verify-email',
//       context: { url },
//     };
//   }
// }

// @Injectable()
// export class EmailVerificationMailer extends EmailVerificationHandler {
//   constructor(
//     private readonly usersService: UsersService,
//     private readonly mailer: Mailer,
//     registry: AuthenticationRegistry,
//   ) {
//     super();
//     registry.registerHandler('emailVerification', this);
//   }

//   async send(link: EmailVerificationLink) {
//     await this.mailer.send(VerifyEmailMail, { to: link.email, data: link });
//   }

//   markVerified(userId: string, email: string) {
//     return this.usersService.markEmailVerified(userId, email);
//   }
// }
