import { useRef, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { z } from 'zod';
import { api } from '../api.js';
import { State, useData } from './ui.jsx';

const decimal = z.coerce.number().positive().max(1000000);
const receiptSchema = z.object({vendorId:z.string().min(1),purchaseDate:z.string().min(1),invoiceNumber:z.string(),notes:z.string(),
  items:z.array(z.object({productId:z.string().min(1),rollCount:z.coerce.number().int().min(1).max(500),rollLength:decimal,purchasePrice:decimal})).min(1)});
const emptyLine={productId:'',rollCount:1,rollLength:100,purchasePrice:''};

function Picker({path,label,registration,display,disabled=false}) {
  const [search,setSearch]=useState('');
  const data=useData(path ? path+(path.includes('?')?'&':'?')+new URLSearchParams({q:search,limit:250}) : null);
  return <fieldset disabled={disabled || !path}><legend>{label}</legend><label>Find {label.toLowerCase()}<input type="search" value={search} onChange={e=>setSearch(e.target.value)}/></label>
    <label>Select {label.toLowerCase()}<select {...registration} required><option value="">Choose…</option>{data.data?.items.map(item=><option key={item._id} value={item.rollId || item._id}>{display(item)}</option>)}</select></label>
    {path && !data.data && <State resource={data}>{()=>null}</State>}
    {data.data?.total===0 && <small>No matches.</small>}{data.data?.total>250 && <small>Refine your search to see more records.</small>}</fieldset>;
}
function useSubmit() {
  const previous=useRef(null);
  const lock=useRef(false);
  const [error,setError]=useState('');
  const [success,setSuccess]=useState('');
  async function submit(path,body,message,done,method='POST') {
    if(lock.current) return;
    setError('');setSuccess('');
    if (!window.confirm(message)) return;
    lock.current=true;
    try {
      const payload=JSON.stringify([path,body]);
      if(previous.current?.payload!==payload) previous.current={payload,key:crypto.randomUUID()};
      const result=await api(path,{method,body,headers:{'Idempotency-Key':previous.current.key}});
      previous.current=null;
      setSuccess(done(result));
    } catch(e) {setError(e.message);} finally {lock.current=false;}
  }
  return {submit,setError,feedback:<>{error && <p role="alert">{error}</p>}{success && <p role="status" className="ops-success">{success}</p>}</>};
}
export function Receipt() {
  const {register,control,handleSubmit,reset,formState}=useForm({defaultValues:{purchaseDate:new Date().toISOString().slice(0,10),items:[emptyLine]}});
  const {fields,append,remove}=useFieldArray({control,name:'items'});
  const action=useSubmit();
  return <form className="ops-panel ops-form" onSubmit={handleSubmit(async raw=>{
    const parsed=receiptSchema.safeParse(raw);
    if(!parsed.success) return action.setError('Check product, vendor, quantity, lengths and purchase prices.');
    await action.submit('/purchases',parsed.data,'Receive these rolls into inventory?',result=>{
      reset();return 'Received '+result.purchase.totalRolls+' rolls · '+result.purchase.totalLength+' m. Reference '+result.purchase.purchaseNumber;
    });
  })}>
    <Picker path="/vendors?active=true" label="Vendor" registration={register('vendorId')} display={v=>v.vendorName}/>
    <div className="ops-fields"><label>Purchase date<input type="date" required {...register('purchaseDate')}/></label><label>Invoice number<input {...register('invoiceNumber')} maxLength="120"/></label></div>
    {fields.map((line,i)=><fieldset key={line.id}><legend>Purchase line {i+1}</legend>
      <Picker label="Product" path="/products?active=true" registration={register('items.'+i+'.productId')} display={p=>(p.sku||'Catalogue')+' · '+p.name}/>
      <div className="ops-fields">{[['rollCount','Rolls','1'],['rollLength','Metres per roll','0.001'],['purchasePrice','Purchase price per roll','0.01']].map(([field,label,step])=><label key={field}>{label}<input type="number" min={step} step={step} required {...register('items.'+i+'.'+field)}/></label>)}</div>
      {fields.length>1 && <button type="button" onClick={()=>remove(i)}>Remove line</button>}</fieldset>)}
    <button type="button" onClick={()=>append({...emptyLine})}>Add purchase line</button><label>Notes<textarea {...register('notes')} maxLength="500"/></label>
    <button className="ops-primary" disabled={formState.isSubmitting}>Receive stock</button>{action.feedback}</form>;
}
export function CutForm({adjust=false}) {
  const [mode,setMode]=useState(adjust?'adjustments':'cuts');
  const {register,handleSubmit,watch,setValue,reset,formState}=useForm();
  const product=watch('productId');
  const action=useSubmit();
  const [revision,setRevision]=useState(0);
  return <form className="ops-panel ops-form" onSubmit={handleSubmit(async raw=>{
    const body={productId:raw.productId,rollId:raw.rollId,reason:raw.reason,remarks:raw.remarks,reference:raw.reference};
    body[mode==='adjustments'?'newLength':'length']=Number(raw.quantity);
    await action.submit('/'+mode,body,'Confirm this stock movement?',result=>{
      reset();setRevision(v=>v+1);return result.rollId+' · '+result.previousLength+' m → '+result.remainingLength+' m. Reference '+result.transactionReference;
    });
  })}><label>Operation<select value={mode} onChange={e=>setMode(e.target.value)}><option value="cuts">Cut tape</option><option value="damage">Record damage</option>{adjust && <option value="adjustments">Correct remaining length</option>}</select></label>
    <Picker label="Product" path="/products?active=true" registration={register('productId',{onChange:()=>setValue('rollId','')})} display={p=>(p.sku||'Catalogue')+' · '+p.name}/>
    <Picker key={String(product)+revision+mode} label="Roll" path={product?'/inventory/'+product+'/rolls'+(mode==='adjustments'?'':'?usable=true'):null} registration={register('rollId')} display={r=>r.rollId+' · '+r.remainingLength+' m · '+r.status}/>
    <label>{mode==='adjustments'?'Corrected remaining length':mode==='damage'?'Damaged length':'Cut length'} (m)<input type="number" step=".001" min={mode==='adjustments'?0:.001} required {...register('quantity')}/></label>
    <label>Reason<input required={mode!=='cuts'} {...register('reason')} maxLength="500"/></label><label>Reference<input {...register('reference')} maxLength="120"/></label><label>Remarks<textarea {...register('remarks')} maxLength="500"/></label>
    <button className="ops-primary" disabled={formState.isSubmitting}>Record movement</button>{action.feedback}</form>;
}

const productFields=['sku','name','slug','category','description','tapeType','width','thickness','brand','manufacturer','standardRollLength','purchasePrice','sellingPrice','minimumStock'];
const vendorFields=['vendorCode','vendorName','contactPerson','email','phone','address','city','country','notes'];
const numeric=new Set(['width','thickness','standardRollLength','purchasePrice','sellingPrice','minimumStock']);
const labels={sku:'SKU',width:'Width (mm)',thickness:'Thickness (mm)',standardRollLength:'Standard roll length (m)',minimumStock:'Minimum stock (m)',purchasePrice:'Purchase price per roll',sellingPrice:'Selling price per roll'};
export function MasterForm({kind,record,onSave}) {
  const fields=kind==='products'?productFields:vendorFields;
  const required=kind==='products'?productFields.slice(0,5):vendorFields.slice(0,2);
  const action=useSubmit();
  const active = record ? String(record.status ? record.status === 'active' : record.isActive) : undefined;
  const {register,handleSubmit,formState:{dirtyFields,isSubmitting}}=useForm({defaultValues:record ? {...record,active} : {}});
  return <form className="ops-panel ops-form" onSubmit={handleSubmit(async raw=>{
    const body={};
    for(const key of fields) {
      if(record && !dirtyFields[key]) continue;
      if(raw[key]==='' && numeric.has(key)) continue;
      if(raw[key]!==undefined) body[key]=numeric.has(key)?Number(raw[key]):raw[key];
    }
    if(record && dirtyFields.active) body.isActive=raw.active==='true';
    if(!Object.keys(body).length) return action.setError('Change a field to save.');
    await action.submit('/'+kind+(record?'/'+record._id:''),body,'Save these changes?',()=>{onSave();return 'Changes saved.';},record?'PATCH':'POST');
  })}><div className="ops-fields">{fields.map(key=><label key={key}>{labels[key] || key.replace(/[A-Z]/g,c=>' '+c.toLowerCase())}<input required={required.includes(key)} {...register(key)} type={numeric.has(key)?'number':key==='email'?'email':'text'} step=".001" min={key==='minimumStock'?0:.001}/></label>)}
  {record && <label>Status<select {...register('active')}><option value="true">Active</option><option value="false">Inactive</option></select></label>}</div>
  <button className="ops-primary" disabled={isSubmitting}>Save {kind==='products'?'product':'vendor'}</button>{action.feedback}</form>;
}
