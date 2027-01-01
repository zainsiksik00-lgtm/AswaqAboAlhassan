import test from 'node:test';import assert from 'node:assert/strict';import {Readable} from 'node:stream';import {mkdtempSync} from 'node:fs';import os from 'node:os';import path from 'node:path';
process.env.NODE_ENV='test';process.env.DB_PATH=path.join(mkdtempSync(path.join(os.tmpdir(),'atir-test-')),'test.sqlite');process.env.ADMIN_USER='test';process.env.ADMIN_PASSWORD='test-pass';
const {app}=await import('./server.js');
function call(url,method='GET',body,auth=false){return new Promise((resolve,reject)=>{let req=Readable.from(body?[JSON.stringify(body)]:[]);req.url='/api/'+url;req.method=method;req.headers=auth?{authorization:'Basic '+Buffer.from('test:test-pass').toString('base64')}:{};let res={statusCode:200,headers:{},setHeader(k,v){this.headers[k]=v},end(value){this.writableEnded=true;let data;try{data=JSON.parse(value)}catch{data=value}resolve({status:this.statusCode,data})}};try{app(req,res)}catch(e){reject(e)}})}
test('catalog, administration and order lifecycle',async()=>{let cat=await call('catalog');assert.ok(cat.data.products.length);for(const c of cat.data.categories.filter(c=>c.main!==false)){assert.equal(cat.data.products.filter(p=>p.category===c.id&&p.id.startsWith("demo-v2-")).length,3)}assert.equal((await call('admin/data')).status,401);let c=(await call('admin/categories','POST',{name:'تصنيف اختبار'},true)).data;let p=(await call('admin/products','POST',{name:'منتج اختبار',price:25,stock:3,category:c.id},true)).data;assert.ok(p.id);let order=(await call('orders','POST',{name:'عميل اختبار',phone:'123',city:'مدينة',address:'عنوان',items:[{id:p.id,qty:2}]})).data;assert.equal(order.total,50);assert.equal((await call('orders','POST',{name:'x',phone:'x',city:'x',address:'x',items:[{id:p.id,qty:2}]})).status,409);assert.equal((await call('admin/orders/'+order.id,'PATCH',{status:'مكتمل'},true)).status,200);assert.equal((await call('admin/products','POST',{...p,stock:5},true)).status,200);assert.equal((await call('admin/products/'+p.id,'DELETE',null,true)).status,200);assert.equal((await call('admin/categories/'+c.id,'DELETE',null,true)).status,200)});
test('product photo and options persist through checkout',async()=>{
 const catalog=(await call('catalog')).data;
 const image='data:image/webp;base64,dGVzdA==';
 const p=(await call('admin/products','POST',{name:'منتج بخيارات',price:12,stock:5,category:catalog.categories[0].id,image,colors:['أحمر','أزرق'],weights:['500 غ','1 كغ']},true)).data;
 assert.equal(p.image,image);assert.deepEqual(p.colors,['أحمر','أزرق']);
 const customer={name:'عميل',phone:'123',city:'مدينة',address:'عنوان'};
 assert.equal((await call('orders','POST',{...customer,items:[{id:p.id,qty:1}]})).status,409);
 const order=(await call('orders','POST',{...customer,items:[{id:p.id,qty:2,color:'أحمر',weight:'500 غ'},{id:p.id,qty:1,color:'أزرق',weight:'1 كغ'}]})).data;
 assert.equal(order.total,36);assert.equal(order.items[0].color,'أحمر');assert.equal(order.items[1].weight,'1 كغ');
 const saved=(await call('catalog')).data.products.find(x=>x.id===p.id);assert.equal(saved.stock,2);assert.equal(saved.image,image);
 assert.equal((await call('orders','POST',{...customer,items:[{id:p.id,qty:2,color:'أحمر',weight:'500 غ'},{id:p.id,qty:1,color:'أزرق',weight:'1 كغ'}]})).status,409);
});
