import 'reflect-metadata';
import 'dotenv/config';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './module';
async function bootstrap(){
 const app=await NestFactory.create(AppModule);
 app.enableCors({origin:process.env.WEB_ORIGIN||'http://localhost:5173'});
 app.useGlobalPipes(new ValidationPipe({whitelist:true,transform:true,forbidNonWhitelisted:true}));
 await app.listen(Number(process.env.PORT)||4000);
}
bootstrap();
