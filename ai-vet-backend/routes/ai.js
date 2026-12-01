import { Router } from "express";
import auth from "../middleware/auth.js";
const router=Router(); router.use(auth);

const providers = {
  openai: { key: "OPENAI_API_KEY", base: "https://api.openai.com/v1", defaultModel: "gpt-4o-mini" },
  nvidia: { key: "NVIDIA_API_KEY", base: "https://integrate.api.nvidia.com/v1", defaultModel: "meta/llama-3.1-8b-instruct" },
  openrouter: { key: "OPENROUTER_API_KEY", base: "https://openrouter.ai/api/v1", defaultModel: "openai/gpt-4o-mini" }
};
router.get("/models", async(req,res)=>{
  const provider=providers[req.query.provider];
  if(!provider)return res.status(400).json({message:"Provider must be openai, nvidia or openrouter."});
  const key=process.env[provider.key];
  if(!key)return res.status(400).json({message:`${provider.key} is not configured on the server.`});
  try{
    const response=await fetch(`${provider.base}/models`,{headers:{Authorization:`Bearer ${key}`}});
    const data=await response.json();
    if(!response.ok)return res.status(response.status).json({message:data.error?.message||"Could not load models."});
    const models=(data.data||[]).map(m=>({id:m.id,name:m.name||m.id})).sort((a,b)=>a.id.localeCompare(b.id));
    res.json({provider:req.query.provider,models});
  }catch(e){res.status(502).json({message:"Model service unavailable."});}
});
router.post("/chat",async(req,res)=>{
  const {provider="openrouter",model,message,history=[]}=req.body;
  const config=providers[provider];
  if(!config)return res.status(400).json({message:"Unsupported AI provider."});
  const key=process.env[config.key];
  if(!key)return res.status(400).json({message:`Add ${config.key} to backend .env first.`});
  if(!message?.trim())return res.status(400).json({message:"Message is required."});
  try{
    const messages=[
      {role:"system",content:"You are AI Vet, a helpful pet-care assistant. Reply in the same language as the user. If the user asks in Hindi, reply in Hindi. If the user asks in Hinglish, reply in Hinglish. Give general educational information only. Do not diagnose or prescribe medication. For emergencies, advise contacting a veterinarian immediately."
},
      ...history.filter(m=>["user","assistant"].includes(m.role)).slice(-10),
      {role:"user",content:message}
    ];
    const response=await fetch(`${config.base}/chat/completions`,{
      method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${key}`},
      body:JSON.stringify({model:model||config.defaultModel,messages,temperature:0.4,max_tokens:700})
    });
    const data=await response.json();
    if(!response.ok)return res.status(response.status).json({message:data.error?.message||"AI provider request failed."});
    res.json({reply:data.choices?.[0]?.message?.content||"No response received.",provider,model:model||config.defaultModel});
  }catch(e){res.status(502).json({message:"AI provider is unavailable. Please try again."});}
});
export default router;
