export function publicUrl(value){
 const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password||u.port||u.hash||!/^([a-z0-9-]+\.)+[a-z]{2,}$/i.test(u.hostname)||/\.(local|internal|localhost)$/i.test(u.hostname))throw new Error('Use public HTTPS plain-text document URLs.');return value;
}
export function prepare(method,{id,title,en,es,revision}){
 if(!/^[A-Za-z0-9_-]{1,48}$/.test(id))throw new Error('Use an ID with 1–48 letters, numbers, hyphens or underscores.');
 if(method==='compare'){if(!Number.isSafeInteger(+revision)||+revision<1||+revision>30)throw new Error('Select a valid revision.');return [id,+revision];}
 publicUrl(en);publicUrl(es);if(en===es)throw new Error('Original and translation URLs must differ.');
 if(method==='revise'){if(!Number.isSafeInteger(+revision)||+revision<1||+revision>=30)throw new Error('Expected revision must be 1–29.');return [id,+revision,en,es];}
 if(!title?.trim()||title.trim().length>160)throw new Error('Enter a title up to 160 characters.');return [id,title.trim(),en,es];
}
export function revisionDiff(previous,current){
 return ['en','es'].map(language=>({language,changed:previous.evidence[language].sha256!==current.evidence[language].sha256,before:previous.evidence[language].sha256,after:current.evidence[language].sha256}));
}
