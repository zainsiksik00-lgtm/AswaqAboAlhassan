import React,{useEffect,useRef} from 'react';
import {ShoppingBag, X, Minus, Plus, Trash2, ArrowLeft, ShoppingBasket, CheckCircle2, AlertCircle} from 'lucide-react';
export function CartDrawer({lines,total,money,Art,categories,change,close,checkout}){
 const drawer=useRef(null),closeButton=useRef(null);
 const count=lines.reduce((n,p)=>n+p.qty,0);
 useEffect(()=>{
  const previous=document.activeElement,overflow=document.body.style.overflow;
  document.body.style.overflow='hidden';closeButton.current?.focus();
  function trap(e){if(e.key!=='Tab')return;let nodes=[...drawer.current.querySelectorAll('button:not(:disabled),a[href],input,select')];if(!nodes.length)return;let first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}
  document.addEventListener('keydown',trap);
  return()=>{document.body.style.overflow=overflow;document.removeEventListener('keydown',trap);previous?.focus?.()};
 },[]);
 return <div className="cartBackdrop" onClick={close}><aside ref={drawer} className="cartDrawer" role="dialog" aria-modal="true" aria-labelledby="cartTitle" onClick={e=>e.stopPropagation()}>
 <div className="drawerHead"><span className="drawerHeadIcon"><ShoppingBag size={23}/></span><div><h2 id="cartTitle">سلة التسوق</h2><p>{count} قطعة في السلة</p></div><button ref={closeButton} className="drawerClose" aria-label="إغلاق السلة" onClick={close}><X size={20}/></button></div>
 {lines.length?<><div className="drawerItems">{lines.map(p=><article className="cartItem" key={p.cartKey||p.id}>
 <div className="cartThumb"><Art type={p.art} src={p.image}/></div>
 <div className="cartItemInfo"><span className="cartItemCategory">{categories.find(c=>c.id===p.category)?.name}</span><h3>{p.name}</h3>{(p.color||p.weight)&&<small>{[p.color,p.weight].filter(Boolean).join(" / ")}</small>}<span className="cartUnitPrice">{money(p.price)} للقطعة</span>
 <div className="cartItemControls"><div className="quantityControl"><button aria-label={'تقليل كمية '+p.name} disabled={p.qty<=1} onClick={()=>change(p.cartKey||p.id,-1)}><Minus size={15}/></button><b>{p.qty}</b><button aria-label={'زيادة كمية '+p.name} disabled={p.qty>=p.stock} onClick={()=>change(p.cartKey||p.id,1)}><Plus size={15}/></button></div>
 <button className="removeItem" aria-label={'إزالة '+p.name} onClick={()=>change(p.cartKey||p.id,-p.qty)}><Trash2 size={16}/></button></div></div>
 <strong className="itemTotal">{money(p.price*p.qty)}</strong></article>)}</div>
 <div className="drawerSummary"><div><span>المجموع الفرعي</span><b>{money(total)}</b></div><p>تُستكمل بيانات التوصيل في الخطوة التالية.</p>
 <button className="checkoutButton" onClick={checkout}>إتمام الطلب <ArrowLeft size={19}/></button><button className="continueShopping" onClick={close}>متابعة التسوق</button></div></>:
 <div className="emptyCart"><span><ShoppingBasket size={38} strokeWidth={1.5}/></span><h3>سلتك فارغة</h3><p>اختر منتجاتك من الأقسام وأضفها إلى السلة.</p><button className="checkoutButton" onClick={close}>متابعة التسوق <ArrowLeft size={18}/></button></div>}
 </aside></div>
}
export function CartToast({toast,money,Art,viewCart,dismiss}){
 if(!toast)return null;let p=toast.product;
 return <div className={'cartToast '+(toast.kind==='limit'?'toastLimit':'')} role="status" aria-live="polite">
 <div className="toastThumb"><Art type={p.art} src={p.image}/></div>
 <div className="toastText"><b>{toast.kind==='limit'?'وصلت إلى الكمية المتاحة':'تمت إضافة المنتج للسلة'}</b><span>{p.name}</span><button onClick={viewCart}>عرض السلة <ArrowLeft size={14}/></button></div>
 <button className="toastDismiss" onClick={dismiss} aria-label="إغلاق الإشعار"><X size={16}/></button>
 </div>
}

