import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  ParseIntPipe,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';

import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';

import { TarefasService } from './tarefas.service';
import { Tarefa } from './entities/tarefa.entity';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SupabaseService } from '../supabase/supabase.service';
import { EmailService } from '../email/email.service';


@Controller('tarefas')
@UseGuards(JwtAuthGuard)
export class TarefasController {
  constructor(
    private readonly tarefasService: TarefasService,
    private readonly supabaseService: SupabaseService,
    private readonly emailService: EmailService,
  ) {}

  @Get()
  findAll(): Promise<Tarefa[]> {
    return this.tarefasService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Tarefa> {
    return this.tarefasService.findOne(id);
  }

  @Post()
  @UseInterceptors(
    FileInterceptor('arquivo', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, callback) => {
          const nome = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
          callback(null, `${nome}${extname(file.originalname)}`);
        },
      }),
      limits: {
        fileSize: 5 * 1024 * 1024,
      },
      fileFilter: (req, file, callback) => {
        const permitidos = [
          'image/jpeg',
          'image/png',
          'application/pdf',
        ];

        if (!permitidos.includes(file.mimetype)) {
          return callback(
            new BadRequestException('Tipo de arquivo não permitido'),
            false,
          );
        }

        callback(null, true);
      },
    }),
  )
  async create(
    @Body() tarefa: Partial<Tarefa>,
    @UploadedFile() arquivo?: Express.Multer.File,
  ): Promise<Tarefa> {
    if (arquivo) {
      const storageType = process.env.STORAGE_TYPE || 'local';

      if (storageType === 'supabase') {
        tarefa.anexoUrl = await this.supabaseService.uploadFile(arquivo);
      } else {
        tarefa.anexoUrl = `/uploads/${arquivo.filename}`;
      }
    }

    const novaTarefa = await this.tarefasService.create(tarefa);

// Envia o e-mail sem bloquear a resposta da API
void this.emailService.enviarEmail(
  'ronilson.farias@academico.uncisal.edu.br',
  novaTarefa.titulo,
);

return novaTarefa;
  }

  @Put(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() tarefa: Partial<Tarefa>,
  ): Promise<Tarefa> {
    return this.tarefasService.update(id, tarefa);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.tarefasService.remove(id);
  }
}
