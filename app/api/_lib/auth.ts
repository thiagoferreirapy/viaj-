import { eq } from "drizzle-orm";
import { getDb, getRuntimeEnv } from "../../../db";
import { authTokens, loginAttempts, sessions, users } from "../../../db/schema";
import { adminAccessResponse } from "./admin-access";

const CUSTOMER_COOKIE="viajo_session";
const ADMIN_COOKIE="viajo_admin_session";
const encoder=new TextEncoder();
const hex=(bytes:Uint8Array)=>Array.from(bytes).map(value=>value.toString(16).padStart(2,"0")).join("");
const randomHex=(size:number)=>{const bytes=new Uint8Array(size);crypto.getRandomValues(bytes);return hex(bytes)};
export const normalizeEmail=(value:string)=>value.trim().toLowerCase();
export const digits=(value:string)=>value.replace(/\D/g,"");
export async function sha256(value:string){return hex(new Uint8Array(await crypto.subtle.digest("SHA-256",encoder.encode(value))))}
export async function makePassword(password:string,salt=randomHex(16)){const material=await crypto.subtle.importKey("raw",encoder.encode(password),"PBKDF2",false,["deriveBits"]);const bits=await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:encoder.encode(salt),iterations:120000},material,256);return{salt,hash:hex(new Uint8Array(bits))}}
export async function verifyPassword(password:string,salt:string,expected:string){return (await makePassword(password,salt)).hash===expected}
function cookieValue(request:Request,name:string){const raw=request.headers.get("cookie")||"";return raw.split(";").map(item=>item.trim().split("=")).find(([key])=>key===name)?.[1]||""}
async function userForCookie(request:Request,name:string){const token=cookieValue(request,name);if(!token)return null;const tokenHash=await sha256(token);const db=getDb();const rows=await db.select({id:users.id,name:users.name,cpf:users.cpf,birthDate:users.birthDate,email:users.email,phone:users.phone,role:users.role,emailVerifiedAt:users.emailVerifiedAt,asaasCustomerId:users.asaasCustomerId,createdAt:users.createdAt,expiresAt:sessions.expiresAt}).from(sessions).innerJoin(users,eq(sessions.userId,users.id)).where(eq(sessions.tokenHash,tokenHash)).limit(1);const user=rows[0];if(!user||user.expiresAt<new Date().toISOString())return null;return user}
export const currentUser=(request:Request)=>userForCookie(request,CUSTOMER_COOKIE);
export const currentAdmin=(request:Request)=>userForCookie(request,ADMIN_COOKIE);
export async function createSession(userId:string,kind:"customer"|"admin"="customer"){const token=randomHex(32);const tokenHash=await sha256(token);const now=new Date();const expires=new Date(now.getTime()+1000*60*60*24*30);await getDb().insert(sessions).values({tokenHash,userId,createdAt:now.toISOString(),expiresAt:expires.toISOString()});const secure=String(getRuntimeEnv().NODE_ENV||"")==="production"||String(getRuntimeEnv().ASAAS_ENVIRONMENT||"")==="production"?"; Secure":"";const name=kind==="admin"?ADMIN_COOKIE:CUSTOMER_COOKIE;return`${name}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=2592000${secure}`}
export async function destroySession(request:Request,kind:"customer"|"admin"="customer"){const name=kind==="admin"?ADMIN_COOKIE:CUSTOMER_COOKIE;const token=cookieValue(request,name);if(token)await getDb().delete(sessions).where(eq(sessions.tokenHash,await sha256(token)));return`${name}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0`}
export async function revokeUserSessions(userId:string){await getDb().delete(sessions).where(eq(sessions.userId,userId))}
export function publicUser(user:{id:string;name:string;cpf:string;birthDate:string;email:string;phone:string;role:string;createdAt:string}){return{id:user.id,name:user.name,cpf:user.cpf,birthDate:user.birthDate,email:user.email,phone:user.phone,role:user.role,createdAt:user.createdAt}}
export async function issueAuthToken(userId:string,type:"verify_email"|"reset_password",minutes:number){const token=randomHex(32);const now=new Date();await getDb().insert(authTokens).values({tokenHash:await sha256(token),userId,type,createdAt:now.toISOString(),expiresAt:new Date(now.getTime()+minutes*60000).toISOString()});return token}
export async function consumeAuthToken(token:string,type:"verify_email"|"reset_password"){const hash=await sha256(token);const [record]=await getDb().select().from(authTokens).where(eq(authTokens.tokenHash,hash)).limit(1);if(!record||record.type!==type||record.usedAt||record.expiresAt<new Date().toISOString())return null;await getDb().update(authTokens).set({usedAt:new Date().toISOString()}).where(eq(authTokens.tokenHash,hash));return record}
const attemptKey=async(request:Request,email:string,scope:string)=>sha256(`${scope}|${request.headers.get("cf-connecting-ip")||request.headers.get("x-forwarded-for")||"local"}|${normalizeEmail(email)}`);
export async function loginAllowed(request:Request,email:string,scope:string){const key=await attemptKey(request,email,scope);const [row]=await getDb().select().from(loginAttempts).where(eq(loginAttempts.key,key)).limit(1);return{key,allowed:!row?.blockedUntil||row.blockedUntil<=new Date().toISOString(),retryAt:row?.blockedUntil||null}}
export async function recordLoginFailure(key:string){const db=getDb();const now=new Date();const [row]=await db.select().from(loginAttempts).where(eq(loginAttempts.key,key)).limit(1);const windowExpired=!row||new Date(row.windowStartedAt).getTime()<now.getTime()-15*60000;const attempts=windowExpired?1:row.attempts+1;const value={key,attempts,windowStartedAt:windowExpired?now.toISOString():row.windowStartedAt,blockedUntil:attempts>=5?new Date(now.getTime()+15*60000).toISOString():null,updatedAt:now.toISOString()};await db.insert(loginAttempts).values(value).onConflictDoUpdate({target:loginAttempts.key,set:value})}
export async function clearLoginFailures(key:string){await getDb().delete(loginAttempts).where(eq(loginAttempts.key,key))}
export async function requireAdmin(request:Request){const user=await currentAdmin(request);const response=adminAccessResponse(user);return response?{response}:{user}}
