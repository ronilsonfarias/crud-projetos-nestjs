
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

@Injectable()
export class EmailService {
  private readonly resend: Resend;
  private readonly logger = new Logger(EmailService.name);

  constructor(private readonly configService: ConfigService) {
    this.resend = new Resend(
      this.configService.get<string>('RESEND_API_KEY'),
    );
  }

  async enviarEmail(destinatario: string, titulo: string) {
    try {
      const { data, error } = await this.resend.emails.send({
        from: this.configService.get<string>('EMAIL_FROM')!,
        to: destinatario,
        subject: 'Nova tarefa cadastrada',
        html: `
          <h2>Nova tarefa cadastrada!</h2>
          <p>Uma nova tarefa foi criada no sistema.</p>
          <p><strong>Título:</strong> ${titulo}</p>
        `,
      });

      if (error) {
        this.logger.error('Erro ao enviar e-mail:', error.message);
        return;
      }

      this.logger.log(`E-mail enviado com sucesso: ${data?.id}`);
    } catch (error) {
      this.logger.error('Falha no envio do e-mail:', error);
    }
  }
}
