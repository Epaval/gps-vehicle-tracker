import { Injectable, Logger } from '@nestjs/common';
import { Resend } from 'resend';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private resend: Resend;

  constructor() {
    const apiKey = process.env.RESEND_API_KEY;
    
    if (!apiKey) {
      this.logger.warn('⚠️ RESEND_API_KEY no configurada. Los emails se enviarán solo a consola.');
      return;
    }

    this.resend = new Resend(apiKey);
  }

  /**
   * Enviar código OTP para consulta GPS
   */
  async sendOtpEmail(to: string, code: string, vehicleInfo: string): Promise<boolean> {
    const subject = '🔐 Código OTP - Consulta GPS';
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 28px;">🔐 Código de Verificación</h1>
        </div>
        <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
          <p style="font-size: 16px; color: #333;">Hola,</p>
          <p style="font-size: 16px; color: #333;">Has solicitado consultar la ubicación GPS de tu vehículo:</p>
          <div style="background: #f0f0f0; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea;">
            <p style="margin: 0; color: #666;"><strong>Vehículo:</strong></p>
            <p style="margin: 5px 0 0 0; color: #333; font-size: 16px; font-weight: bold;">${vehicleInfo}</p>
          </div>
          <p style="font-size: 16px; color: #333;">Tu código de verificación es:</p>
          <div style="background: #667eea; padding: 25px; border-radius: 10px; text-align: center; margin: 20px 0;">
            <h2 style="color: white; margin: 0; font-size: 36px; letter-spacing: 8px; font-family: monospace;">${code}</h2>
          </div>
          <div style="background: #fff3cd; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0; color: #856404;">⏰ <strong>Importante:</strong> Este código expira en <strong>10 minutos</strong>.</p>
          </div>
          <p style="font-size: 14px; color: #666;">Si no solicitaste esta consulta, ignora este mensaje.</p>
        </div>
      </div>
    `;

    return this.sendEmail(to, subject, html);
  }

  /**
   * Enviar email de bienvenida al registrarse
   */
  async sendWelcomeEmail(to: string, userName: string): Promise<boolean> {
    const subject = '🎉 Bienvenido a GPS Vehicle Tracker';
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 28px;">🎉 ¡Bienvenido!</h1>
        </div>
        <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
          <p style="font-size: 16px; color: #333;">Hola <strong>${userName}</strong>,</p>
          <p style="font-size: 16px; color: #333;">¡Gracias por registrarte en GPS Vehicle Tracker!</p>
          <p style="font-size: 16px; color: #333;">Ahora puedes:</p>
          <ul style="font-size: 16px; color: #333; line-height: 1.8;">
            <li>✅ Registrar tus vehículos</li>
            <li>✅ Consultar ubicación GPS en tiempo real</li>
            <li>✅ Gestionar seguros</li>
            <li>✅ Recibir alertas de movimiento</li>
          </ul>
          <div style="text-align: center; margin: 30px 0;">
            <a href="http://localhost:3001/dashboard" style="background: #22c55e; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold;">Ir al Dashboard</a>
          </div>
        </div>
      </div>
    `;

    return this.sendEmail(to, subject, html);
  }

  /**
   * Enviar código OTP para recuperar contraseña
   */
  async sendPasswordResetEmail(to: string, code: string): Promise<boolean> {
    const subject = '🔑 Recuperación de Contraseña';
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 28px;">🔑 Recuperación de Contraseña</h1>
        </div>
        <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
          <p style="font-size: 16px; color: #333;">Hola,</p>
          <p style="font-size: 16px; color: #333;">Has solicitado recuperar tu contraseña. Tu código de verificación es:</p>
          <div style="background: #f59e0b; padding: 25px; border-radius: 10px; text-align: center; margin: 20px 0;">
            <h2 style="color: white; margin: 0; font-size: 36px; letter-spacing: 8px; font-family: monospace;">${code}</h2>
          </div>
          <div style="background: #fee2e2; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0; color: #991b1b;">⚠️ <strong>Seguridad:</strong> Si no solicitaste este cambio, ignora este email y tu contraseña permanecerá igual.</p>
          </div>
          <p style="font-size: 14px; color: #666;">⏰ Este código expira en 10 minutos.</p>
        </div>
      </div>
    `;

    return this.sendEmail(to, subject, html);
  }

  /**
   * Enviar notificación de actualización de datos
   */
  async sendDataUpdateEmail(to: string, userName: string, updateType: string): Promise<boolean> {
    const subject = '✅ Datos Actualizados - GPS Vehicle Tracker';
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 28px;">✅ Datos Actualizados</h1>
        </div>
        <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
          <p style="font-size: 16px; color: #333;">Hola <strong>${userName}</strong>,</p>
          <p style="font-size: 16px; color: #333;">Tus datos han sido actualizados exitosamente:</p>
          <div style="background: #f0f0f0; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #3b82f6;">
            <p style="margin: 0; color: #666;"><strong>Tipo de actualización:</strong></p>
            <p style="margin: 5px 0 0 0; color: #333; font-size: 16px;">${updateType}</p>
          </div>
          <p style="font-size: 14px; color: #666;">Si no realizaste este cambio, contacta a soporte inmediatamente.</p>
        </div>
      </div>
    `;

    return this.sendEmail(to, subject, html);
  }

  /**
   * Método privado para enviar email
   */
  private async sendEmail(to: string, subject: string, html: string): Promise<boolean> {
    try {
      if (!this.resend) {
        this.logger.log(`📧 EMAIL (consola): ${subject} enviado a ${to}`);
        return true;
      }

      const { data, error } = await this.resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev',
        to: [to],
        subject,
        html,
      });

      if (error) {
        this.logger.error(`❌ Error enviando email: ${(error as any).message}`);
        return false;
      }

      this.logger.log(`✅ Email enviado a ${to} - ID: ${data?.id}`);
      return true;
    } catch (error: any) {
      this.logger.error(`❌ Error enviando email a ${to}: ${error.message}`);
      return false;
    }
  }

  /**
 * Notificación de nuevo contacto (va al email del admin)
 */
async sendContactNotification(contact: { name: string; email: string; phone: string; company?: string; message: string }): Promise<boolean> {
  const subject = `📩 Nuevo contacto: ${contact.name}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 28px;">📩 Nuevo Contacto</h1>
      </div>
      <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
        <p style="font-size: 16px; color: #333;">Has recibido un nuevo mensaje de contacto:</p>
        <div style="background: #f0f0f0; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 5px 0;"><strong>Nombre:</strong> ${contact.name}</p>
          <p style="margin: 5px 0;"><strong>Email:</strong> ${contact.email}</p>
          <p style="margin: 5px 0;"><strong>Teléfono:</strong> ${contact.phone}</p>
          ${contact.company ? `<p style="margin: 5px 0;"><strong>Empresa:</strong> ${contact.company}</p>` : ''}
        </div>
        <div style="background: #fff3cd; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 0; color: #856404;"><strong>Mensaje:</strong></p>
          <p style="margin: 10px 0 0 0; color: #333; font-style: italic;">${contact.message}</p>
        </div>
        <p style="font-size: 14px; color: #666;">
          💡 <strong>Acción:</strong> Contacta al cliente lo antes posible para cerrar la venta.
        </p>
      </div>
    </div>
  `;

  /// Enviar al email de Julio (admin)
return this.sendEmail('admin_gps@juliotech.com', subject, html);
}

/**
 * Email de invitación para activar cuenta
 */
async sendInvitationEmail(
  to: string,
  token: string,
  firstName: string,
  expiresAt: Date,
  companyName?: string,
): Promise<boolean> {
  const subject = companyName 
    ? `🎉 Invitación a GPS Vehicle Tracker - ${companyName}`
    : `🎉 Invitación a GPS Vehicle Tracker - Activa tu cuenta`;
  
  const activationLink = `${process.env.FRONTEND_URL || 'http://localhost:3001'}/invite/${token}`;
  
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 28px;">🎉 ¡Has sido invitado!</h1>
      </div>
      <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
        <p style="font-size: 16px; color: #333;">Hola <strong>${firstName}</strong>,</p>
        ${companyName ? `<p style="font-size: 14px; color: #666;">Representante de <strong>${companyName}</strong></p>` : ''}
        <p style="font-size: 16px; color: #333;">
          Te hemos creado una cuenta en <strong>GPS Vehicle Tracker</strong>, tu plataforma profesional de rastreo vehicular.
        </p>
        <p style="font-size: 16px; color: #333;">Para activar tu cuenta, haz clic en el botón de abajo:</p>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${activationLink}" style="
            display: inline-block;
            background: #22c55e;
            color: white;
            padding: 15px 40px;
            text-decoration: none;
            border-radius: 8px;
            font-weight: bold;
            font-size: 16px;
          ">🚀 Activar Mi Cuenta</a>
        </div>

        <div style="background: #f0f0f0; padding: 15px; border-radius: 8px; margin: 20px 0; word-break: break-all;">
          <p style="margin: 0; color: #666; font-size: 12px;">O copia este link:</p>
          <p style="margin: 5px 0 0 0; color: #333; font-size: 13px;">${activationLink}</p>
        </div>

        <div style="background: #fee2e2; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 0; color: #991b1b; font-size: 14px;">
            ⏰ <strong>Importante:</strong> Este enlace expira el <strong>${new Date(expiresAt).toLocaleDateString('es-VE', { day: 'numeric', month: 'long', year: 'numeric' })}</strong> y solo puede usarse una vez.
          </p>
        </div>
      </div>
    </div>
  `;

  return this.sendEmail(to, subject, html);
}

}