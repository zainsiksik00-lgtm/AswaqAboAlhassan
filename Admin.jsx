import React,{useState,useEffect,useRef} from 'react';
import ProductEditor from './ProductEditor.jsx';
import OrdersPanel from './OrdersPanel.jsx';
import {ShoppingBasket,LayoutDashboard,Package,Layers,ClipboardList,LogOut,ArrowRight,Plus,Search,Pencil,Trash2,TrendingUp,ShoppingBag,Wallet,CheckCircle2} from 'lucide-react';
const statusList=['جديد','قيد التجهيز','تم الشحن','مكتمل','ملغي'];
export default function Admin({data,auth,H,B,loadAdmin,mutate,edit,E,msg,M,money,artNames,Art,SalesChart}){
 const [section,S]=useState('overview'),[term,T]=useState('');
 const [sound,Snd]=useState(false),[notice,N]=useState('');
 const audio=useRef(null),seen=useRef(new Set());
 function beep(){
  const ctx=audio.current;if(!ctx)return;
  const tone=ctx.createOscillator(),gain=ctx.createGain();
  tone.connect(gain);gain.connect(ctx.destination);tone.frequency.value=740;
  gain.gain.setValueAtTime(0.08,ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+0.35);
  tone.start();tone.stop(ctx.currentTime+0.35);
 }
 async function enableSound(){
  try{
   if(!audio.current)audio.current=new AudioContext();
   await audio.current.resume();Snd(true);beep();
  }catch{N('تعذر تشغيل الصوت في هذا المتصفح')}
 }
 useEffect(()=>{
  if(!auth||!data)return;
  seen.current=new Set(data.orders.map(o=>o.id));
  const timer=setInterval(async()=>{
   try{
    const response=await fetch('/api/admin/orders',{headers:{Authorization:'Basic '+btoa(auth)}});
    if(!response.ok)return;
    const orders=await response.json();
    const fresh=orders.filter(o=>!seen.current.has(o.id));
    if(fresh.length){N('وصل طلب جديد');if(audio.current?.state==='running')beep()}
    seen.current=new Set(orders.map(o=>o.id));B(old=>old?{...old,orders}:old);
   }catch{}
  },15000);
  return()=>clearInterval(timer);
 },[auth]);
 const nav=[['overview','نظرة عامة',LayoutDashboard],['products','المنتجات',Package],['categories','التصنيفات',Layers],['orders','الطلبات',ClipboardList]];
 const logout=()=>{B(null);H('');E(null);M('');S('overview');T('')};
 const brand=<div className="adminBrand"><span className="brandMark"><ShoppingBasket size={24}/></span><span><b>اسواق ابو الحسن</b><small>لوحة الإدارة</small></span></div>;
 if(!data)return <main className="adminLogin"><div className="loginCard"><div className="loginVisual"><img src="/photos/produce.jpg" alt=""/><div><span>اسواق ابو الحسن</span><h1>إدارة المتجر</h1><p>المنتجات والطلبات في مساحة واحدة.</p></div></div>
 <form className="loginForm" onSubmit={e=>{e.preventDefault();let f=new FormData(e.target);loadAdmin(f.get('user')+':'+f.get('pass'))}}>
 {brand}<h2>تسجيل الدخول</h2><p>أدخل بيانات الإدارة للمتابعة.</p>{msg&&<div className="adminMessage">{msg}</div>}
 <label>اسم المستخدم<input name="user" autoComplete="username" required placeholder="اسم المستخدم"/></label>
 <label>كلمة المرور<input name="pass" type="password" autoComplete="current-password" required placeholder="كلمة المرور"/></label>
 <button className="adminPrimary">دخول <ArrowRight size={18}/></button><a className="backStore" href="/">العودة إلى المتجر</a></form></div></main>;
 let sales=data.orders.filter(o=>o.status!=='ملغي').reduce((a,o)=>a+o.total,0);
 let filtered=(data[section]||[]).filter(v=>(v.name||'').includes(term));
 const changeSection=s=>{S(s);T('');M('');E(null)};
 const orderRows=orders=><div className="adminRows">{orders.map(o=><article className="adminRow" key={o.id}><span className="rowIcon"><ClipboardList size={19}/></span><div className="rowMain"><b>{o.name}</b><small>{o.phone} · {o.city} · {o.address}</small><small>{o.items.map(i=>i.name+' × '+i.qty).join('، ')}{o.notes?' · '+o.notes:''}</small></div><strong>{money(o.total)}</strong><select aria-label="حالة الطلب" value={o.status} onChange={e=>mutate('orders/'+o.id,'PATCH',{status:e.target.value})}>{statusList.map(s=><option key={s}>{s}</option>)}</select></article>)}</div>;
 return <main className="adminLayout"><aside className="adminSide">{brand}<nav>{nav.map(([id,label,Icon])=><button key={id} className={section===id?'active':''} onClick={()=>changeSection(id)}><Icon size={19}/>{label}</button>)}</nav><div className="sideLinks"><a href="/">العودة إلى المتجر</a><button onClick={logout}><LogOut size={17}/> تسجيل الخروج</button></div></aside>
 <div className="adminContent"><div className="adminPageHead"><div><div className="sectionKicker"><span/> لوحة الإدارة</div><h1>{nav.find(n=>n[0]===section)?.[1]}</h1></div>
 {['products','categories'].includes(section)&&<button className="adminPrimary" onClick={()=>E({kind:section})}><Plus size={18}/> إضافة {section==='products'?'منتج':'تصنيف'}</button>}</div>
 <div className="adminNotifications"><b>طلبات جديدة ({data.orders.filter(o=>o.status==='جديد').length})</b>
 <button type="button" onClick={enableSound}>{sound?'الصوت مفعّل':'تفعيل صوت الطلبات'}</button>
 {notice&&<span role="status">{notice} <button onClick={()=>{changeSection('orders');N('')}}>عرض الطلبات</button></span>}</div>
 {msg&&<div className="adminMessage">{msg}</div>}
 {section==='overview'?<><div className="metricGrid">{[['المنتجات',data.products.length,Package],['الطلبات',data.orders.length,ShoppingBag],['المبيعات',money(sales),Wallet]].map(([label,value,Icon])=><article key={label}><span><Icon size={21}/></span><small>{label}</small><b>{value}</b></article>)}</div>
 <div className="adminPanel"><SalesChart orders={data.orders}/></div><div className="adminPanel"><div className="panelHead"><h2>آخر الطلبات</h2><button onClick={()=>changeSection('orders')}>عرض الكل</button></div>{data.orders.length?orderRows([...data.orders].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5)):<p className="mutedText">لا توجد طلبات بعد.</p>}</div></>:
 <div className="adminPanel"><label className="searchField adminSearch"><Search size={18}/><input placeholder="بحث..." value={term} onChange={e=>T(e.target.value)}/></label>
 {section==='orders'?<OrdersPanel orders={data.orders} money={money} mutate={mutate} term={term}/>:<div className="adminRows">{filtered.map(v=><article className="adminRow" key={v.id}>
 {section==='products'?<div className="adminThumb"><Art type={v.art} src={v.image}/></div>:<span className="rowIcon"><Layers size={19}/></span>}
 <div className="rowMain"><b>{v.name}</b>{section==='products'&&<small>{data.categories.find(c=>c.id===v.category)?.name} · المخزون {v.stock}</small>}</div>
 {section==='products'&&<strong>{money(v.price)}</strong>}
 {section==='products'&&<button type="button" className="rowAction" aria-pressed={v.visible!==false} onClick={()=>mutate('products','POST',{...v,visible:v.visible===false})}>{v.visible===false?'إظهار في المتجر':'إخفاء من المتجر'}</button>}
 <button className="rowAction" onClick={()=>E({...v,kind:section})}><Pencil size={16}/> تعديل</button>
 <button className="rowAction danger" onClick={()=>{if(confirm('هل تريد حذف العنصر؟'))mutate(section+'/'+v.id,'DELETE')}}><Trash2 size={16}/> حذف</button></article>)}</div>}
 {section!=='orders'&&!filtered.length&&<p className="mutedText">لا توجد نتائج.</p>}</div>}
 </div>
 {edit?.kind==='products'&&<div className="overlay" onClick={()=>E(null)}><ProductEditor key={edit.id||'new'} edit={edit} categories={data.categories} artNames={artNames} close={()=>E(null)} save={v=>mutate('products','POST',v)}/></div>}
 {edit?.kind==='categories'&&<div className="overlay" onClick={()=>E(null)}><form className="adminEdit" onClick={e=>e.stopPropagation()} onSubmit={e=>{e.preventDefault();let f=Object.fromEntries(new FormData(e.target));mutate(edit.kind,'POST',{...edit,...f,featured:f.featured==='on'})}}>
 <div className="panelHead"><h2>{edit.id?'تعديل':'إضافة'} {edit.kind==='products'?'منتج':'تصنيف'}</h2><button type="button" onClick={()=>E(null)}>إغلاق</button></div>
 <label>الاسم<input name="name" defaultValue={edit.name} required/></label>
 {edit.kind==='products'&&<><div className="formPair"><label>السعر<input name="price" type="number" min="0" step=".01" defaultValue={edit.price} required/></label><label>المخزون<input name="stock" type="number" min="0" defaultValue={edit.stock} required/></label></div>
 <label>التصنيف<select name="category" defaultValue={edit.category}>{data.categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
 <label>الصورة التوضيحية<select name="art" defaultValue={edit.art||'grocery'}>{Object.entries(artNames).map(([k,v])=><option value={k} key={k}>{v}</option>)}</select></label>
 <label>رابط الصورة<input name="image" type="text" defaultValue={edit.image} placeholder="https://"/></label><label>الوصف<input name="description" defaultValue={edit.description}/></label>
 <label className="checkLabel"><input name="featured" type="checkbox" defaultChecked={edit.featured}/> منتج مميز</label></>}
 <button className="adminPrimary">حفظ التغييرات</button></form></div>}
 </main>;
}

