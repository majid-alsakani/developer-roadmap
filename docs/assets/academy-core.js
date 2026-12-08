/* Educational first-order capacity estimates. No production guarantees. */
(function(root){const makeAcademyCore=function makeAcademyCore(){
 const limits={requests:[1,100000000],peak:[1,100],capacity:[1,100000],utilization:[10,100],writePercent:[0,100],recordKiB:[1,1024],retention:[1,3650],copies:[1,5]};
 function calculate(values){
  const v={};for(const [k,[min,max]] of Object.entries(limits)){const x=values?.[k];if(typeof x!=="number"||!Number.isFinite(x)||!Number.isInteger(x)||x<min||x>max)return null;v[k]=x}
  const avgRps=v.requests/86400,peakRps=avgRps*v.peak,effectiveRps=v.capacity*v.utilization/100;
  const instances=Math.ceil(peakRps/effectiveRps),writesPerDay=v.requests*v.writePercent/100;
  const dailyGiB=writesPerDay*v.recordKiB/1048576,retainedGiB=dailyGiB*v.retention*v.copies;
  return {avgRps,peakRps,effectiveRps,instances,redundantInstances:instances+1,writesPerDay,dailyGiB,retainedGiB};
 }
 const presets={orders:{requests:864000,peak:5,capacity:100,utilization:70,writePercent:20,recordKiB:2,retention:30,copies:2},catalog:{requests:4320000,peak:8,capacity:250,utilization:70,writePercent:2,recordKiB:4,retention:90,copies:2},events:{requests:8640000,peak:4,capacity:400,utilization:60,writePercent:100,recordKiB:1,retention:7,copies:3}};
 return {limits,calculate,presets};
};const api=makeAcademyCore();if(typeof module==='object'&&module.exports)module.exports=api;else root.RoadmapAcademyCore=api;})(typeof globalThis==='object'?globalThis:this);
