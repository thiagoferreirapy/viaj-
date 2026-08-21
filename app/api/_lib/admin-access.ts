export type AdminAccessUser={role:string}|null;

export function adminAccessError(user:AdminAccessUser){
  if(!user)return{status:401,error:"Faça login para acessar o painel."} as const;
  if(user.role!=="admin")return{status:403,error:"Acesso restrito a administradores."} as const;
  return null;
}

export function adminAccessResponse(user:AdminAccessUser){
  const denied=adminAccessError(user);
  return denied?Response.json({error:denied.error},{status:denied.status,headers:{"Cache-Control":"no-store"}}):null;
}
