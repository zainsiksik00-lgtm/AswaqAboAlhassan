import {seedDemoCatalog} from './demo-catalog.js';
export function initialize({db,list,put}){
const mainNames=['مواد تموين','تسالي','مشروبات باردة','مجمدات ولحوم','خضار وفواكة','بهارات وبقوليات','عطور','منظفات','كوزمتكس','مشروبات ساخنة'];
if(!list('meta').some(m=>m.id==='market-categories-v1')){
  db.exec('BEGIN');try{
    let old=list('categories');
    for(let i=0;i<mainNames.length;i++){
      let name=mainNames[i],existing=old.find(c=>c.name===name||(i===6&&c.name==='العطور'));
      put('categories',{...(existing||{id:'market-'+(i+1)}),name,main:true,position:i});
    }
    for(const c of old)if(!mainNames.includes(c.name)&&c.name!=='العطور')put('categories',{...c,main:false});
    put('meta',{id:'market-categories-v1'});db.exec('COMMIT');
  }catch(e){db.exec('ROLLBACK');throw e}
}
if(!list('meta').some(m=>m.id==='seed')){
  const samples=[['أرز بسمتي',18,1,'grocery'],['مكسرات مشكلة',24,2,'snack'],['عصير برتقال',8,3,'drink'],['دجاج مجمد',32,4,'meat'],['برتقال طازج',9,5,'produce'],['بهارات مشكلة',12,6,'spice'],['عطر شرقي',85,7,'perfume'],['منظف متعدد الاستخدامات',14,8,'cleaning'],['كريم عناية',28,9,'cosmetics'],['قهوة عربية',22,10,'coffee']];
  samples.forEach(([name,price,n,art],i)=>{let c=list('categories').find(c=>c.main&&c.position===n-1);put('products',{id:'sample-'+n,name,price,category:c.id,art,stock:12,description:'منتج تجريبي قابل للتعديل من لوحة الإدارة.',featured:i<3,createdAt:Date.now()+i})});
  put('meta',{id:'seed'});
}
const categories=()=>list('categories').sort((a,b)=>(Number(b.main!==false)-Number(a.main!==false))||((a.position??999)-(b.position??999)));

seedDemoCatalog({list,put,db,categories});

}
