const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const script=fs.readFileSync(path.join(__dirname,"../public/app/marketing.js"),"utf8");
function fixture() {
 const testSource=script.slice(script.indexOf("  function mk"),script.indexOf("  Object.keys(HERO)"))+
  script.slice(script.indexOf("  function reviewTarget("),script.indexOf("  function reviewDetails("));
 const c=vm.createContext({URL,esc:s=>String(s).replace(/[&<>"]/g,"_")});
 vm.runInContext(testSource,c);
 return marketing=>c.social({marketing});
}
const direct="https://search.google.com/local/writereview?placeid=ChIJ000000000000";
const normal="https://www.google.com/maps/search/?api=1&query=cafe&query_place_id=ChIJ000000000000";
test("normal Maps links and pending requests render no Google review button or stars",()=>{
 const social=fixture();
 for(const m of [{mapsUrl:normal},{mapsUrl:direct},{mapsUrl:normal,reviewUrl:normal},{mapsUrl:normal,reviewRequest:{status:"enviado",reviewUrl:direct}},{mapsUrl:normal,google:{reviewUrl:direct,rating:4.8,count:12}},{reviewUrl:"https://search.google.com/local/writereview"},{reviewUrl:"https://g.page/r/Whatever"},{reviewUrl:"https://search.google.com.evil.test/local/writereview?placeid=ChIJ000000000000"}]) {
  const html=social({...m,instagram:"cafedeteste"});
  assert.match(html,/Instagram/);assert.doesNotMatch(html,/Avalie no Google|mk-rating|mk-google/);
 }
});
test("saved direct link renders the button; stars require real metadata bound to the same link",()=>{
 const social=fixture(),prefix={reviewUrl:direct};
 assert.match(social(prefix),/Avalie no Google/);
 assert.doesNotMatch(social(prefix),/mk-rating/);
 assert.doesNotMatch(social({...prefix,google:{reviewUrl:"https://g.page/r/AbCdEf123/review",rating:5,count:99}}),/mk-rating/);
 const html=social({...prefix,google:{reviewUrl:direct,rating:4.8,count:12}});
 assert.match(html,/Avalie no Google/);assert.match(html,/4,8 · 12 avaliações/);
 assert.match(social({reviewUrl:"https://g.page/r/FakeForTest/review"}),/Avalie no Google/);
});
