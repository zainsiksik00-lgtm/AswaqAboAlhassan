import express from './http-app.js';
import {randomUUID,timingSafeEqual} from 'node:crypto';
import {existsSync} from 'node:fs';
import path from 'node:path';
import {createStore} from './storage.js';
if(existsSync('.env')) process.loadEnvFile('.env');
const store=await createStore();
const categories=async()=> (await store.list('categories')).sort((a,b)=>(Number(b.main!==false)-Number(a.main!==false))||((a.position??999)-(b.position??999)));
const app=express();
app.use(express.json({limit:'100kb'}));
app.get('/api/catalog',async(q,r)=>r.json({products:(await store.list('products')).filter(p=>p.visible!==false),categories:await categories(),whatsapp:process.env.WHATSAPP_NUMBER||'',sales:(await store.list('orders')).filter(o=>o.status!=='ملغي').flatMap(o=>o.items).reduce((a,i)=>(a[i.id]=(a[i.id]||0)+i.qty,a),{})}));
function admin(q,r,n){
 const user=process.env.ADMIN_USER,pass=process.env.ADMIN_PASSWORD;
 if(!user||!pass)return r.status(503).json({error:'يرجى إعداد بيانات الإدارة في ملف البيئة'});
 const expected='Basic '+Buffer.from(user+':'+pass).toString('base64');
 const a=Buffer.from(q.headers.authorization||''),b=Buffer.from(expected);
 if(a.length!==b.length||!timingSafeEqual(a,b))return r.status(401).json({error:'بيانات الدخول غير صحيحة'});
 n();
}
app.use('/api/admin',admin);
app.get('/api/admin/data',async(q,r)=>r.json({products:await store.list('products'),categories:await categories(),orders:await store.list('orders')}));
app.get('/api/admin/orders',async(q,r)=>r.json(await store.list('orders')));
app.post('/api/admin/:kind',async(q,r)=>{
 const k=q.params.kind;
 if(!['products','categories'].includes(k))return r.sendStatus(404);
 const v=q.body;
 if(!v.name?.trim())return r.status(400).json({error:'الاسم مطلوب'});
 const cats=await categories();
 if(k==='products'&&(!Number.isFinite(+v.price)||+v.price<0||!cats.some(c=>c.id===v.category)))return r.status(400).json({error:'تحقق من السعر والمخزون والتصنيف'});
 const existing=cats.find(c=>c.id===v.id);
 const item={id:v.id||randomUUID(),name:v.name.trim(),...(k==='products'?{
 price:+v.price,stock:Number.isInteger(+v.stock)?+v.stock:0,visible:v.visible!==false,category:v.category,art:['perfume','watch','candle','oud','grocery','snack','drink','meat','produce','spice','cleaning','cosmetics','coffee'].includes(v.art)?v.art:'perfume',
 description:String(v.description||''),featured:!!v.featured,createdAt:v.createdAt||Date.now(),image:String(v.image||''),
 colors:Array.isArray(v.colors)?[...new Set(v.colors.map(String).map(s=>s.trim()).filter(Boolean))]:[],
 weights:Array.isArray(v.weights)?v.weights.map(w=>typeof w==='string'?{label:w.trim(),price:+v.price}:{label:String(w.label||'').trim(),price:Number(w.price)}).filter(w=>w.label&&Number.isFinite(w.price)&&w.price>=0):[]
 }:{main:existing?.main!==false,position:existing?.position??Math.max(-1,...cats.map(c=>c.position??-1))+1})};
 await store.put(k,item);r.json(item);
});
app.delete('/api/admin/:kind/:id',async(q,r)=>{
 const k=q.params.kind;
 if(!['products','categories'].includes(k))return r.sendStatus(404);
 if(k==='categories'&&(await store.list('products')).some(p=>p.category===q.params.id))return r.status(400).json({error:'التصنيف يحتوي منتجات'});
 await store.del(k,q.params.id);r.json({ok:true});
});
app.patch('/api/admin/orders/:id',async(q,r)=>{
 const o=(await store.list('orders')).find(o=>o.id===q.params.id);
 if(!o||!['جديد','قيد التجهيز','تم الشحن','مكتمل','ملغي'].includes(q.body.status))return r.sendStatus(400);
 o.status=q.body.status;await store.put('orders',o);r.json(o);
});
app.post('/api/orders',async(q,r)=>{
 const {name,phone,city,address,notes,items}=q.body;
 if(![name,phone,city,address].every(x=>typeof x==='string'&&x.trim())||!Array.isArray(items)||!items.length)return r.status(400).json({error:'بيانات الطلب غير مكتملة'});
 const counts=new Map(), selections=new Map();
 for(const i of items){
  if(!i||!Number.isInteger(i.qty)||i.qty<1)return r.sendStatus(400);
  counts.set(i.id,(counts.get(i.id)||0)+i.qty);
  const color=String(i.color||''),weight=String(i.weight||''),key=JSON.stringify([i.id,color,weight]);
  const old=selections.get(key);selections.set(key,{id:i.id,color,weight,qty:(old?.qty||0)+i.qty});
 }
 const result=await store.transaction(async tx=>{
  const products=await tx.list('products',true),lines=[];
  for(const [id,qty] of counts){const p=products.find(p=>p.id===id&&p.visible!==false);if(!p)return null}
  for(const {id,color,weight,qty} of selections.values()){
   const p=products.find(p=>p.id===id);
   const selectedWeight=(p.weights||[]).map(w=>typeof w==='string'?{label:w,price:p.price}:w).find(w=>w.label===weight);
   if((p.colors?.length&&!p.colors.includes(color))||(!p.colors?.length&&color)||((p.weights||[]).length&&!selectedWeight)||(!(p.weights||[]).length&&weight))return null;
   lines.push({id,name:p.name,price:selectedWeight?selectedWeight.price:p.price,qty,...(color?{color}:{}),...(weight?{weight}:{})});
  }
  const o={id:randomUUID(),name,phone,city,address,notes:String(notes||''),items:lines,total:lines.reduce((s,l)=>s+l.price*l.qty,0),status:'جديد',date:new Date().toISOString()};
  await tx.put('orders',o);

  return o;
 });
 if(!result)return r.status(409).json({error:'الكمية غير متوفرة'});
 if(process.env.NTFY_TOPIC){
  try{
   const response=await fetch('https://ntfy.sh/'+encodeURIComponent(process.env.NTFY_TOPIC),{
    method:'POST',body:'New order received. Open the store dashboard to view it.',
    headers:{Title:'New store order'},signal:AbortSignal.timeout(4000)
   });
   if(!response.ok)console.error('Order notification delivery failed:',response.status);
  }catch{console.error('Order notification delivery failed')}
 }
 r.json(result);
});
app.use('/api',(q,r)=>r.sendStatus(404));
if(process.env.NODE_ENV!=='test'&&process.env.NODE_ENV!=='production'&&!process.argv.includes('--production'))await import('./build.js');
app.use(express.static('dist'));
app.get('/{*path}',(q,r)=>r.sendFile(path.resolve('dist/index.html')));
export {app};
if(process.env.NODE_ENV!=='test')app.listen(Number(process.env.PORT)||3000,()=>console.log('Store running on port '+(process.env.PORT||3000)));
