// Ores Tech | Agent Services
export async function tender({notice,profile={},asOf=new Date().toISOString()}){
  let source='supplied'
  if(typeof notice!=='string'||!notice.trim()||notice.length>100000||!Number.isFinite(Date.parse(asOf))) throw Error()
  const checks=[]
  const deadlines=new Set()
  for(const [i,raw] of notice.split(/\r?\n/).entries()){
    const s=raw.trim().replace(/\*\*/g,'')
    const push=(field,status)=>checks.push({field,status,line:i+1,quote:raw})
    const date=s.match(/^(?:submission deadline|closing date|deadline):\s*(\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d)?Z)$/i)
    const words=['zero','one','two','three','four','five','six','seven','eight','nine','ten']
    const sentence=s.match(/^(?:bidders|applicants|suppliers) must (?:provide|supply|submit) at least (\d{1,6}|one|two|three|four|five|six|seven|eight|nine|ten) references?\.?$/i)
    const minimum=sentence?['','references',Number.isNaN(Number(sentence[1]))?words.indexOf(sentence[1].toLowerCase()):Number(sentence[1])]:s.match(/^minimum (references|team size|years of experience):\s*(\d{1,6})$/i)
    if(date&&Number.isFinite(Date.parse(date[1]))&&new Date(date[1]).toISOString().slice(0,16)===date[1].slice(0,16)){
      deadlines.add(Date.parse(date[1]))
      push('deadline',Date.parse(date[1])<=Date.parse(asOf)?'expired':'open')
    }else if(minimum){
      const field=({'references':'references','team size':'teamSize','years of experience':'years'})[minimum[1].toLowerCase()]
      const n=profile[field]
      push(field,!Number.isSafeInteger(n)||n<0?'unknown':n>=Number(minimum[2])?'met':'shortfall')
    }else if(/deadline|closing date|must|required|mandatory|minimum|eligib|turnover|budget|insurance|certification|submission|time limit/i.test(s)) push('review','unparsed')
  }
  const decision=deadlines.size>1?'conflicting_deadlines':checks.some(c=>c.status==='expired')?'expired':
    checks.some(c=>c.status==='shortfall')?'potential_blocker':'review'
  return {source,asOf,decision,requiresReview:true,deadlineMissing:!deadlines.size,checks}
}
