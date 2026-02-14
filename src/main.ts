import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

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

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
