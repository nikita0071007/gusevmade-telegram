import {server} from './leads.mjs';
import {createHmac} from 'node:crypto';
import assert from 'node:assert/strict';
const app=server({BOT_TOKEN:'test',OWNER_CHAT_ID:'123'},async(_,opts)=>{
 assert.equal(JSON.parse(opts.body).chat_id,'123');
 return Response.json({ok:true});
});
app.listen(0,'127.0.0.1');
await new Promise(r=>app.once('listening',r));
try{
 const url='http://127.0.0.1:'+app.address().port+'/api/lead';
 const post=async initData=>(await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:'Тест',initData})})).status;
 const p=new URLSearchParams({auth_date:Math.floor(Date.now()/1000),user:'{"id":321}'});
 const key=createHmac('sha256','WebAppData').update('test').digest();
 p.set('hash',createHmac('sha256',key).update([...p].map(x=>x.join('=')).join('\n')).digest('hex'));
 assert.equal(await post(''),400);
 assert.equal(await post(String(p)),200);
 assert.equal(await post(String(p)),429);
 p.set('user','{"id":999}');
 assert.equal(await post(String(p)),400);
 console.log('OK');
}finally{app.close()}
