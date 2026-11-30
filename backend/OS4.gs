/** Extensión aditiva de OS4: reutiliza la hoja privada existente; nunca lista alumnos. */
function os4Api_(p) {
  const ss=db_(), schemas={
    OS4_Accesos:['Sesión ID','Nombre','Token cifrado','Creada'],
    OS4_Avance:['Sesión ID','Nombre','Actividad','Reporte ID','Recibido','Acreditados JSON','Estado JSON','Secuencia'],
    OS4_Resumen:['Nombre','Actividad','Acreditados','Total','Último avance','Identificador interno'],
    OS4_Envios:['Reporte ID','Recibido','Nombre','Actividad','Acreditados','Total']
  };
  Object.keys(schemas).forEach(name=>{if(ss.getSheetByName(name))return;const s=ss.insertSheet(name);s.appendRow(schemas[name]);s.setFrozenRows(1);s.getRange(1,1,1,schemas[name].length).setBackground('#17365d').setFontColor('white').setFontWeight('bold');s.setColumnWidths(1,schemas[name].length,160);if(name==='OS4_Accesos'||name==='OS4_Avance')s.hideSheet();});
  const rows=s=>s.getLastRow()>1?s.getRange(2,1,s.getLastRow()-1,s.getLastColumn()).getValues():[];
  const accesses=ss.getSheetByName('OS4_Accesos');
  if(p.action==='os4_register'){
    const name=String(p.name||'').trim().replace(/\s+/g,' ');if(name.length<2||name.length>80)throw Error('Escribe tu nombre y apellido.');
    const id=Utilities.getUuid(),token=Utilities.getUuid()+Utilities.getUuid();
    accesses.appendRow([id,safe_(name),hash_(token),new Date()]);return {ok:true,session:id,token};
  }
  if(p.action!=='os4_save')throw Error('Operación de OS4 no disponible.');
  const person=rows(accesses).find(r=>r[0]===p.session&&r[2]===hash_(String(p.token||'')));
  if(!person)throw Error('Vuelve a escribir tu nombre para conectar el registro.');
  const r=p.report, totals={desktop:20,central:36,space:36};
  if(!r||!/^[-\w]{12,80}$/.test(r.id)||!Object.prototype.hasOwnProperty.call(totals,r.activity)||!Number.isSafeInteger(r.seq)||r.seq<1||!Array.isArray(r.credits)||!r.snapshot||typeof r.snapshot!=='object')throw Error('Avance inválido.');
  const total=totals[r.activity],credits=[...new Set(r.credits)];
  if(credits.some(n=>!Number.isInteger(n)||n<1||n>total))throw Error('Encargos inválidos.');
  if(r.activity==='desktop'){
    if(!Number.isInteger(r.snapshot.stage)||r.snapshot.stage<0||r.snapshot.stage>20||!Array.isArray(r.snapshot.fs))throw Error('Partida inválida.');
  }else if(!Number.isInteger(r.snapshot.level)||r.snapshot.level<0||r.snapshot.level>10||!Number.isInteger(r.snapshot.taskIndex)||r.snapshot.taskIndex<0||r.snapshot.taskIndex>5||!r.snapshot.model||!Array.isArray(r.snapshot.model.files)||!Array.isArray(r.snapshot.model.folders))throw Error('Partida inválida.');
  const encoded=JSON.stringify(r.snapshot);if(encoded.length>45000)throw Error('El avance es demasiado grande. Pide ayuda al profesor.');
  const sheet=ss.getSheetByName('OS4_Avance'), all=rows(sheet), index=all.findIndex(x=>x[0]===person[0]&&x[2]===r.activity);
  if(index>=0&&(all[index][3]===r.id||Number(all[index][7])>=r.seq))return {ok:true,duplicate:true,savedAt:new Date(all[index][4]).toISOString()};
  const previous=index>=0?JSON.parse(all[index][5]):[];const merged=[...new Set([...previous,...credits])],now=new Date();
  const values=[person[0],person[1],r.activity,r.id,now,JSON.stringify(merged),encoded,r.seq];
  if(index<0)sheet.appendRow(values);else sheet.getRange(index+2,1,1,8).setValues([values]);
  // Un nombre reúne sus sesiones de laboratorio; no expone su expediente al público.
  const normalize=s=>String(s).normalize('NFKC').toLocaleLowerCase('es').trim().replace(/\s+/g,' ');
  const union=new Set(merged);all.filter(x=>normalize(x[1])===normalize(person[1])&&x[2]===r.activity).forEach(x=>JSON.parse(x[5]).forEach(n=>union.add(n)));
  const summary=ss.getSheetByName('OS4_Resumen'),sr=rows(summary),sid=hash_(normalize(person[1])+'|'+r.activity),si=sr.findIndex(x=>x[5]===sid);
  const display={desktop:'Proyecto espacial',central:'Central de archivos',space:'Estación espacial'}[r.activity];
  const v=[person[1],display,union.size,total,now,sid];if(si<0)summary.appendRow(v);else summary.getRange(si+2,1,1,6).setValues([v]);
  summary.getRange(1,3,Math.max(1,summary.getLastRow()),2).setNumberFormat('0');summary.getRange(2,5,Math.max(1,summary.getLastRow()-1),1).setNumberFormat('yyyy-mm-dd hh:mm');summary.hideColumns(6);
  ss.getSheetByName('OS4_Envios').appendRow([r.id,now,person[1],display,merged.length,total]);
  return {ok:true,savedAt:now.toISOString(),completed:union.size,total};
}
