const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const {spawnSync}=require('node:child_process');
const root=path.join(__dirname,'..');
const input=path.join(root,'data/provider-pilot-2027-01-01.json');
const importer=path.join(root,'scripts/import-provider-pilot.mjs');
const migration=path.join(root,'supabase/migrations/20270101_01_verified_provider_directory.sql');
const run=(file,args=[])=>spawnSync(process.execPath,[importer,file,...args],{
 cwd:root,encoding:'utf8',env:{PATH:process.env.PATH,SHIFO_TARGET_KIND:'',SHIFO_ALLOW_STAGING_IMPORT:''}
});
test('pilot evidence is explicitly unpublished',()=>{
 const p=JSON.parse(fs.readFileSync(input,'utf8'));
 assert.equal(p.status,'source_candidates_only');
 assert.equal(p.organizations.length,3);
 assert.equal(p.branches.length,3);
 assert.equal(p.doctors.length,2);
 for(const kind of ['organizations','branches','doctors'])for(const row of p[kind])assert.equal(row.status,'draft');
 for(const d of p.doctors){assert.equal(d.photo_url,null);assert.equal(d.photo_rights_confirmed,false)}
 assert(p.source_review_notes.every(x=>x.source.startsWith('https://')));
});
test('importer defaults to read-only validation',()=>{
 const r=run(input);
 assert.equal(r.status,0,r.stderr);
 assert.match(r.stdout,/DRY RUN/);
 assert.match(r.stdout,/organizations":3/);
});
test('importer rejects publication and missing consent',()=>{
 const p=JSON.parse(fs.readFileSync(input,'utf8'));
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'shifotop-pilot-'));
 try{
  p.doctors[0].status='published';
  const file=path.join(dir,'invalid.json');fs.writeFileSync(file,JSON.stringify(p));
  const r=run(file);
  assert.notEqual(r.status,0);
  assert.match(r.stderr,/no imported record can be published/);
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
});
test('importer refuses apply without staging acknowledgment',()=>{
 const r=run(input,['--apply']);
 assert.notEqual(r.status,0);
 assert.match(r.stderr,/SHIFO_TARGET_KIND/);
});
test('migration has RLS and private provenance but no legacy modifications',()=>{
 const sql=fs.readFileSync(migration,'utf8');
 assert.match(sql,/create schema if not exists shifo_catalog_private;/);
 assert.match(sql,/security_invoker=true/);
 for(const table of [
  'st_provider_organizations','st_provider_branches','st_provider_doctors',
  'st_provider_workplaces','st_provider_social_links','st_provider_reviews'
 ])assert(sql.includes('alter table public.'+table+' enable row level security;'));
 assert.match(sql,/moderation_status='approved'/);
 assert.match(sql,/author_user_id=auth\.uid\(\)/);
 assert.doesNotMatch(sql,/drop table|truncate table|delete from public\.reviews/i);
});