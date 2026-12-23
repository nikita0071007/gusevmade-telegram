import {createServer} from 'node:http';
import {createHmac,timingSafeEqual} from 'node:crypto';
import {pathToFileURL} from 'node:url';

const mac=(key,value)=>createHmac('sha256',key).update(value).digest();
function identify(raw,token){
 const params=new URLSearchParams(raw);
 if(new Set(params.keys()).size!==params.size)throw Error();
 const hash=params.get('hash');
 if(!/^[a-f0-9]{64}$/.test(hash))throw Error();
 params.delete('hash');params.sort();
 const data=[...params].map(([k,v])=>k+'='+v).join('\n');
 if(!timingSafeEqual(mac(mac('WebAppData',token),data),Buffer.from(hash,'hex')))throw Error();
 const age=Date.now()/1000-Number(params.get('auth_date'));
 if(!(age>=-30&&age<=3600))throw Error();
 const user=JSON.parse(params.get('user'));
 if(!Number.isSafeInteger(user.id)||user.id<=0)throw Error();
 return user;
}
export function server({BOT_TOKEN:token,OWNER_CHAT_ID:chat}=process.env,send=fetch){
 const enabled=!!(token&&chat);
 const recent=new Map();
 return createServer(async(req,res)=>{
  const reply=(status,data={ok:false})=>{
   res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});
   res.end(JSON.stringify(data));
  };
  if(req.url!='/api/lead')return reply(404);
  if(req.method==='GET')return reply(200,{enabled});
  if(!enabled)return reply(503);
  if(req.method!=='POST'||req.headers['content-type']!=='application/json')return reply(400);
  try{
   let raw='';req.setEncoding('utf8');
   for await(const part of req){raw+=part;if(raw.length>16000)return reply(413)}
   const {initData,message}=JSON.parse(raw);
   if(typeof message!=='string'||!message.trim()||message.length>1600)return reply(400);
   const user=identify(initData,token);
   const now=Date.now();
   for(const [id,time] of recent)if(now-time>60000)recent.delete(id);
   if(recent.has(user.id))return reply(429);
   recent.set(user.id,now);
   const contact=user.username?'@'+user.username:'tg://user?id='+user.id;
   const body={chat_id:chat,text:'Заявка · '+contact+' · ID '+user.id+'\nРасчёт со слов клиента\n'+message,link_preview_options:{is_disabled:true}};
   try{
    const r=await send('https://api.telegram.org/bot'+token+'/sendMessage',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(10000)});
    if(!r.ok||!(await r.json()).ok)return reply(502);
    reply(200,{ok:true});
   }catch{reply(502)}
  }catch{reply(400)}
 });
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
 server().listen(8787,'127.0.0.1');
