import {createClient} from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm";
import {SUPABASE_URL as u,SUPABASE_ANON_KEY as k} from "./config.js";
export const db=createClient(u,k);
export const LOGO="https://cdn.discordapp.com/icons/1585217923109232652/fac1b49142599ca7cd8b22601b808742.webp?size=3072";
export const esc=s=>String(s??"").replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
export const url=s=>/^https:\/\//i.test(s||"")?esc(s):"";
export const run=async q=>{const {data,error}=await q;if(error)throw error;return data};
