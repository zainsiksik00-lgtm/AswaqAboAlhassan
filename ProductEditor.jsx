import React,{useState} from 'react';
import {ImagePlus,X} from 'lucide-react';

async function readPhoto(file){
 if(!file.type.startsWith('image/'))throw Error('اختر ملف صورة');
 const bitmap=await createImageBitmap(file);
 const scale=Math.min(1,1200/Math.max(bitmap.width,bitmap.height));
 const canvas=document.createElement('canvas');
 canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);
 canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
 bitmap.close();
 return canvas.toDataURL('image/webp',0.82);
}
const split=s=>[...new Set(s.split(/[,،\n]/).map(x=>x.trim()).filter(Boolean))];
export default function ProductEditor({edit,categories,artNames,save,close}){
 const [image,I]=useState(edit.image||''),[error,E]=useState(''),[busy,B]=useState(false);
 async function upload(file){
  if(!file)return;B(true);E('');
  try{I(await readPhoto(file))}catch{E('تعذر قراءة الصورة. جرّب صورة أخرى.')}finally{B(false)}
 }
 return <form className="adminEdit productEdit" onClick={e=>e.stopPropagation()} onSubmit={e=>{
  e.preventDefault();const f=Object.fromEntries(new FormData(e.currentTarget));
  save({...edit,...f,image,colors:split(f.colors||''),weights:split(f.weights||''),featured:f.featured==='on'});
 }}>
 <div className="panelHead"><h2>{edit.id?'تعديل المنتج':'إضافة منتج'}</h2><button type="button" onClick={close}>إغلاق</button></div>
 <label>الاسم<input name="name" defaultValue={edit.name} required/></label>
 <div className="formPair"><label>السعر<input name="price" type="number" min="0" step=".01" defaultValue={edit.price} required/></label><label>المخزون<input name="stock" type="number" min="0" step="1" defaultValue={edit.stock} required/></label></div>
 <label>التصنيف<select name="category" defaultValue={edit.category}>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
 <div className="photoEditor">
 {image&&<div className="photoPreview"><img src={image} alt="معاينة المنتج"/><button type="button" onClick={()=>I('')} aria-label="إزالة الصورة"><X size={16}/></button></div>}
 <label className="uploadPhoto"><ImagePlus size={19}/> {busy?'جار تجهيز الصورة':'رفع صورة من الجهاز'}<input type="file" accept="image/*" onChange={e=>upload(e.target.files?.[0])}/></label>
 <label>أو رابط الصورة<input type="text" value={image.startsWith('data:')?'':image} onChange={e=>I(e.target.value)} placeholder="https://"/></label>
 {error&&<p role="alert">{error}</p>}
 </div>
 <label>الصورة التوضيحية البديلة<select name="art" defaultValue={edit.art||'grocery'}>{Object.entries(artNames).map(([k,v])=><option value={k} key={k}>{v}</option>)}</select></label>
 <div className="optionFields"><b>خيارات المنتج الاختيارية</b><small>افصل الخيارات بفاصلة، واترك الحقل فارغاً إن لم ينطبق.</small>
 <label>الألوان<input name="colors" defaultValue={(edit.colors||[]).join('، ')} placeholder="أحمر، أسود، أبيض"/></label>
 <label>الأوزان أو الأحجام<input name="weights" defaultValue={(edit.weights||[]).join('، ')} placeholder="250 غ، 500 غ، 1 كغ"/></label></div>
 <label>الوصف<textarea name="description" defaultValue={edit.description} rows="3"/></label>
 <label className="checkLabel"><input name="featured" type="checkbox" defaultChecked={edit.featured}/> منتج مميز</label>
 <button className="adminPrimary" disabled={busy}>حفظ التغييرات</button>
 </form>;
}
