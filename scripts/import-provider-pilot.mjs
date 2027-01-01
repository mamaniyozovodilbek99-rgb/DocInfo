#!/usr/bin/env node
/**
 * ShifoTop candidate importer.
 * Default behavior: validate only; no network and no DB writes.
 * Explicit staging-only --apply creates DRAFT records, never publishes.
 * Node.js >= 20. No dependency or secret in source code.
 */
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';

const file = process.argv.find(v=>v.endsWith('.json')) || 'data/provider-pilot-2027-01-01.json';
const input = readFileSync(resolve(file),'utf8');
const data = JSON.parse(input);
const assert = (ok,message)=>{if(!ok)throw Error('Invalid pilot: '+message)};
const https = u=>{try{return new URL(u).protocol==='https:'}catch{return false}};
const phone = p=>/^\+998\d{9}$/.test(p || '');
const key = k=>/^[a-z0-9-]+$/.test(k||'');

assert(data.status==='source_candidates_only','status must be candidates only');
for(const type of ['organizations','branches','doctors']){
  assert(Array.isArray(data[type]),'missing '+type);
  const keys = new Set();
  for (const row of data[type]){
    assert(key(row.source_key),'bad '+type+' source_key');
    assert(!keys.has(row.source_key),'duplicate '+type+' source_key: '+row.source_key);
    keys.add(row.source_key);
    assert(row.status==='draft','no imported record can be published');
    if(row.official_url) assert(https(row.official_url),'bad official_url');
    if(row.public_source_url) assert(https(row.public_source_url),'bad source');
    if(row.source_url) assert(https(row.source_url),'bad branch source');
    if(row.official_phone) assert(phone(row.official_phone),'bad org phone');
    if(row.public_phone) assert(phone(row.public_phone),'bad branch phone');
    assert(!row.photo_url && row.photo_rights_confirmed!==true,'photo cannot be imported without consent');
  }
}
const organizations=new Set(data.organizations.map(x=>x.source_key));
const branches=new Map(data.branches.map(x=>[x.source_key,x]));
for(const b of data.branches){
  assert(organizations.has(b.organization_source_key),'orphan branch');
  assert(b.region && b.district && b.full_address && b.street_address,'branch address incomplete');
}
for(const d of data.doctors){
  assert(branches.has(d.branch_source_key),'orphan doctor workplace');
  assert(branches.get(d.branch_source_key).organization_source_key===d.facility_source_key,'doctor facility mismatch');
  assert(d.full_name && d.primary_specialty && d.public_source_url,'doctor required field missing');
}
assert(Array.isArray(data.source_review_notes)&&data.source_review_notes.length>0,'no evidence notes');
const digest=createHash('sha256').update(input).digest('hex');
console.log('Pilot checked:',JSON.stringify({organizations:data.organizations.length,branches:data.branches.length,doctors:data.doctors.length,sha256:digest}));
if(!process.argv.includes('--apply')){
  console.log('DRY RUN. No database connection or write has been made.');
  process.exit(0);
}

assert(process.env.SHIFO_TARGET_KIND==='staging','SHIFO_TARGET_KIND must equal staging');
assert(process.env.SHIFO_ALLOW_STAGING_IMPORT==='yes','explicit staging acknowledgement required');
const base=process.env.SHIFO_SUPABASE_URL || '';
const apiKey=process.env.SHIFO_SUPABASE_ADMIN_KEY || '';
const expectedRef=process.env.SHIFO_EXPECTED_PROJECT_REF || '';
assert(/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(base),'Supabase URL format');
assert(expectedRef.length>=15 && new URL(base).hostname.split('.')[0]===expectedRef,'project ref mismatch');
assert(expectedRef!=='sdsdevmrkoczdjdxutwx','known production Supabase project is blocked');
assert(apiKey.length>=30,'server admin key missing');
const headers={
 apikey:apiKey,
 'content-type':'application/json',
 ...(apiKey.startsWith('sb_secret_')?{}:{authorization:'Bearer '+apiKey})
};
async function request(table,method='GET',params='',body){
 const response=await fetch(base+'/rest/v1/'+table+params,{
  method,headers:{...headers,...(method==='POST'?{'prefer':'return=representation'}:{})},
  ...(body?{body:JSON.stringify(body)}:{})
 });
 if(!response.ok)throw Error(table+' '+method+' HTTP '+response.status);
 return response.json();
}
async function ensure(table,row){
 const found=await request(table,'GET','?source_key=eq.'+encodeURIComponent(row.source_key)+'&select=id,status&limit=1');
 if(found.length){
   console.log('SKIP existing',table,row.source_key,found[0].status);
   return found[0].id;
 }
 const created=await request(table,'POST','',[row]);
 if(!Array.isArray(created)||created.length!==1)throw Error('Insert acknowledgement missing');
 console.log('CREATED draft',table,row.source_key);
 return created[0].id;
}
// Maps only explicitly supported public-safe fields. No image, secret or consent is fabricated.
const orgIds=new Map(),branchIds=new Map();
for(const o of data.organizations){
 const id=await ensure('st_provider_organizations',{
  source_key:o.source_key,kind:o.kind,name:o.name,official_url:o.official_url,
  official_phone:o.official_phone,registry_license_number:o.registry_license_number||null,status:'draft'
 });
 orgIds.set(o.source_key,id);
}
for(const b of data.branches){
 const id=await ensure('st_provider_branches',{
  source_key:b.source_key,organization_id:orgIds.get(b.organization_source_key),
  region:b.region,district:b.district,street_address:b.street_address,
  full_address:b.full_address,public_phone:b.public_phone,source_url:b.source_url,status:'draft'
 });
 branchIds.set(b.source_key,id);
}
for(const d of data.doctors){
 const id=await ensure('st_provider_doctors',{
  source_key:d.source_key,full_name:d.full_name,primary_specialty:d.primary_specialty,
  public_source_url:d.public_source_url,photo_url:null,
  photo_rights_confirmed:false,status:'draft'
 });
 // Unverified workplace is never visible under RLS until verified_at is set.
 const existing=await request('st_provider_workplaces','GET',
  '?doctor_id=eq.'+encodeURIComponent(id)+'&branch_id=eq.'+encodeURIComponent(branchIds.get(d.branch_source_key))+'&select=doctor_id&limit=1');
 if(!existing.length){
  await request('st_provider_workplaces','POST','',[{
   doctor_id:id,branch_id:branchIds.get(d.branch_source_key),active:false
  }]);
 }
}
console.log('Staging draft import completed; NO records published or verified.');