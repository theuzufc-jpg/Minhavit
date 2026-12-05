import {redirect} from "next/navigation";
import {currentUser} from "@/lib/supabase-server";
import {adminDb} from "@/lib/admin";
import {pickStore} from "@/lib/curStore";
import {memberRows} from "@/lib/app/staff";
import AccessChoice from "@/components/AccessChoice";

export const metadata={title:"Escolha seu acesso | MINHAVIT",robots:{index:false,follow:false}};
export const dynamic="force-dynamic";
export default async function Acesso({searchParams}:{searchParams:Promise<{funcionario?:string;escolher?:string}>}) {
  const p=await searchParams;
  const user=await currentUser();
  if(!user) redirect("/entrar"+(p.funcionario?"?next=/equipe":""));
  if(!p.funcionario&&!p.escolher) {
    const db=adminDb();
    const {row}=await pickStore(db,user.id,"id");
    if(row) redirect("/painel");
    // New account still gets the correct choice if the team service is temporarily unavailable.
    const membership=await memberRows(user,db).catch(()=>null);
    if(membership?.length) redirect("/equipe");
  }
  return <AccessChoice employee={!!p.funcionario}/>;
}
