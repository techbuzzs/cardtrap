import {amount,metric} from "./types";
import type {Model} from "./types";
import {trackEvent} from "./lib/track";
function simulate(balance:number,rate:number,gst:number,payment:(balance:number)=>number){
 let owed=balance,total=0,interestTax=0;
 const points=[owed];let stagnant=false;
 for(let i=0;i<1200&&owed>0;i++){
  const interest=Math.round(owed*rate),tax=Math.round(interest*gst),paymentAmount=Math.min(owed+interest+tax,payment(owed+interest+tax));
  interestTax+=interest+tax;total+=paymentAmount;const next=owed+interest+tax-paymentAmount;
  if(next>=owed){stagnant=true;break;}
  owed=next;points.push(owed);
 }
 return {months:points.length-1,interestTax,total,paid:owed===0,points,stagnant};
}
function saveCard(rows:string[][],savings:string){
 const canvas=document.createElement("canvas");canvas.width=1170;canvas.height=520;const ctx=canvas.getContext("2d");if(!ctx)return;
 const theme=getComputedStyle(document.documentElement),pick=(key:string)=>theme.getPropertyValue(key).trim();
 ctx.fillStyle=pick("--bg-canvas");ctx.fillRect(0,0,1170,520);ctx.fillStyle=pick("--accent");ctx.fillRect(0,0,1170,14);
 ctx.fillStyle=pick("--text-primary");ctx.font="bold 45px system-ui";ctx.fillText("Credit card payoff comparison",56,95,1058);
 ctx.font="28px system-ui";rows.forEach((row,i)=>ctx.fillText(row.join(" · "),56,180+i*71,1058));
 ctx.font="bold 34px system-ui";ctx.fillText("Modeled interest and tax savings: "+savings,56,366,1058);
 ctx.font="23px system-ui";ctx.fillText(location.hostname,56,452);
 canvas.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="card-payoff-comparison.png";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);trackEvent("share");trackEvent("activate");});
}
const INR=(paise:number)=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR"}).format(paise/100);
export const model:Model={initial:{balance:"120000",rate:"3.5",minimum:"5",floor:"200",gst:"true",fixed:"10000"},
 fields:[{key:"balance",label:"Outstanding balance (INR)",kind:"number"},{key:"rate",label:"Monthly interest (%)",kind:"number"},{key:"minimum",label:"Minimum due (% of statement balance)",kind:"number"},{key:"floor",label:"Minimum payment floor (INR)",kind:"number"},{key:"gst",label:"Model 18% GST on interest",kind:"check"},{key:"fixed",label:"Fixed monthly payment (INR)",kind:"number"}],
 run(v){
  const balance=Math.round(amount(v.balance,.01,1e8)*100),mo=amount(v.rate,0,25)/100,gst=v.gst==="true"?.18:0,min=amount(v.minimum,0,100)/100,floor=Math.round(amount(v.floor,.01,1e8)*100),fixed=Math.round(amount(v.fixed,.01,1e8)*100);
  const a=simulate(balance,mo,gst,b=>Math.max(floor,Math.round(b*min)));
  const b=simulate(balance,mo,gst,()=>fixed),savings=a.paid&&b.paid?INR(a.interestTax-b.interestTax):"—";
  const span=Math.max(a.months,b.months,1),path=(points:number[])=>points.map((n,i)=>(i?"L":"M")+(25+530*i/span)+" "+(185-150*n/balance)).join(" ");
  const rows=[["Minimum due",a.paid?String(a.months):"No payoff in model",a.paid?INR(a.interestTax):"—",a.paid?INR(a.total):"—"],["Fixed payment",b.paid?String(b.months):"No payoff in model",b.paid?INR(b.interestTax):"—",b.paid?INR(b.total):"—"]];
  return {metrics:[metric("Nominal APR",(mo*1200).toFixed(2)+"%"),metric("Interest + tax savings",savings)],table:{headers:["Method","Months","Interest + GST","Total paid"],rows},
   view:<><svg className="bench-chart" viewBox="0 0 580 210" role="img" aria-label="Card balance over time. Minimum due is solid and fixed payments are dashed."><path d="M25 25V185H555" stroke="var(--border)" fill="none"/><path d={path(a.points)} stroke="var(--accent)" strokeWidth="3" fill="none"/><path d={path(b.points)} stroke="var(--text-primary)" strokeWidth="2" strokeDasharray="6 4" fill="none"/><text x="28" y="205" fill="var(--text-muted)" fontSize="12">0 months</text><text x="490" y="205" fill="var(--text-muted)" fontSize="12">{span} months</text></svg><button type="button" className="button-outline" onClick={()=>saveCard(rows,savings)}>Download savings card PNG</button></>,
   text:"Credit card payoff estimate\n"+rows.map(r=>r.join(" · ")).join("\n")+"\nModeled savings: "+savings,copyLabel:"Copy payoff comparison",
   caption:"The model applies monthly interest and optional GST before each payment and excludes new purchases, fees, grace periods, and issuer-specific rules."};
 }
};
