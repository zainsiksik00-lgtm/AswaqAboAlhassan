import React,{useState} from 'react';
import {ChevronDown,ClipboardList,MapPin,Phone,Clock,Package} from 'lucide-react';
const statuses=['جديد','قيد التجهيز','تم الشحن','مكتمل','ملغي'];
export default function OrdersPanel({orders,money,mutate,term}){
 const [status,S]=useState(''),[expanded,E]=useState('');
 const query=term.trim().toLowerCase();
 const shown=[...orders].filter(o=>(!status||o.status===status)&&(!query||[o.name,o.phone,o.city,o.id].some(v=>String(v||'').toLowerCase().includes(query)))).sort((a,b)=>b.date.localeCompare(a.date));
 return <div className="ordersPanel">
 <div className="orderFilters">{['',...statuses].map(s=><button key={s} className={status===s?'selected':''} onClick={()=>S(s)}>{s||'الكل'} <b>{s?orders.filter(o=>o.status===s).length:orders.length}</b></button>)}</div>
 {shown.length?shown.map(o=><article className="orderCard" key={o.id}>
 <div className="orderCardHead"><span className="orderIcon"><ClipboardList size={21}/></span><div><b>{o.name}</b><small>طلب #{o.id.slice(0,8)}</small></div><span className="orderStatus" data-status={o.status}>{o.status}</span><strong>{money(o.total)}</strong></div>
 <div className="orderMeta"><span><Clock size={15}/> {new Date(o.date).toLocaleString('ar')}</span><span><Phone size={15}/> <a href={'tel:'+o.phone}>{o.phone}</a></span><span><Package size={15}/> {o.items.reduce((n,i)=>n+i.qty,0)} قطعة</span></div>
 <div className="orderActions"><button onClick={()=>E(expanded===o.id?'':o.id)} aria-expanded={expanded===o.id}>تفاصيل الطلب <ChevronDown size={16}/></button>
 <label>الحالة <select value={o.status} onChange={e=>mutate('orders/'+o.id,'PATCH',{status:e.target.value})}>{statuses.map(s=><option key={s}>{s}</option>)}</select></label></div>
 {expanded===o.id&&<div className="orderDetails"><p><MapPin size={16}/> {o.city}، {o.address}</p>
 {o.notes&&<p>ملاحظات التوصيل: {o.notes}</p>}
 <div className="orderLines">{o.items.map((i,n)=><div key={n}><span>{i.name} × {i.qty}{(i.color||i.weight)&&<small> · {[i.color,i.weight].filter(Boolean).join(' / ')}</small>}</span><b>{money(i.price*i.qty)}</b></div>)}</div>
 <div className="orderTotal">الإجمالي <b>{money(o.total)}</b></div></div>}
 </article>):<p className="mutedText">لا توجد طلبات مطابقة.</p>}
 </div>;
}
