import { 
  Controller, 
  Post, 
  Get, 
  Delete, 
  Body, 
  Param, 
  UseGuards, 
  Request 
} from '@nestjs/common';
import { InvitationsService } from './invitations.service';
import { CreateInvitationDto } from './dto/create-invitation.dto';
import { AcceptInvitationDto } from './dto/accept-invitation.dto';
import { AdminAuthGuard } from '../auth/admin-auth.guard';
import { BadRequestException } from '@nestjs/common';


@Controller('invitations')
export class InvitationsController {
  constructor(private readonly invitationsService: InvitationsService) {}

  // ✅ ADMIN: Crear invitación
  @UseGuards(AdminAuthGuard)
  @Post()
  async createInvitation(
    @Body() dto: CreateInvitationDto,
    @Request() req: any,
  ) {
    return this.invitationsService.createInvitation(dto, req.user.id);
  }

  // ✅ ADMIN: Listar invitaciones
  @UseGuards(AdminAuthGuard)
  @Get()
  async getAllInvitations() {
    return this.invitationsService.getAllInvitations();
  }

  // ✅ ADMIN: Revocar invitación
  @UseGuards(AdminAuthGuard)
  @Delete(':id')
  async revokeInvitation(@Param('id') id: string) {
    return this.invitationsService.revokeInvitation(id);
  }

  // ✅ PÚBLICO: Validar token (sin auth)
  @Get('validate/:token')
  async validateToken(@Param('token') token: string) {
    return this.invitationsService.validateToken(token);
  }

  // ✅ PÚBLICO: Aceptar invitación (sin auth)
  @Post('accept')
  async acceptInvitation(@Body() dto: AcceptInvitationDto) {
    return this.invitationsService.acceptInvitation(dto);
  }

@UseGuards(AdminAuthGuard)
@Post(':id/resend')
async resendInvitation(@Param('id') id: string) {
  return this.invitationsService.resendInvitation(id);
}

}