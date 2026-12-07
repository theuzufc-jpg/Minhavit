import test from "node:test";
import assert from "node:assert/strict";
import { directReviewLink } from "../lib/app/reviewLinks.ts";

test("aceita e normaliza os links oficiais de avaliação direta",()=>{
 const direct="https://search.google.com/local/writereview?placeid=ChIJ000000000000";
 assert.equal(directReviewLink(direct+"&utm_source=test"),direct);
 assert.equal(directReviewLink("https://g.page/r/AABBCCDmz/review/?x=1"),"https://g.page/r/AABBCCDmz/review");
});
test("não publica página genérica, redirecionamentos ou domínios parecidos",()=>{
 for(const invalid of ["https://maps.app.goo.gl/Example","https://g.page/r/AABBCCDmz","https://search.google.com.evil.test/local/writereview?placeid=ChIJ000000000000","https://evil-user@search.google.com/local/writereview?placeid=ChIJ000000000000","http://g.page/r/AABBCCDmz/review","https://search.google.com/local/writereview?placeid=0","javascript:alert(1)"])assert.equal(directReviewLink(invalid),null);
});
