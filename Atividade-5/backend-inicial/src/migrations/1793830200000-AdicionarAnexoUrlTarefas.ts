
import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AdicionarAnexoUrlTarefas1793830200000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      'tarefas',
      new TableColumn({
        name: 'anexoUrl',
        type: 'text',
        isNullable: true,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn('tarefas', 'anexoUrl');
  }
}
