
import {
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient } from '@supabase/supabase-js';
import { readFile } from 'fs/promises';

@Injectable()
export class SupabaseService {
  private readonly supabase;

  constructor(private readonly configService: ConfigService) {
    const url = this.configService.get<string>('SUPABASE_URL');
    const secretKey = this.configService.get<string>(
      'SUPABASE_SECRET_KEY',
    );

    if (!url || !secretKey) {
      throw new Error('Configurações do Supabase não encontradas no .env');
    }

    this.supabase = createClient(url, secretKey);
  }

  async uploadFile(file: Express.Multer.File): Promise<string> {
    try {
      const conteudo = await readFile(file.path);

      const nomeArquivo = `${Date.now()}-${file.originalname}`;

      const { error } = await this.supabase.storage
        .from('anexos-tarefas')
        .upload(nomeArquivo, conteudo, {
          contentType: file.mimetype,
          upsert: false,
        });

      if (error) {
        throw error;
      }

      const { data, error: urlError } = await this.supabase.storage
        .from('anexos-tarefas')
        .createSignedUrl(nomeArquivo, 3600);

      if (urlError) {
        throw urlError;
      }

      return data.signedUrl;
    } catch (error) {
      console.error('Erro no upload para o Supabase:', error);
      throw new InternalServerErrorException(
        'Não foi possível enviar o arquivo para o Supabase',
      );
    }
  }
}
