const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const sql=fs.readFileSync(path.join(root,'supabase/migrations/20270101_02_public_reviews.sql'),'utf8');
const script=fs.readFileSync(path.join(root,'shifotop/Shifotop/assets/shifo-directory.js'),'utf8');
const page=fs.readFileSync(path.join(root,'shifotop/Shifotop/index.html'),'utf8');

test('RLS: publicly published reviews readable without author auth IDs',()=>{
 assert.match(sql,/create table if not exists public\.shifotop_public_reviews/i);
 assert.match(sql,/alter table public\.shifotop_public_reviews enable row level security/i);
 assert.match(sql,/for select to anon,authenticated[\s\S]*moderation_status='published'/i);
 assert.match(sql,/grant select \(id,category,item_id,author,body,rating,created_at\)/i);
 assert.doesNotMatch(sql,/grant select \([^;]*author_user_id/i);
 assert.match(sql,/grant insert \(category,item_id,author,body,rating\)[\s\S]*to authenticated/i);
 assert.match(sql,/for insert to authenticated[\s\S]*author_user_id=\(select auth\.uid\(\)\)/i);
 assert.match(sql,/auth\.jwt\(\)/);
 assert.match(sql,/unique \(author_user_id,category,item_id\)/i);
 assert.doesNotMatch(sql,/grant (?:all|update|delete) .*to (?:anon|authenticated)/i);
 assert.doesNotMatch(sql,/drop table|truncate table/i);
});
test('Client v2 is gated and existing users keep legacy history',()=>{
 assert.match(script,/window\.SHIFOTOP_REVIEWS_BACKEND==='v2'/);
 assert.match(script,/supabaseClient\.from\('shifotop_public_reviews'\)/);
 assert.match(script,/supabaseClient\.from\('reviews'\)/);
 assert.match(page,/const shifoReviewsV2=\(\)=>window\.SHIFOTOP_REVIEWS_BACKEND==='v2'/);
 assert.match(page,/shifoReviewsQuery\(\)\.insert/);
});
test('Two independently opened views see the same posted review in simulated public backend',async()=>{
 const rows=[];let user=null,signIns=0;
 const node=(options={})=>Object.assign({children:[],disabled:false,hidden:false,textContent:'',
   replaceChildren(){this.children=[]},append(...items){this.children.push(...items)},
   addEventListener(){},scrollTo(){}},options);
 const modal={classList:{contains:()=>false}};
 const client={
  auth:{async getUser(){return {data:{user}}}},
  from(name){
   assert.equal(name,'shifotop_public_reviews');
   let filters={},start=0,end=199,inserted;
   const q={
    select(){return this},eq(key,val){filters[key]=val;return this},order(){return this},
    range(a,b){start=a;end=b;return this},insert(value){inserted=value;return this},
    async abortSignal(){
      if(inserted){
        if(!user)return {error:{code:'42501',message:'auth required'}};
        if(rows.some(row=>row.user===user.id&&row.item_id===inserted.item_id&&row.category===inserted.category))
          return {error:{code:'23505',message:'duplicate'}};
        rows.push({...inserted,user:user.id,created_at:'2027-01-01T12:00:00Z',moderation_status:'published'});
        return {error:null};
      }
      const visible=rows.filter(row=>row.moderation_status==='published'
        &&row.item_id===filters.item_id&&row.category===filters.category);
      return {data:visible.slice(start,end+1),count:visible.length,error:null};
    }
   };
   return q;
  }
 };
 class Form {constructor(form){this.form=form}get(k){return this.form.fields[k]}}
 const ctx=vm.createContext({console,AbortSignal,FormData:Form,supabaseClient:client,
  currentLang:'uz',getLocalizedText:v=>v&&typeof v==='object'?v.uz:v,
  getLocalized:v=>v&&typeof v==='object'?v.uz:v,
  sampleData:{doctors:[],clinics:[],labs:[],pharmacies:[]},favorites:[],toggleFav(){},
  document:{getElementById:()=>modal,createElement:()=>node(),addEventListener(){}},
  window:{SHIFOTOP_REVIEWS_BACKEND:'v2',shifoAuthOpen(){signIns++}}
 });
 vm.runInContext(script,ctx);
 const data=vm.runInContext('ShifoDirectory',ctx);
 const doctor=data.doctors[0];
 const fields={author:'Verified account',body:'Friendly and helpful experience.',rating:'5'};
 const form={fields,reset(){this.resetDone=true}};
 function view(){
  const parts={form};
  const instance=node({isConnected:true,querySelector(sel){return parts[sel]??=node()}});
  data.mount({querySelector(){return instance}},doctor,'doctors');
  return {parts,submit:()=>form.onsubmit({preventDefault(){}})};
 }
 const initial=view();await Promise.resolve();
 assert.equal(rows.length,0);
 await initial.submit();assert.equal(signIns,1);assert.equal(rows.length,0);
 user={id:'accountA'};await initial.submit();
 assert.equal(rows.length,1);
 assert.equal(rows[0].item_id,doctor.id);
 user=null;
 const reader=view();await new Promise(resolve=>setImmediate(resolve));
 assert.match(reader.parts['.sd-score'].textContent,/5\.0 \/ 5 · 1/);
 assert.equal(reader.parts['.sd-posts'].children[0].children[1].textContent,fields.body);
 assert.equal(rows.length,1);
});
