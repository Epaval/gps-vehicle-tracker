import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { VehiclesModule } from './vehicles/vehicles.module';
import { InsuranceModule } from './insurance/insurance.module';
import { GpsModule } from './gps/gps.module';
import { OtpModule } from './otp/otp.module';
import { PrismaModule } from './prisma/prisma.module';
import { EmailModule } from './email/email.module';
import { AdminModule } from './admin/admin.module';
import { ContactModule } from './contact/contact.module';
import { InvitationsModule } from './invitations/invitations.module';
import { ImageKitModule } from './imagekit/imagekit.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    UsersModule,
    VehiclesModule,
    InsuranceModule,
    GpsModule,
    OtpModule,
    EmailModule,
    AdminModule,
    ContactModule,
    InvitationsModule,
    ImageKitModule,
  ],
})
export class AppModule {}
