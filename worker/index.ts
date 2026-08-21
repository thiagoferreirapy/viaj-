/** Cloudflare Worker entry point for the vinext-starter template. */
import { handleImageOptimization, DEFAULT_DEVICE_SIZES, DEFAULT_IMAGE_SIZES } from "vinext/server/image-optimization";
import handler from "vinext/server/app-router-entry";

interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
  IMAGES: {
    input(stream: ReadableStream): {
      transform(options: Record<string, unknown>): {
        output(options: { format: string; quality: number }): Promise<{ response(): Response }>;
      };
    };
  };
}

const securityHeaders={"X-Content-Type-Options":"nosniff","X-Frame-Options":"DENY","Referrer-Policy":"strict-origin-when-cross-origin","Permissions-Policy":"camera=(), microphone=(), geolocation=()","Cross-Origin-Opener-Policy":"same-origin"};

interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
  passThroughOnException(): void;
}

// Image security config. SVG sources with .svg extension auto-skip the
// optimization endpoint on the client side (served directly, no proxy).
// To route SVGs through the optimizer (with security headers), set
// dangerouslyAllowSVG: true in next.config.js and uncomment below:
// const imageConfig: ImageConfig = { dangerouslyAllowSVG: true };

const worker = {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/_vinext/image") {
      const allowedWidths = [...DEFAULT_DEVICE_SIZES, ...DEFAULT_IMAGE_SIZES];
      return handleImageOptimization(request, {
        fetchAsset: (path) => env.ASSETS.fetch(new Request(new URL(path, request.url))),
        transformImage: async (body, { width, format, quality }) => {
          const result = await env.IMAGES.input(body).transform(width > 0 ? { width } : {}).output({ format, quality });
          return result.response();
        },
      }, allowedWidths);
    }

    const response=await handler.fetch(request, env, ctx);const secured=new Response(response.body,response);for(const [name,value] of Object.entries(securityHeaders))secured.headers.set(name,value);if(new URL(request.url).protocol==="https:")secured.headers.set("Strict-Transport-Security","max-age=31536000; includeSubDomains");return secured;
  },
  async scheduled(_controller:ScheduledController,env:Env,ctx:ExecutionContext){ctx.waitUntil((async()=>{const now=new Date().toISOString();const expired=await env.DB.prepare("SELECT code FROM bookings WHERE status = 'pending' AND expires_at IS NOT NULL AND expires_at < ?").bind(now).all<{code:string}>();const statements=expired.results.flatMap(item=>[env.DB.prepare("DELETE FROM trip_seats WHERE booking_code = ?").bind(item.code),env.DB.prepare("UPDATE bookings SET payment_status = 'failed', status = 'cancelled', updated_at = ? WHERE code = ?").bind(now,item.code)]);statements.push(env.DB.prepare("DELETE FROM auth_tokens WHERE expires_at < ? OR used_at IS NOT NULL").bind(now),env.DB.prepare("DELETE FROM sessions WHERE expires_at < ?").bind(now),env.DB.prepare("DELETE FROM login_attempts WHERE updated_at < ?").bind(new Date(Date.now()-24*60*60*1000).toISOString()));await env.DB.batch(statements)})())},
};

export default worker;
