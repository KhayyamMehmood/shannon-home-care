import 'reflect-metadata';
import 'dotenv/config';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './module';
async function bootstrap(){
 if(!process.env.JWT_SECRET||process.env.JWT_SECRET.length<32) throw new Error('Set JWT_SECRET to a random value of at least 32 characters.');
 const app=await NestFactory.create(AppModule);
 app.enableCors({origin:process.env.WEB_ORIGIN||'http://localhost:5173'});
 app.useGlobalPipes(new ValidationPipe({whitelist:true,transform:true,forbidNonWhitelisted:true}));
 await app.listen(Number(process.env.PORT)||4000);
}
bootstrap();
