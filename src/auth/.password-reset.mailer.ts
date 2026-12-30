// import { Injectable } from '@nestjs/common';
// import { AuthenticationRegistry, PasswordResetHandler, type PasswordResetLink } from '@nestjs/authentication';
// import { Mailer, type Mailable } from '@nestjs/mail';
// import { UsersService } from '../users/users.service.js';

// @Injectable()
// export class PasswordResetMail implements Mailable<PasswordResetLink> {
//   render({ url }: PasswordResetLink) {
//     return {
//       subject: 'Reset your password',
//       template: 'password-reset',
//       context: { url },
//     };
//   }
// }

// @Injectable()
// export class PasswordResetMailer extends PasswordResetHandler {
//   constructor(
//     private readonly usersService: UsersService,
//     private readonly mailer: Mailer,
//     registry: AuthenticationRegistry,
//   ) {
//     super();
//     registry.registerHandler('passwordReset', this);
//   }

//   async findUser(email: string) {
//     const found = await this.usersService.findCredentials(email);
//     return found && { id: found.user.id, email: found.user.email, passwordHash: found.passwordHash };
//   }

//   async send(link: PasswordResetLink) {
//     await this.mailer.send(PasswordResetMail, { to: link.email, data: link });
//   }

//   updatePassword(userId: string, passwordHash: string) {
//     return this.usersService.updatePasswordHash(userId, passwordHash);
//   }
// }
