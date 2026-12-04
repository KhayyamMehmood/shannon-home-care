import 'reflect-metadata';
import 'dotenv/config';
import { PrismaClient, Role, ClientType, ShiftTime } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
const db = new PrismaClient();
async function main(){
  const email=process.env.BOOTSTRAP_ADMIN_EMAIL?.toLowerCase(); const password=process.env.BOOTSTRAP_ADMIN_PASSWORD;
  if(!email||!password||password.includes('replace-this')) throw new Error('Set BOOTSTRAP_ADMIN_EMAIL and a real BOOTSTRAP_ADMIN_PASSWORD before seeding.');
  await db.user.upsert({where:{email},update:{},create:{email,passwordHash:await bcrypt.hash(password,12),role:Role.ADMIN}});
  if(await db.client.count()===0){
    const a=await db.client.create({data:{firstName:'Jordan',lastName:'Example',type:ClientType.SENIOR,approvedBy:'Sample nurse',approvedDailyHours:4,approvedWeeklyHours:20,hourlyRate:38}});
    const b=await db.client.create({data:{firstName:'Taylor',lastName:'Sample',type:ClientType.DISABILITY,approvedBy:'Sample nurse',approvedDailyHours:3,approvedWeeklyHours:15,hourlyRate:42}});
    const w=await db.worker.create({data:{firstName:'Alex',lastName:'Demo',hourlyWage:24}});
    const day=new Date(); day.setDate(day.getDate()+((1-day.getDay()+7)%7)); day.setHours(9,0,0,0); const end=new Date(day);end.setHours(12);
    await db.shift.create({data:{clientId:a.id,workerId:w.id,startsAt:day,endsAt:end,dayLabel:'Monday',timeOfDay:ShiftTime.MORNING}});
    const eve=new Date(day);eve.setHours(16);const eveEnd=new Date(eve);eveEnd.setHours(19);
    await db.shift.create({data:{clientId:b.id,workerId:w.id,startsAt:eve,endsAt:eveEnd,dayLabel:'Monday',timeOfDay:ShiftTime.EVENING}});
  }
  console.log(`Admin ready: ${email}. Seeded demo records use fictional names.`);
}
main().finally(()=>db.$disconnect());
