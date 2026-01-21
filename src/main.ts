import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Cho phép nhận request từ các domain khác (CORS)
  app.enableCors();
  
  // Lắng nghe tại port 3000 bên trong container
  await app.listen(3000);
  console.log(`Application is running on: ${await app.getUrl()}`);
}
bootstrap();