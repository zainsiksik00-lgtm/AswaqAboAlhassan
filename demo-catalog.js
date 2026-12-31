import {existsSync} from 'node:fs';
const samples=[
 ['مواد تموين','grocery',[
  ['أرز بسمتي','/photos/grocery.jpg',18,35],['معكرونة قصيرة','/demo/pasta.jpg',8,28],['زيت زيتون','/demo/oil.jpg',42,20]]],
 ['تسالي','snack',[
  ['لوز محمص','/photos/snack.jpg',24,30],['كيك شوكولاتة','/demo/chocolate.jpg',12,18],['رقائق بطاطا','/demo/chips.jpg',6,40]]],
 ['مشروبات باردة','drink',[
  ['عصير برتقال','/photos/drink.jpg',10,25],['مشروب غازي','/demo/soda.jpg',5,36],['مياه معدنية','/demo/water.jpg',3,40]]],
 ['مجمدات ولحوم','meat',[
  ['تشكيلة لحوم','/photos/meat.jpg',65,16],['شرائح لحم بقري','/demo/steak.jpg',58,20],['صدر دجاج','/demo/chicken.jpg',29,22]]],
 ['خضار وفواكة','produce',[
  ['فواكه مشكلة','/photos/produce.jpg',15,25],['موز طازج','/demo/banana.jpg',9,32],['طماطم طازجة','/demo/tomato.jpg',7,35]]],
 ['بهارات وبقوليات','spice',[
  ['بهارات مشكلة','/photos/spice.jpg',12,30],['حمص حب','/demo/beans.jpg',10,28],['خلطة بهارات ملونة','/demo/spices.jpg',14,24]]],
 ['عطور','perfume',[
  ['عطر نسائي','/photos/perfume.jpg',85,15],['عطر رجالي','/demo/men-perfume.jpg',95,12],['عطر بطابع وردي','/demo/rose.jpg',79,14]]],
 ['منظفات','cleaning',[
  ['منظف متعدد الاستخدامات','/photos/temp-cleaning-alt.jpg',14,30],['صابون طبيعي','/demo/soap.jpg',9,28],['تشكيلة منظفات منزلية','/demo/cleaner.jpg',22,18]]],
 ['كوزمتكس','cosmetics',[
  ['غسول للعناية الشخصية','/photos/cosmetics.jpg',28,20],['كريم عناية بالبشرة','/demo/serum.jpg',32,18],['أحمر شفاه','/demo/lipstick.jpg',25,16]]],
 ['مشروبات ساخنة','coffee',[
  ['قهوة بالحليب','/photos/coffee.jpg',16,25],['شاي بالحليب','/demo/tea.jpg',11,24],['حبوب قهوة محمصة','/demo/beans-coffee.jpg',23,22]]]
];
export function seedDemoCatalog({list,put,db,categories}){
 if(list('meta').some(m=>m.id==='demo-catalog-v2'))return;
 db.exec('BEGIN');
 try{
  let cats=categories(),existing=list('products'),stamp=Date.now();
  samples.forEach(([name,art,items],i)=>{
   let c=cats.find(c=>c.name===name&&c.main!==false);if(!c)return;
   items.forEach(([title,image,price,stock],j)=>{
    let id='demo-v2-'+(i+1)+'-'+(j+1);if(existing.some(p=>p.id===id))return;
    if(!existsSync('public'+image)&&!existsSync('dist'+image))image='/photos/'+art+'.jpg';
    put('products',{id,name:title,category:c.id,price,stock,art,image,featured:j===0,createdAt:stamp+(30-i*3-j),description:'صنف تجريبي قابل لتعديل الاسم والسعر والمخزون والصورة من لوحة الإدارة.'});
   });
  });
  put('meta',{id:'demo-catalog-v2'});db.exec('COMMIT');
 }catch(e){db.exec('ROLLBACK');throw e}
}

