import { NestFactory } from '@nestjs/core';
import { SeedService } from './seed.service';
import { AppModule } from '../app.module';

async function run(): Promise<void> {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn', 'log'],
  });
  const seedService = app.get(SeedService);
  await seedService.run();
  await app.close();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
