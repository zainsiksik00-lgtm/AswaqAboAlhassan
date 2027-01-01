import React,{useState} from 'react';
import {ArrowRight,ShoppingBag,Minus,Plus,ShoppingBasket} from 'lucide-react';
export default function ProductPage({product:p,category,money,Art,add,openCart,count}){
 const [color,C]=useState(''),[weight,W]=useState(''),[qty,Q]=useState(1),[added,A]=useState(false);
 const weights=(p?.weights||[]).map(w=>typeof w==='string'?{label:w,price:p.price}:w);
 const price=weights.find(w=>w.label===weight)?.price??p?.price??0;
 return <div className="detailPage" dir="rtl">
 <header className="detailHeader"><a href="/"><ShoppingBasket size={23}/> اسواق ابو الحسن</a><button onClick={openCart}><ShoppingBag size={19}/> السلة ({count})</button></header>
 <main className="detailShell"><a className="detailBack" href="/#shop"><ArrowRight size={17}/> العودة للمنتجات</a>
 {!p?<p>المنتج غير متوفر.</p>:<div className="detailGrid">
 <div className="detailPhoto"><Art type={p.art} src={p.image}/></div>
 <section className="detailInfo"><span className="detailCategory">{category?.name}</span><h1>{p.name}</h1><strong>{money(price)}</strong>
 {p.description&&<p>{p.description}</p>}
 <form onSubmit={e=>{e.preventDefault();if((weights.length&&!weight)||(p.colors?.length&&!color))return;add(p.id,qty,{color,weight});A(true)}}>
 {!!p.colors?.length&&<fieldset className="variantChoices"><legend>اللون</legend>{p.colors.map(v=><label key={v}><input type="checkbox" checked={color===v} onChange={e=>{C(e.target.checked?v:'');A(false)}}/>{v}</label>)}</fieldset>}
 {!!weights.length&&<fieldset className="variantChoices"><legend>اختر وزناً واحداً</legend>{weights.map(w=><label key={w.label}><input type="checkbox" checked={weight===w.label} onChange={e=>{W(e.target.checked?w.label:'');A(false)}}/>{w.label} · {money(w.price)}</label>)}</fieldset>}
 <label>الكمية</label><div className="quantityControl"><button type="button" disabled={qty<=1} onClick={()=>Q(qty-1)}><Minus size={16}/></button><b>{qty}</b><button type="button" onClick={()=>Q(qty+1)}><Plus size={16}/></button></div>
 <button className="detailAdd"><ShoppingBag size={19}/> أضف للسلة · {money(price*qty)}</button>
 {added&&<button type="button" className="detailCartLink" onClick={openCart}>عرض السلة</button>}
 </form></section></div>}
 </main></div>;
}
