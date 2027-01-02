import test from 'node:test';import assert from 'node:assert/strict';import {Readable} from 'node:stream';import {mkdtempSync} from 'node:fs';import os from 'node:os';import path from 'node:path';
process.env.NODE_ENV='test';process.env.DB_PATH=path.join(mkdtempSync(path.join(os.tmpdir(),'atir-test-')),'test.sqlite');process.env.ADMIN_USER='test';process.env.ADMIN_PASSWORD='test-pass';
const {app}=await import('./server.js');
function call(url,method='GET',body,auth=false){return new Promise((resolve,reject)=>{let req=Readable.from(body?[JSON.stringify(body)]:[]);req.url='/api/'+url;req.method=method;req.headers=auth?{authorization:'Basic '+Buffer.from('test:test-pass').toString('base64')}:{};let res={statusCode:200,headers:{},setHeader(k,v){this.headers[k]=v},end(value){this.writableEnded=true;let data;try{data=JSON.parse(value)}catch{data=value}resolve({status:this.statusCode,data})}};try{app(req,res)}catch(e){reject(e)}})}

test('weighted prices and unlimited quantities',async()=>{
 const catalog=(await call('catalog')).data;
 const p=(await call('admin/products','POST',{name:'Test',price:15,category:catalog.categories[0].id,weights:[{label:'1kg',price:15},{label:'3kg',price:40}]},true)).data;
 const customer={name:'Test',phone:'123',city:'City',address:'Address'};
 const order=(await call('orders','POST',{...customer,items:[{id:p.id,qty:2,weight:'3kg',price:1}]})).data;
 assert.equal(order.total,80);assert.equal(order.items[0].price,40);
 assert.equal((await call('orders','POST',{...customer,items:[{id:p.id,qty:1,weight:'unknown'}]})).status,409);
});
test('product visibility can be changed without deleting it',async()=>{
 const catalog=(await call('catalog')).data;
 const p=(await call('admin/products','POST',{name:'Visibility test',price:10,category:catalog.categories[0].id},true)).data;
 await call('admin/products','POST',{...p,visible:false},true);
 assert.ok(!(await call('catalog')).data.products.some(x=>x.id===p.id));
 assert.ok((await call('admin/data','GET',null,true)).data.products.some(x=>x.id===p.id));
 await call('admin/products','POST',{...p,visible:true},true);
 assert.ok((await call('catalog')).data.products.some(x=>x.id===p.id));
});
