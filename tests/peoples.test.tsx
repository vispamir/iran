import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import sharp from 'sharp';
import { communities } from '../src/data/peoples/groups';

test('atlas preserves all thirteen requested identities and resolves every transparent couple portrait',async()=>{
 assert.deepEqual(communities.map(c=>c.native),['لر','کرد','آذری','بلوچ','مازنی','گیلکی','فارس','بختیاری','عرب','لک','ترکمن','هرمزی','خراسانی']);
 assert.equal(new Set(communities.map(c=>c.id)).size,13);
 for(const c of communities){
  assert.equal(new URL(c.source).protocol,'https:');
  const version = ['lur', 'azeri'].includes(c.id) ? 'v4' : ['mazani', 'bakhtiari', 'lak', 'khorasani', 'gilaki'].includes(c.id) ? 'v3' : 'v2';
  assert.equal(c.portrait,`/images/peoples/${c.id}-couple-${version}.webp`);
  const image=readFileSync(new URL(`../public${c.portrait}`,import.meta.url));
  const metadata=await sharp(image).metadata();
  assert.equal(metadata.hasAlpha,true,`${c.id}: missing transparency`);
  assert.equal(metadata.width,1024);
  assert.equal(metadata.height,1536);
  const {data,info}=await sharp(image).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  let transparent=0,solid=0;
  for(let i=3;i<data.length;i+=info.channels){if(data[i]<5)transparent++;if(data[i]>240)solid++;}
  const pixels=info.width*info.height;
  assert.ok(transparent/pixels>.12,`${c.id}: opaque backdrop`);
  assert.ok(solid/pixels>.2,`${c.id}: missing or translucent subjects`);
  for(const [x,y] of [[0,0],[info.width-1,0],[0,info.height-1],[info.width-1,info.height-1]]){
   assert.ok(data[(y*info.width+x)*info.channels+3]<5,`${c.id}: corner is not transparent`);
  }
  assert.ok(c.areas.length>0);
  for(const [x,y,rx,ry] of c.areas){assert.ok(x>65&&x<615&&y>60&&y<520&&rx>0&&ry>0,`Invalid map area for ${c.id}`);}
 }
});

test('regional and overlapping identities are explicitly explained',()=>{
 for(const id of ['hormozgan','khorasani'])assert.match(communities.find(c=>c.id===id)!.detail,/regional/);
 assert.match(communities.find(c=>c.id==='bakhtiari')!.detail,/wider Lur/);
 assert.match(communities.find(c=>c.id==='lak')!.detail,/self-identification/);
});
