import React,{useState} from 'react';
import {ArrowRight,ShoppingBag,Minus,Plus,ShoppingBasket} from 'lucide-react';
export default function ProductPage({product:p,category,money,Art,add,openCart,count}){
 const [color,C]=useState(''),[weight,W]=useState(''),[qty,Q]=useState(1),[added,A]=useState(false);
 return <div className="detailPage" dir="rtl">
 <header className="detailHeader"><a href="/"><ShoppingBasket size={23}/> اسواق ابو الحسن</a><button onClick={openCart}><ShoppingBag size={19}/> السلة ({count})</button></header>
 <main className="detailShell"><a className="detailBack" href="/#shop"><ArrowRight size={17}/> العودة للمنتجات</a>
 {!p?<p>المنتج غير متوفر.</p>:<div className="detailGrid">
 <div className="detailPhoto"><Art type={p.art} src={p.image}/></div>
 <section className="detailInfo"><span className="detailCategory">{category?.name}</span><h1>{p.name}</h1><strong>{money(p.price)}</strong>
 {p.description&&<p>{p.description}</p>}<small>{p.stock?'متوفر في المخزون':'نفد المخزون'}</small>
 <form onSubmit={e=>{e.preventDefault();add(p.id,qty,{color,weight});A(true)}}>
 {!!p.colors?.length&&<label>اللون<select required value={color} onChange={e=>{C(e.target.value);A(false)}}><option value="">اختر اللون</option>{p.colors.map(v=><option key={v}>{v}</option>)}</select></label>}
 {!!p.weights?.length&&<label>الوزن أو الحجم<select required value={weight} onChange={e=>{W(e.target.value);A(false)}}><option value="">اختر الوزن أو الحجم</option>{p.weights.map(v=><option key={v}>{v}</option>)}</select></label>}
 <label>الكمية</label><div className="quantityControl"><button type="button" disabled={qty<=1} onClick={()=>Q(qty-1)}><Minus size={16}/></button><b>{qty}</b><button type="button" disabled={qty>=p.stock} onClick={()=>Q(qty+1)}><Plus size={16}/></button></div>
 <button className="detailAdd" disabled={!p.stock}><ShoppingBag size={19}/> أضف للسلة · {money(p.price*qty)}</button>
 {added&&<button type="button" className="detailCartLink" onClick={openCart}>عرض السلة</button>}
 </form></section></div>}
 </main></div>;
}
