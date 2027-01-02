import {test,expect} from '@playwright/test';
const key='fg-order-v1';
for(const [oldVersion,prefix,oldSha] of [['1.4.0','previous-','0a273abbe2641e13684d4d59622b921af25938c3'],['2.0.1','phase1-previous-','e483ad119681179217510d06eb077915f3ec9091']])test('actual v'+oldVersion+' production upgrade preserves forecasts, custom yields, counts, completed orders and appearance',async({page,context,browserName,request})=>{
 const root='https://localhost:4174/'+prefix+browserName+'/';await page.goto(root);
 await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
 await expect(page.locator('#buildCommit')).toHaveAttribute('title',oldSha);
 await page.evaluate(()=>{
  state.order='2026-12-15';state.mode='tue';state.counts=Object.fromEntries(state.products.map(([n])=>[n,{0:'0'}]));state.final={'Hamburger Buns':'3','Hot Dog Buns':'1'};for(const d of range(state.order,schedule().e))state.forecasts[d]={sales:'10000'};state.products[7][2]=5000;state.counts.Cheese[1]='3';save();go('Summary');
 });
 await page.getByRole('button',{name:'Save completed order',exact:true}).click();
 await page.locator('#themeToggle').click();
 const before=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);expect(before.history).toHaveLength(1);
 expect((await request.post(root+'__upgrade',{ignoreHTTPSErrors:true})).ok()).toBe(true);
 await page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update()});
 await page.getByRole('button',{name:'Update now',exact:true}).click({timeout:15000});
 await expect(page.locator('#buildCommit')).toHaveAttribute('title','b'.repeat(40));
 const expectedProducts=before.products.map(row=>({
   'Hamburger Buns':['Hamburger Buns','box',1842,[['Bags',184.2],['Racks',921]],true],
   Pickles:['Pickles','case',9741,[['Jars',2435.25]],false],
   Potatoes:['Potatoes','bag',767,[['Bags',767]],false],
   'Ground Beef':['Ground Beef','case',710,[['Cases',710]],false],
   Tomatoes:['Tomatoes','case',7981,[['Cases',7981]],false]
 }[row[0]]??row));
 expect(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)).toEqual({...before,products:expectedProducts,yieldRevision:1});
 await expect(page.locator('body')).toHaveClass(/dark/);
 await page.locator('#bottomNav').getByRole('button',{name:'Order History',exact:true}).click();
 await expect(page.locator('.record')).toHaveCount(1);
 await expect.poll(()=>page.evaluate(k=>caches.has(k),'fg-order-v'+oldVersion+'-'+oldSha)).toBe(false);
 await context.setOffline(true);await page.reload();await expect(page.locator('#buildCommit')).toHaveAttribute('title','b'.repeat(40));await context.setOffline(false);
});
