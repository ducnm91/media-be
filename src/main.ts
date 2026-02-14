import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { openApiToMarkdown } from './openapi-to-markdown';
import type { OpenApiDoc } from './openapi-to-markdown';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));

  // Cho phép frontend (origin khác) gọi API
  app.enableCors();

  // Tài liệu API cho frontend: mở http://localhost:3000/api
  const config = new DocumentBuilder()
    .setTitle('Media BE API')
    .setDescription('API cho frontend tích hợp. Có thể thử request trực tiếp tại đây.')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  // Xuất thông tin API dạng text để gửi cho frontend
  const port = process.env.PORT ?? 3000;
  const baseUrl = `http://localhost:${port}`;
  (document as { servers?: { url: string }[] }).servers = [{ url: baseUrl }];

  const adapter = app.getHttpAdapter();
  adapter.get('/api-json', (_req: unknown, res: { json: (body: unknown) => void }) => {
    res.json(document);
  });
  adapter.get(
    '/api-doc',
    (
      _req: unknown,
      res: { setHeader: (k: string, v: string) => void; send: (body: string) => void },
    ) => {
      res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
      res.send(openApiToMarkdown(document as unknown as OpenApiDoc));
    },
  );

  await app.listen(port);
}
void bootstrap();
