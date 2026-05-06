import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Client } from 'pg';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private client: Client;

  constructor(private config: ConfigService) {
    const connectionString = config.getOrThrow<string>('DATABASE_URL');
    const client = new Client({
      connectionString,
      ssl: { rejectUnauthorized: false },
    });
    const adapter = new PrismaPg(client);
    super({ adapter, log: ['warn', 'error'] });
    this.client = client;
  }

  async onModuleInit() {
    await this.client.connect();
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
    await this.client.end();
  }
}
