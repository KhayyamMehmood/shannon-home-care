/// <reference types="vite/client" />
import type {Caregiver,Client,Shift,Store,TimeRecord} from './service';

/// <reference types="vite/client" />
export const apiBase=String(import.meta.env.VITE_API_URL||'').replace(/\/$/,'');
export async function apiRequest(path:string,token:string,init:RequestInit={}){
 const response=await fetch(`${apiBase}${path}`,{...init,headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{}) ,...init.headers}});
 if(!response.ok){const body=await response.json().catch(()=>({}));throw new Error(Array.isArray(body.message)?body.message.join(', '):body.message||`API request failed (${response.status})`)}
 return response.status===204?null:response.json();
}
export async function signIn(email:string,password:string){return apiRequest('/auth/login','',{method:'POST',body:JSON.stringify({email,password})}) as Promise<{token:string;user:{id:string;email:string;role:string}}>}
const title=(value:string)=>value.charAt(0)+value.slice(1).toLowerCase();
const time=(value:string)=>new Date(value).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',hour12:false});
const day=(value:string)=>{const d=new Date(value);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const recStatus=(value:string)=>value==='APPROVED'?'Approved':value==='REJECTED'?'Rejected':'Pending';
export async function fetchStore(token:string,defaults:Store):Promise<Store>{
 const [clients,workers,shifts,entries,settings]=await Promise.all([
  apiRequest('/clients?all=true',token),apiRequest('/workers?all=true',token),apiRequest('/shifts',token),apiRequest('/time-entries',token),apiRequest('/settings',token)
 ]) as [any[],any[],any[],any[],any];
 const mappedClients:Client[]=clients.map(c=>({id:c.id,name:`${c.firstName} ${c.lastName}`.trim(),type:title(c.type),phone:c.phone||'',email:c.email||'',address:c.address||'',dob:c.dateOfBirth?day(c.dateOfBirth):'',phn:c.phn||'',rate:Number(c.hourlyRate),daily:Number(c.approvedDailyHours||0),weekly:Number(c.approvedWeeklyHours||0),monthlyHours:Number(c.approvedMonthlyHours||0),periodDays:Number(c.fundingPeriodDays||30),serviceDays:Number(c.approvedServiceDays||30),periodStart:c.fundingPeriodStart?day(c.fundingPeriodStart):new Date().toISOString().slice(0,10),authority:c.approvedBy||'AHS nurse',active:c.active}));
 const mappedWorkers:Caregiver[]=workers.map(w=>({id:w.id,name:`${w.firstName} ${w.lastName}`.trim(),phone:w.phone||'',email:w.email||w.user?.email||'',wage:Number(w.hourlyWage),active:w.active}));
 const mappedShifts:Shift[]=shifts.map(s=>({id:s.id,date:day(s.startsAt),clientId:s.clientId,caregiverId:s.workerId,start:time(s.startsAt),end:time(s.endsAt),kind:title(s.timeOfDay),service:s.service||'Personal care'}));
 const mappedEntries:TimeRecord[]=entries.map(t=>({id:t.id,shiftId:t.shiftId,clockIn:t.clockIn||undefined,clockOut:t.clockOut||undefined,status:recStatus(t.status)}));
 return {...defaults,clients:mappedClients,caregivers:mappedWorkers,shifts:mappedShifts,records:mappedEntries,settings:{company:settings.company,phone:settings.phone,email:settings.email,admin:settings.admin}};
}
const clientPayload=(c:Client)=>{const [firstName,...rest]=c.name.trim().split(/\s+/);return {firstName,lastName:rest.join(' '),type:c.type.toUpperCase(),phone:c.phone,email:c.email,address:c.address,dateOfBirth:c.dob||null,phn:c.phn||'',hourlyRate:Number(c.rate),approvedDailyHours:Number(c.daily),approvedWeeklyHours:Number(c.weekly),approvedMonthlyHours:Number(c.monthlyHours),fundingPeriodDays:Number(c.periodDays),approvedServiceDays:Number(c.serviceDays),fundingPeriodStart:c.periodStart||null,approvedBy:c.authority,active:c.active}};
const workerPayload=(w:Caregiver)=>{const [firstName,...rest]=w.name.trim().split(/\s+/);return {firstName,lastName:rest.join(' '),phone:w.phone,email:w.email,hourlyWage:Number(w.wage),active:w.active}};
const shiftPayload=(s:Shift)=>{const start=new Date(`${s.date}T${s.start}:00`),end=new Date(`${s.date}T${s.end}:00`);if(end<=start)end.setDate(end.getDate()+1);return {clientId:s.clientId,workerId:s.caregiverId,startsAt:start.toISOString(),endsAt:end.toISOString(),dayLabel:new Date(`${s.date}T12:00:00`).toLocaleDateString('en-CA',{weekday:'long'}),timeOfDay:s.kind.toUpperCase(),service:s.service}};
const byId=<T extends {id:string}>(rows:T[])=>new Map(rows.map(x=>[x.id,x]));
export async function syncStore(before:Store,after:Store,token:string){
 const oldClients=byId(before.clients),oldWorkers=byId(before.caregivers),oldShifts=byId(before.shifts),oldRecords=byId(before.records);
 const clientRequests:Promise<any>[]=[],workerRequests:Promise<any>[]=[],shiftRequests:(()=>Promise<any>)[]=[],deleteRequests:Promise<any>[]=[];
 for(const c of after.clients){const existed=oldClients.has(c.id),old=oldClients.get(c.id);if(!existed||JSON.stringify(old)!==JSON.stringify(c))clientRequests.push(apiRequest(existed?`/clients/${c.id}`:'/clients',token,{method:existed?'PATCH':'POST',body:JSON.stringify(clientPayload(c))}))}
 await Promise.all(clientRequests);
 for(const w of after.caregivers){const existed=oldWorkers.has(w.id),old=oldWorkers.get(w.id);if(!existed||JSON.stringify(old)!==JSON.stringify(w)){const payload={...workerPayload(w),...(!existed&&w.password?{password:w.password}:{})};workerRequests.push(apiRequest(existed?`/workers/${w.id}`:'/workers',token,{method:existed?'PATCH':'POST',body:JSON.stringify(payload)}))}}
 await Promise.all(workerRequests);
 for(const s of after.shifts){const existed=oldShifts.has(s.id),old=oldShifts.get(s.id);if(!existed||JSON.stringify(old)!==JSON.stringify(s))shiftRequests.push(()=>apiRequest(existed?`/shifts/${s.id}`:'/shifts',token,{method:existed?'PATCH':'POST',body:JSON.stringify(shiftPayload(s))}))}
 for(const request of shiftRequests)await request();
 for(const s of before.shifts)if(!after.shifts.some(x=>x.id===s.id))deleteRequests.push(apiRequest(`/shifts/${s.id}`,token,{method:'DELETE'}));
 await Promise.all(deleteRequests);
 for(const r of after.records){const old=oldRecords.get(r.id);if(!old){await apiRequest(`/time-entries/${r.shiftId}/clock-in`,token,{method:'POST'});continue}if(old.clockIn&&!old.clockOut&&r.clockOut)await apiRequest(`/time-entries/${old.id}/clock-out`,token,{method:'POST'});if(old.status!==r.status&&r.status!=='Pending')await apiRequest(`/time-entries/${old.id}/approve`,token,{method:'PATCH',body:JSON.stringify({status:r.status==='Approved'?'APPROVED':'REJECTED'})})}
 if(JSON.stringify(before.settings)!==JSON.stringify(after.settings))await apiRequest('/settings',token,{method:'PUT',body:JSON.stringify(after.settings)});
}
