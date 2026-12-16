import { getCsrfToken } from "@/lib/csrf";
export type AgentConfig={enabled:boolean;mcpUrl:string|null;scopes:string[]};
export type Connection={id:string;name:string;client_id:string;scopes:string[];created_at:string;activated_at:string|null;last_used_at:string|null;revoked_at:string|null};
export type Consent={id:string;clientName:string;redirectHost:string;requestedScopes:string[];clientVerified:boolean};
export type Audit={request_id:string;tool_name:string;phase:string;entity_id:number|null;changed_fields:string[];created_at:string};
export class AgentApiError extends Error {constructor(message:string,readonly status:number){super(message);}}
export async function agentApi<T>(path:string,options:{method?:string;body?:unknown;signal?:AbortSignal}={}):Promise<T> {
  const base=process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/,"")??"http://localhost:4000";
  const method=options.method??"GET";
  const headers:Record<string,string>={"Content-Type":"application/json"};
  if(method!=="GET"){const csrf=getCsrfToken();if(csrf)headers["x-csrf-token"]=csrf;}
  const response=await fetch(`${base}/api/v1/admin/agents${path}`,{method,headers,credentials:"include",cache:"no-store",signal:options.signal,
    body:options.body===undefined?undefined:JSON.stringify(options.body)});
  const result=await response.json();
  if(!response.ok||!result.ok)throw new AgentApiError(result.message??"Permintaan gagal. Silakan coba lagi.",response.status);
  return result as T;
}
