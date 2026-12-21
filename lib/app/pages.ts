// Callers supply a stable order and a fresh query per page.
export async function pages(build:()=>any) {
 const rows:any[]=[];
 for(let offset=0;;offset+=250){
  const {data,error}=await build().range(offset,offset+249);
  if(error) throw error;
  rows.push(...data);
  if(data.length<250) return rows;
 }
}
