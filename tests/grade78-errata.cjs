// Apply only the two approved text corrections when comparing historical banks.
module.exports=function correctedArchive(pack){
 if(![7,8].includes(pack.grade))return pack;
 return JSON.parse(JSON.stringify(pack)
  .replaceAll('−2·(−i) положительно','произведение −2 и отрицательного числа положительно')
  .replace(/AO=OC=(\d+), BO=OD=3\. AB=7\./g,(_,n)=>
   'AO=OC='+n+', BO=OD='+(Number(n)<6?5:6)+'. AB=7.'));
};
