import React,{useState,useEffect} from 'react';
import {ShoppingBasket,ShoppingBag,Search,Menu,X,ArrowLeft,ArrowUpLeft,MessageCircle,Grid2X2,SlidersHorizontal,Leaf,Clock,TrendingUp,Star,LayoutGrid,Instagram,Facebook} from 'lucide-react';
const photos=['grocery','snack','drink','meat','produce','spice','perfume','temp-cleaning-alt','cosmetics','coffee'];
function photoError(e){if(!e.currentTarget.dataset.fallback){e.currentTarget.dataset.fallback='1';e.currentTarget.src='/art/grocery.svg'}}
function Brand(){return <span className="marketBrand"><span className="brandMark"><ShoppingBasket size={25} strokeWidth={1.8}/></span><span className="brandWords"><b>اسواق ابو الحسن</b><small>ABU AL HASAN MARKET</small></span></span>}
export default function Storefront({cat,cart,filter,F,q,Q,sort,T,menu,U,P,D,change,products,money,Art,CategoryIcon}){
 const [collection,V]=useState('all');useEffect(()=>{V('all')},[q,filter]);
 const count=Object.values(cart).reduce((a,b)=>a+b,0);
 const categories=cat.categories.filter(c=>c.main!==false);
 const choose=c=>{F(c.id);Q('');V('all');U(false)};
 const reset=()=>{F('');Q('');V('all');U(false)};
 const tabs=[['all','الكل',LayoutGrid],['featured','المميزة',Star],['new','وصل حديثاً',Clock],['best','الأكثر مبيعاً',TrendingUp]];
 let visible=products.filter(p=>collection==='featured'?p.featured:collection==='best'?cat.sales?.[p.id]>0:true);
 if(collection==='new')visible=[...visible].sort((a,b)=>(b.createdAt||Number(b.id)||0)-(a.createdAt||Number(a.id)||0)).slice(0,8);
 if(collection==='best')visible=[...visible].sort((a,b)=>(cat.sales?.[b.id]||0)-(cat.sales?.[a.id]||0)).slice(0,8);
 return <>
 <div className="topline"><div className="shell topInner"><span><span className="topDot"/> أهلاً بك في اسواق ابو الحسن</span>{cat.whatsapp&&<a href={'https://wa.me/'+cat.whatsapp.replace(/\D/g,'')} target="_blank" rel="noreferrer"><MessageCircle size={15}/> تواصل عبر واتساب</a>}</div></div>
 <header className="marketHeader"><div className="shell headerInner">
 <a href="#home" className="brandLink" onClick={reset} aria-label="اسواق ابو الحسن الرئيسية"><Brand/></a>
 <nav className={menu?'marketNav open':'marketNav'} aria-label="القائمة الرئيسية" onClick={()=>U(false)}>
 <a href="#home" onClick={reset}>الرئيسية</a><a href="#categories">الأقسام</a><a href="#shop" onClick={reset}>المنتجات</a><a href="#about">من نحن</a>
 </nav>
 <div className="headerActions">
 <button className="iconAction" aria-label="بحث" onClick={()=>P('search')}><Search size={21}/></button>
 <button className="cartAction" onClick={()=>P('cart')} aria-label="السلة"><ShoppingBag size={20}/><span>السلة</span><b>{count}</b></button>
 <button className="iconAction mobileToggle" aria-label="القائمة" aria-expanded={menu} onClick={()=>U(!menu)}>{menu?<X size={22}/>:<Menu size={22}/>}</button>
 </div>
 </div></header>
 <main className="shell storefront">
 <section className="marketHero" id="home">
 <div className="heroCopy"><div className="heroKicker"><span/> سوقك اليومي</div>
 <h1>كل احتياجات البيت<br/><em>في مكان واحد</em></h1>
 <p>تسوق المواد التموينية والخضار والمشروبات ومنتجات العناية اليومية، واختر ما يناسبك بسهولة.</p>
 <div className="heroActions"><a className="primaryCta" href="#shop" onClick={reset}>تسوق المنتجات <ArrowLeft size={19}/></a><a className="secondaryCta" href="#categories">استكشف الأقسام</a></div>
 </div>
 <div className="heroPhoto"><img src="/photos/produce.jpg" alt="تشكيلة من الفواكه الطازجة"/><div className="photoShade"/><a className="photoCaption" href="#shop" onClick={()=>{let c=categories.find(c=>c.name==='خضار وفواكة');if(c)choose(c)}}><span className="captionIcon"><Leaf size={21}/></span><span><small>اكتشف القسم</small><b>خضار وفواكة</b></span><ArrowUpLeft size={18}/></a></div>
 </section>
 <div className="quickStrip"><a href="#categories"><span><Grid2X2 size={19}/></span> {new Intl.NumberFormat('ar').format(categories.length)} أقسام رئيسية</a><i/><a href="#shop" onClick={reset}><span><ShoppingBasket size={20}/></span> تصفح المنتجات</a>{cat.whatsapp&&<><i/><a href={'https://wa.me/'+cat.whatsapp.replace(/\D/g,'')} target="_blank" rel="noreferrer"><span><MessageCircle size={19}/></span> تواصل عبر واتساب</a></>}</div>
 <section className="marketSection" id="categories"><div className="sectionHeading"><div><div className="sectionKicker"><span/> تصفح حسب القسم</div><h2>الأقسام الرئيسية</h2></div><span className="sectionMeta">اختر قسمك المفضل</span></div>
 <div className="categoryNames">{categories.map(c=><a className={filter===c.id?'categoryName selected':'categoryName'} key={c.id} href="#shop" onClick={()=>choose(c)}>{c.name}</a>)}</div></section>
 <section className="marketSection productSection" id="shop"><div className="sectionHeading"><div><div className="sectionKicker"><span/> اكتشف تشكيلتنا</div><h2>{filter?cat.categories.find(c=>c.id===filter)?.name||'المنتجات':'تسوق المنتجات'}</h2></div></div>
 <div className="collectionTabs">{tabs.map(([id,label,Icon])=><button key={id} className={collection===id?'selected':''} onClick={()=>V(id)}><Icon size={16}/>{label}</button>)}</div>
 <div className="shopTools"><label className="searchField"><Search size={19}/><input placeholder="ابحث عن منتج..." value={q} onChange={e=>{Q(e.target.value);V('all')}}/></label>
 <label className="selectField"><SlidersHorizontal size={17}/><select aria-label="التصنيف" value={filter} onChange={e=>{F(e.target.value);V('all')}}><option value="">جميع الأقسام</option>{cat.categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
 <label className="selectField"><select aria-label="الترتيب" value={sort} onChange={e=>T(e.target.value)}><option value="">الترتيب الافتراضي</option><option value="low">الأقل سعراً</option><option value="high">الأعلى سعراً</option></select></label></div>
 <div className="productGallery">{visible.map(p=><article className="marketCard" key={p.id}>
 <button className="cardPhoto" onClick={()=>D(p)} aria-label={'تفاصيل '+p.name}><Art type={p.art} src={p.image}/>{p.featured&&<span className="cardBadge"><Star size={13}/> مميز</span>}</button>
 <div className="cardInfo"><div className="cardCategory">{cat.categories.find(c=>c.id===p.category)?.name}</div><button className="cardTitle" onClick={()=>D(p)}>{p.name}</button>
 <div className="cardBottom"><strong>{money(p.price)}</strong><button className="addButton" disabled={!p.stock} onClick={()=>p.colors?.length||p.weights?.length?D(p):change(p.id,1)}><ShoppingBag size={16}/>{p.stock?'أضف للسلة':'نفد المخزون'}</button></div></div>
 </article>)}</div>
 {!visible.length&&<div className="emptyState"><ShoppingBasket size={29}/><p>لا توجد منتجات مطابقة حالياً.</p><button onClick={reset}>عرض جميع المنتجات</button></div>}
 </section>
 <section className="aboutPanel" id="about"><div className="aboutMark"><ShoppingBasket size={42} strokeWidth={1.4}/></div><div className="aboutContent"><div className="sectionKicker"><span/> عن السوق</div><h2>اسواق ابو الحسن</h2><p>وجهتك لتصفح احتياجات المنزل من المواد التموينية والمنتجات الطازجة والعناية الشخصية.</p>
 <p className="founderLine">مؤسس المتجر <b>زين العابدين سكسك</b></p>
 <div className="aboutSocials">
 <a href="https://www.instagram.com/aswaqaboalhassan" target="_blank" rel="noreferrer"><Instagram size={17}/> إنستغرام</a>
 <a href="https://www.facebook.com/share/r/1Fidb8YLFv/" target="_blank" rel="noreferrer"><Facebook size={17}/> فيسبوك</a>
 </div></div><a className="aboutLink" href="#shop" onClick={reset}>تصفح المنتجات <ArrowLeft size={17}/></a></section>
 </main>
 <footer className="marketFooter"><div className="shell footerInner"><div><Brand/><p>احتياجاتك اليومية في مكان واحد.</p></div><div><b>روابط سريعة</b><a href="#categories">الأقسام الرئيسية</a><a href="#shop" onClick={reset}>المنتجات</a></div><div><b>التواصل</b>{cat.whatsapp&&<a href={'https://wa.me/'+cat.whatsapp.replace(/\D/g,'')} target="_blank" rel="noreferrer">واتساب</a>}</div></div><div className="shell footerEnd">اسواق ابو الحسن</div></footer>
 </>;
}

