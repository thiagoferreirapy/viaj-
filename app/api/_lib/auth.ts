import { eq } from "drizzle-orm";
import { getDb } from "../../../db";
import { sessions, users } from "../../../db/schema";

const COOKIE="viajo_session";
const encoder=new TextEncoder();
const hex=(bytes:Uint8Array)=>Array.from(bytes).map(value=>value.toString(16).padStart(2,"0")).join("");
const randomHex=(size:number)=>{const bytes=new Uint8Array(size);crypto.getRandomValues(bytes);return hex(bytes)};
export const normalizeEmail=(value:string)=>value.trim().toLowerCase();
export const digits=(value:string)=>value.replace(/\D/g,"");
async function sha256(value:string){return hex(new Uint8Array(await crypto.subtle.digest("SHA-256",encoder.encode(value))))}
export async function makePassword(password:string,salt=randomHex(16)){const material=await crypto.subtle.importKey("raw",encoder.encode(password),"PBKDF2",false,["deriveBits"]);const bits=await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:encoder.encode(salt),iterations:120000},material,256);return{salt,hash:hex(new Uint8Array(bits))}}
export async function verifyPassword(password:string,salt:string,expected:string){return (await makePassword(password,salt)).hash===expected}
function cookieValue(request:Request){const raw=request.headers.get("cookie")||"";return raw.split(";").map(item=>item.trim().split("=")).find(([key])=>key===COOKIE)?.[1]||""}
export async function currentUser(request:Request){const token=cookieValue(request);if(!token)return null;const tokenHash=await sha256(token);const db=getDb();const rows=await db.select({id:users.id,name:users.name,cpf:users.cpf,birthDate:users.birthDate,email:users.email,phone:users.phone,role:users.role,createdAt:users.createdAt,expiresAt:sessions.expiresAt}).from(sessions).innerJoin(users,eq(sessions.userId,users.id)).where(eq(sessions.tokenHash,tokenHash)).limit(1);const user=rows[0];if(!user||user.expiresAt<new Date().toISOString())return null;return user}
export async function createSession(userId:string){const token=randomHex(32);const tokenHash=await sha256(token);const now=new Date();const expires=new Date(now.getTime()+1000*60*60*24*30);await getDb().insert(sessions).values({tokenHash,userId,createdAt:now.toISOString(),expiresAt:expires.toISOString()});return`${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000`}
export async function destroySession(request:Request){const token=cookieValue(request);if(token)await getDb().delete(sessions).where(eq(sessions.tokenHash,await sha256(token)));return`${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`}
export function publicUser(user:{id:string;name:string;cpf:string;birthDate:string;email:string;phone:string;role:string;createdAt:string}){return{id:user.id,name:user.name,cpf:user.cpf,birthDate:user.birthDate,email:user.email,phone:user.phone,role:user.role,createdAt:user.createdAt}}
