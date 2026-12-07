import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Activity, Boxes, CarFront, CheckCircle2, ChevronDown, CircleAlert, Clock3, Edit3, LayoutDashboard, LogOut, Package, Plus, RefreshCw, Search, ShieldAlert, ShieldCheck, Tag, Truck, Users, X } from 'lucide-react'
import { supabase } from '../lib/supabase'
import './admin-dashboard.css'

type Page = 'overview'|'add-product'|'edit-product'|'offers'|'new-orders'|'pending-orders'|'shipped-orders'|'completed-orders'|'order-status'
type Product = { id:string; product_code:string; name:string; slug:string; type:string; price:number; sale_price:number|null; stock_count:number; low_stock_threshold:number; images:string[]; brand:string|null; category:string|null; category_id:string|null; brand_id:string|null; is_active:boolean; created_at:string; scale:string|null; description:string|null; is_featured:boolean; status:string }
type Status = { id:string; status_code:string; status_name:string; is_active:boolean; sort_order:number }
type Order = { id:string; order_number:string; total_amount:number; payment_status:string; payment_method:string|null; created_at:string; shipping_address:Record<string,unknown>; customer_note:string|null; profiles:{full_name:string|null;phone:string|null}|null; order_statuses:{id:string;status_code:string;status_name:string}|null }
const fields='id,sku,name,slug,price,sale_price,stock,low_stock_threshold,images,category_id,brand_id,is_active,is_featured,status,created_at,scale,description,brand:brands(name),category:categories(name,slug)'
const money=(n:number)=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(n)
const nav:{page:Page;label:string;icon:typeof Activity}[]=[
 {page:'overview',label:'Overview',icon:LayoutDashboard},{page:'add-product',label:'Add Product',icon:Plus},{page:'edit-product',label:'Edit Product',icon:Edit3},{page:'offers',label:'Add Offers',icon:Tag},{page:'new-orders',label:'New Orders',icon:Package},{page:'pending-orders',label:'Pending Orders',icon:Clock3},{page:'shipped-orders',label:'Shipped Orders',icon:Truck},{page:'completed-orders',label:'Completed Orders',icon:CheckCircle2},{page:'order-status',label:'Order Status',icon:Activity}
]
export function AdminDashboard(){
 const client = supabase
 const [checking,setChecking]=useState(true),[authorized,setAuthorized]=useState(false),[email,setEmail]=useState('')
 const [page,setPage]=useState<Page>('overview'),[products,setProducts]=useState<Product[]>([]),[orders,setOrders]=useState<Order[]>([]),[statuses,setStatuses]=useState<Status[]>([])
 const [productFormKey,setProductFormKey]=useState(0)
 const [data,setData]=useState({revenue:0,customers:0,newOrders:0,pending:0,shipped:0,completed:0,products:0,lowStock:[] as Product[]})
 const [loading,setLoading]=useState(false),[saving,setSaving]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState(''),[search,setSearch]=useState(''),[selected,setSelected]=useState('')
 const loadDashboard=useCallback(async()=>{
  if(!client)return
  setLoading(true);setError('')
  const today=new Date();today.setHours(0,0,0,0);const since=new Date(Date.now()-30*86400000).toISOString()
  const [rev,cus,newO,pend,ship,done,prod,low]=await Promise.all([
   client.from('orders').select('total_amount').eq('payment_status','paid').gte('created_at',since),
   client.from('profiles').select('id',{count:'exact',head:true}).eq('role','user'),
   client.from('orders').select('id',{count:'exact',head:true}).gte('created_at',today.toISOString()),
   client.from('orders').select('id,order_statuses!inner(status_code)',{count:'exact',head:true}).eq('order_statuses.status_code','pending_confirmation'),
   client.from('orders').select('id,order_statuses!inner(status_code)',{count:'exact',head:true}).eq('order_statuses.status_code','shipped'),
   client.from('orders').select('id,order_statuses!inner(status_code)',{count:'exact',head:true}).eq('order_statuses.status_code','delivered'),
   client.from('products').select('id',{count:'exact',head:true}).eq('is_active',true),
   client.from('products').select('id,name,stock,low_stock_threshold').eq('is_active',true).eq('status','published').is('deleted_at',null).order('stock').limit(1000)
  ])
  const e=rev.error||cus.error||newO.error||pend.error||ship.error||done.error||prod.error||low.error
  if(e)setError(e.message)
  setData({revenue:(rev.data||[]).reduce((s,r)=>s+Number(r.total_amount||0),0),customers:cus.count||0,newOrders:newO.count||0,pending:pend.count||0,shipped:ship.count||0,completed:done.count||0,products:prod.count||0,lowStock:((low.data||[]) as unknown as Array<{id:string;name:string;stock:number;low_stock_threshold:number}>).filter(p=>p.stock<=p.low_stock_threshold).map(p=>({id:p.id,product_code:'',name:p.name,slug:'',type:'normal',price:0,sale_price:null,stock_count:p.stock,low_stock_threshold:p.low_stock_threshold,images:[],brand:null,category:null,category_id:null,brand_id:null,is_active:true,created_at:'',scale:null,description:null,is_featured:false,status:'published'}))})
  setLoading(false)
 },[])
 const loadProducts=useCallback(async()=>{if(!client)return;const r=await client.from('products').select(fields).order('created_at',{ascending:false}).limit(300);if(r.error){setError(r.error.message);return}const rows=(r.data||[]) as unknown as Array<Record<string,any>>;setProducts(rows.map(p=>({id:p.id,product_code:p.sku||'',name:p.name,slug:p.slug,type:p.is_featured?'featured':'normal',price:Number(p.price),sale_price:p.sale_price===null?null:Number(p.sale_price),stock_count:Number(p.stock||0),low_stock_threshold:Number(p.low_stock_threshold??5),images:Array.isArray(p.images)?p.images:[],brand:p.brand?.name||null,category:p.category?.name||null,category_id:p.category_id||null,brand_id:p.brand_id||null,is_active:Boolean(p.is_active),created_at:p.created_at,scale:p.scale||null,description:p.description||null,is_featured:Boolean(p.is_featured),status:p.status||'draft'})))},[])
 const loadOrders=useCallback(async()=>{if(!client)return;const [o,s]=await Promise.all([
  client.from('orders').select('id,order_number,total_amount,payment_status,payment_method,created_at,shipping_address,customer_note,profiles!orders_customer_id_fkey(full_name,phone),order_statuses!orders_status_id_fkey(id,status_code,status_name)').order('created_at',{ascending:false}).limit(300),
  client.from('order_statuses').select('id,status_code,status_name,is_active,sort_order').order('sort_order')
 ]);if(o.error)setError(o.error.message);else setOrders((o.data||[]) as unknown as Order[]);if(s.error)setError(s.error.message);else setStatuses(s.data||[])},[])
 const refresh=useCallback(async()=>{await Promise.all([loadDashboard(),loadProducts(),loadOrders()])},[loadDashboard,loadProducts,loadOrders])
 useEffect(()=>{if(!client){setChecking(false);setError('Supabase is not configured.');return}let active=true;const verify=async()=>{const {data:d,error:e}=await client.auth.getSession();if(!active)return;if(e||!d.session){window.location.replace('/login?next=%2Fadmin');return}setEmail(d.session.user.email||'');const {data:isAdmin,error:roleError}=await client.rpc('is_admin');if(!active)return;if(roleError){setError('Admin authorization is not configured.');setChecking(false);return}setAuthorized(!!isAdmin);setChecking(false)};void verify();const {data:l}=client.auth.onAuthStateChange(ev=>{if(ev==='SIGNED_OUT')window.location.replace('/login?next=%2Fadmin')});return()=>{active=false;l.subscription.unsubscribe()}},[])
 useEffect(()=>{if(authorized)void refresh()},[authorized,refresh])
 async function signOut(){if(!client)return;await client.auth.signOut();window.location.replace('/')}
 async function saveProduct(e:React.FormEvent<HTMLFormElement>){e.preventDefault();if(!client)return;const form=e.currentTarget;const f=new FormData(form),name=String(f.get('name')||'').trim(),code=String(f.get('product_code')||'').trim(),category=String(f.get('category')||''),price=Number(f.get('price'));if(!name||!code||!['DIE-CAST','RC CAR'].includes(category)||!Number.isFinite(price)||price<0){setError('Enter a product name, choose a category and enter a valid price.');return}
 const files=Array.from(f.getAll('image_files')).filter((value):value is File=>value instanceof File&&value.size>0);
 const invalidFile=files.find(file=>!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>2*1024*1024);
 if(invalidFile){setError('Images must be JPG, PNG or WebP and each file must be 2 MB or smaller.');return}
 setSaving(true);setError('');setNotice('');
 const uploadedPaths:string[]=[];const uploadedUrls:string[]=[];
 for(const file of files){const extension=file.type==='image/jpeg'?'jpg':file.type==='image/png'?'png':'webp';const path='products/'+crypto.randomUUID()+'.'+extension;const upload=await client.storage.from('product-images').upload(path,file,{contentType:file.type,cacheControl:'3600',upsert:false});if(upload.error){if(uploadedPaths.length)await client.storage.from('product-images').remove(uploadedPaths);setSaving(false);setError('Image upload failed: '+upload.error.message+' Check the product-images storage bucket.');return}uploadedPaths.push(path);uploadedUrls.push(client.storage.from('product-images').getPublicUrl(path).data.publicUrl)}
 const existing=page==='edit-product'?products.find(p=>p.id===selected):undefined;
 const images=[...(existing?.images||[]),...uploadedUrls];
 const type=String(f.get('type')||'normal');
 const categorySlug=category==='DIE-CAST'?'die-cast':'rc-cars';
 const {data:categoryRow,error:categoryError}=await client.from('categories').select('id').eq('slug',categorySlug).maybeSingle();
 if(categoryError||!categoryRow){if(uploadedPaths.length)await client.storage.from('product-images').remove(uploadedPaths);setSaving(false);setError('The selected product category is missing in the catalogue database. Add the DIE-CAST and RC Cars categories, then retry.');return}
 const brandName=String(f.get('brand')||'').trim();
 let brandId:string|null=null;
 if(brandName){const brandSlug=brandName.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');const {data:existingBrand,error:brandLookupError}=await client.from('brands').select('id').eq('slug',brandSlug).maybeSingle();if(brandLookupError){if(uploadedPaths.length)await client.storage.from('product-images').remove(uploadedPaths);setSaving(false);setError('Could not verify the selected brand: '+brandLookupError.message);return}if(existingBrand)brandId=existingBrand.id;else{const {data:newBrand,error:newBrandError}=await client.from('brands').insert({name:brandName,slug:brandSlug,is_active:true}).select('id').single();if(newBrandError||!newBrand){if(uploadedPaths.length)await client.storage.from('product-images').remove(uploadedPaths);setSaving(false);setError('Could not add the product brand: '+(newBrandError?.message||'Unknown error'));return}brandId=newBrand.id}}
 const active=f.get('is_active')==='on';
 const slug=name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'-'+code.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 const payload={product_code:code,sku:code,name,slug,price,category_id:categoryRow.id,brand_id:brandId,scale:String(f.get('scale')||'').trim()||null,description:String(f.get('description')||'').trim()||null,short_description:String(f.get('description')||'').trim()||null,stock:Math.max(0,Number(f.get('stock_count')||0)),stock_quantity:Math.max(0,Number(f.get('stock_count')||0)),low_stock_threshold:Math.max(0,Number(f.get('low_stock_threshold')||5)),images,image_url:images[0]||null,is_active:active,is_featured:type==='featured',status:active?'published':'draft'};
 const r=page==='edit-product'&&selected?await client.from('products').update(payload).eq('id',selected):await client.from('products').insert(payload);
 setSaving(false);if(r.error){if(uploadedPaths.length)await client.storage.from('product-images').remove(uploadedPaths);setError(r.error.message);return}setNotice(page==='edit-product'?'Product updated and storefront visibility refreshed.':'Product published to the storefront.');await Promise.all([loadProducts(),loadDashboard()]);if(page==='add-product'){form.reset();setProductFormKey(key=>key+1)}else if(page==='edit-product'){setSelected('')}
 }
 async function saveOffer(e:React.FormEvent<HTMLFormElement>){e.preventDefault();if(!client)return;const form=e.currentTarget;const f=new FormData(e.currentTarget),id=String(f.get('product_id')||''),type=String(f.get('offer_type')||'percentage'),v=Number(f.get('offer_value')),p=products.find(x=>x.id===id);if(!p||!Number.isFinite(v)||v<=0||(type==='percentage'&&v>100)){setError('Choose a product and enter a valid discount.');return}const sale=type==='percentage'?p.price*(1-v/100):p.price-v;if(sale<=0){setError('Offer price must be greater than zero.');return}setSaving(true);setError('');const r=await client.from('products').update({sale_price:Number(sale.toFixed(2))}).eq('id',id);setSaving(false);if(r.error)setError(r.error.message);else{setNotice('Offer saved.');await loadProducts();form.reset()}}
 async function clearOffer(id:string){if(!client)return;setSaving(true);const r=await client.from('products').update({sale_price:null}).eq('id',id);setSaving(false);if(r.error)setError(r.error.message);else{setNotice('Offer removed.');await loadProducts()}}
 async function updateStatus(orderId:string,statusId:string){if(!client)return;const current=orders.find(o=>o.id===orderId);const {data:userData}=await client.auth.getUser();setSaving(true);const r=await client.from('orders').update({status_id:statusId}).eq('id',orderId);if(r.error){setSaving(false);setError(r.error.message);return}const history=await client.from('order_status_history').insert({order_id:orderId,old_status_id:current?.order_statuses?.id||null,new_status_id:statusId,changed_by:userData.user?.id||null,note:'Updated from admin workspace'});setSaving(false);if(history.error)setError('Order updated, but status history could not be recorded: '+history.error.message);else setNotice('Order status updated and recorded.');await Promise.all([loadOrders(),loadDashboard()])}
 const title=nav.find(x=>x.page===page)?.label||'Overview'
 const foundProducts=useMemo(()=>products.filter(p=>(p.name+' '+p.product_code+' '+(p.brand||'')).toLowerCase().includes(search.toLowerCase())),[products,search])
 const foundOrders=useMemo(()=>{const map:Record<string,string[]>={'new-orders':['pending_confirmation'],'pending-orders':['pending_confirmation'],'shipped-orders':['shipped'],'completed-orders':['delivered']};const wanted=map[page];return orders.filter(o=>(page==='new-orders'?new Date(o.created_at)>=new Date(new Date().setHours(0,0,0,0)):(!wanted||wanted.includes(o.order_statuses?.status_code||'')))&&(o.order_number+' '+(o.profiles?.full_name||'')+' '+(o.profiles?.phone||'')).toLowerCase().includes(search.toLowerCase()))},[orders,page,search])
 if(checking)return <main className="admin-screen-state"><span className="admin-spinner"/><p>VERIFYING ADMIN ACCESS</p></main>
 if(!authorized)return <main className="admin-screen-state"><div className="admin-state-icon"><ShieldAlert size={26}/></div><span className="admin-eyebrow">THE TOY PITSHOP · RESTRICTED AREA</span><h1>{error?'Admin access unavailable':'Access restricted'}</h1><p>{error||'This account is not assigned an administrator role.'}</p><div className="admin-state-actions"><a className="admin-primary-button" href="/">BACK TO STOREFRONT</a>{client&&<button className="admin-secondary-button" onClick={()=>void signOut()}>SIGN OUT</button>}</div></main>
 const stats=[['Total revenue',money(data.revenue),Activity,'Paid orders · last 30 days'],['Total customers',data.customers,Users,'Registered customer profiles'],['New orders',data.newOrders,Package,'Orders received today'],['Pending orders',data.pending,Clock3,'Awaiting confirmation'],['Shipped orders',data.shipped,Truck,'Currently shipped'],['Completed orders',data.completed,CheckCircle2,'Successfully delivered'],['Listed products',data.products,CarFront,'Active catalogue products'],['Low stock',data.lowStock.length,Boxes,'At or below product threshold']] as const
 return <div className="admin-layout"><aside className="admin-sidebar"><a className="admin-brand" href="/"><span className="admin-brand-mark"><CarFront size={23}/></span><span><b>THE TOY PITSHOP</b><small>CONTROL CENTRE</small></span></a><div className="admin-sidebar-label">WORKSPACE</div><nav className="admin-nav-list">{nav.map(n=>{const I=n.icon;return <button key={n.page} className={'admin-nav-item '+(page===n.page?'active':'')} onClick={()=>{setPage(n.page);setSearch('');setError('');setNotice('');setSelected('')}}><I size={17}/>{n.label}{page===n.page&&<span/>}</button>})}</nav><div className="admin-sidebar-bottom"><div className="admin-secure-note"><ShieldCheck size={17}/><span><b>Protected workspace</b><small>Admin-only access</small></span></div><button className="admin-logout" onClick={()=>void signOut()}><LogOut size={17}/> Sign out</button></div></aside>
 <main className="admin-main"><header className="admin-topbar"><div className="admin-breadcrumb">WORKSPACE <span>/</span> <b>{title.toUpperCase()}</b></div><div className="admin-topbar-right"><span className="admin-live-indicator"><i/> ADMIN VERIFIED</span><div className="admin-user"><span className="admin-avatar">{(email[0]||'A').toUpperCase()}</span><span><b>Administrator</b><small>{email}</small></span></div></div></header>
 <section className="admin-content"><div className="admin-welcome"><div><span className="admin-eyebrow">STORE OPERATIONS</span><h1>{title}<span>.</span></h1><p>{page==='overview'?'Here’s what’s happening across your store today.':'Manage '+title.toLowerCase()+' for The Toy Pitshop.'}</p></div><button className="admin-refresh" onClick={()=>void refresh()} disabled={loading}><RefreshCw size={15} className={loading?'is-spinning':''}/>{loading?'UPDATING':'REFRESH DATA'}</button></div>
 {error&&<div className="admin-inline-error"><CircleAlert size={17}/>{error}<button onClick={()=>setError('')}><X size={14}/></button></div>}{notice&&<div className="admin-inline-success"><CheckCircle2 size={17}/>{notice}<button onClick={()=>setNotice('')}><X size={14}/></button></div>}
 {page==='overview'&&<><div className="admin-stats-grid admin-stats-grid-eight">{stats.map(([label,value,Icon,note],i)=><article className="admin-stat-card" key={label}><div className="admin-stat-top"><span>{label}</span><i><Icon size={18}/></i></div><strong>{loading?'—':typeof value==='number'?value.toLocaleString('en-IN'):value}</strong><small><span className="admin-stat-dot"/>{note}</small><div className="admin-stat-index">0{i+1}</div></article>)}</div><div className="admin-section-heading"><div><span className="admin-eyebrow">INVENTORY HEALTH</span><h2>Stock attention</h2></div><span className="admin-section-caption">PRODUCT-SPECIFIC THRESHOLDS</span></div><section className="admin-panel"><div className="admin-panel-heading"><div><Boxes size={18}/><b>Low stock products</b></div><span className="admin-count-pill">{data.lowStock.length} ITEMS</span></div>{data.lowStock.length?<ProductTable rows={data.lowStock}/>:<div className="admin-empty"><CheckCircle2 size={21}/><div><b>Inventory looks healthy</b><p>No active tracked products are below their stock threshold.</p></div></div>}</section></>}
 {page==='add-product'&&<ProductForm key={productFormKey} onSubmit={saveProduct} saving={saving}/>}
 {page==='edit-product'&&<section className="admin-panel admin-management-panel"><Toolbar search={search} setSearch={setSearch} count={foundProducts.length} label="PRODUCTS"/><div className="admin-product-list">{foundProducts.map(p=><button className={'admin-product-row '+(selected===p.id?'selected':'')} key={p.id} onClick={()=>setSelected(p.id)}><Thumb p={p}/><span><b>{p.name}</b><small>{p.product_code} · {money(Number(p.price))}</small></span><Edit3 size={16}/></button>)}</div>{selected&&<div className="admin-edit-form-wrap"><ProductForm product={products.find(p=>p.id===selected)} onSubmit={saveProduct} saving={saving}/></div>}</section>}
 {page==='offers'&&<><form className="admin-panel admin-form admin-form-panel" onSubmit={saveOffer}><div className="admin-panel-heading"><div><Tag size={18}/><b>Create product offer</b></div><span className="admin-count-pill">EXISTING PRODUCT FIELDS</span></div><div className="admin-form-grid"><label className="admin-field admin-field-wide">PRODUCT<AdminDropdown name="product_id" placeholder="Select a product" options={products.filter(p=>p.is_active).map(p=>({value:p.id,label:p.name+' · '+money(Number(p.price))}))}/></label><label className="admin-field">DISCOUNT TYPE<AdminDropdown name="offer_type" defaultValue="percentage" options={[{value:"percentage",label:"Percentage off"},{value:"fixed",label:"Fixed amount off"}]}/></label><label className="admin-field">DISCOUNT VALUE<input name="offer_value" type="number" min="0.01" step="0.01" required/></label><label className="admin-field admin-field-wide">OFFER LABEL<input name="offer_label" placeholder="e.g. WEEKEND SPECIAL"/></label><label className="admin-field">STARTS AT<input name="offer_start_at" type="datetime-local"/></label><label className="admin-field">ENDS AT<input name="offer_end_at" type="datetime-local"/></label></div><div className="admin-form-actions"><p>Offer price is calculated and stored in the product’s existing sale and offer fields.</p><button className="admin-primary-button" disabled={saving}><Plus size={15}/>{saving?'SAVING…':'SAVE OFFER'}</button></div></form><div className="admin-section-heading admin-recent-heading"><div><span className="admin-eyebrow">CURRENT DISCOUNTS</span><h2>Products with offers</h2></div></div><section className="admin-panel"><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>PRODUCT</th><th>REGULAR PRICE</th><th>OFFER PRICE</th><th>OFFER</th><th>ACTION</th></tr></thead><tbody>{products.filter(p=>p.sale_price!==null).map(p=><tr key={p.id}><td>{p.name}</td><td>{money(Number(p.price))}</td><td>{money(Number(p.sale_price))}</td><td>{'Offer'}</td><td><button className="admin-table-action danger" onClick={()=>void clearOffer(p.id)} disabled={saving}>REMOVE</button></td></tr>)}</tbody></table></div>{products.every(p=>p.sale_price===null)&&<div className="admin-empty"><Tag size={20}/><div><b>No product offers yet</b><p>Create an offer above to show discounted prices.</p></div></div>}</section></>}
 {['new-orders','pending-orders','shipped-orders','completed-orders','order-status'].includes(page)&&<OrdersView page={page} orders={page==='order-status'?orders:foundOrders} statuses={statuses} search={search} setSearch={setSearch} updateStatus={updateStatus} saving={saving}/>}
 <footer className="admin-footer"><span>THE TOY PITSHOP <i>·</i> ADMIN CONSOLE</span><span>LIVE DATA <CheckCircle2 size={13}/></span></footer></section></main></div>
}

function OrdersView({page,orders,statuses,search,setSearch,updateStatus,saving}:{page:Page;orders:Order[];statuses:Status[];search:string;setSearch:(s:string)=>void;updateStatus:(orderId:string,statusId:string)=>void;saving:boolean}){
 const heading=page==='new-orders'?'New orders':page==='pending-orders'?'Pending orders':page==='shipped-orders'?'Shipped orders':page==='completed-orders'?'Completed orders':'Order status management';
 return <section className="admin-panel admin-management-panel">
  <div className="admin-management-toolbar">
   <div className="admin-search"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search order ID, customer or phone"/></div>
   <span className="admin-count-pill">{orders.length} ORDERS</span>
  </div>
  <div className="admin-panel-heading"><div><Package size={18}/><b>{heading}</b></div><span className="admin-count-pill">LIVE ORDER DATA</span></div>
  {orders.length===0?<div className="admin-empty admin-orders-empty"><Package size={21}/><div><b>No orders found</b><p>Orders matching this view will appear here.</p></div></div>:
   <div className="admin-table-wrap"><table className="admin-table admin-orders-table"><thead><tr><th>ORDER</th><th>CUSTOMER</th><th>DATE</th><th>TOTAL</th><th>PAYMENT</th><th>CURRENT STATUS</th><th>UPDATE STATUS</th></tr></thead>
    <tbody>{orders.map(order=>{
     const address=order.shipping_address||{};
     const customer=order.profiles?.full_name||String(address.full_name||address.name||'Customer');
     const phone=order.profiles?.phone||String(address.phone||'');
     const currentStatus=order.order_statuses?.id||'';
     return <tr key={order.id}>
      <td><b className="admin-order-number">{order.order_number}</b></td>
      <td><div className="admin-customer-cell"><b>{customer}</b>{phone&&<small>{phone}</small>}</div></td>
      <td>{new Intl.DateTimeFormat('en-IN',{day:'2-digit',month:'short',year:'numeric'}).format(new Date(order.created_at))}</td>
      <td>{money(Number(order.total_amount||0))}</td>
      <td><span className={'admin-payment-badge '+(order.payment_status==='paid'?'paid':'')}>{order.payment_status||'Unknown'}</span></td>
      <td><span className="admin-order-status">{order.order_statuses?.status_name||'Unassigned'}</span></td>
      <td><AdminDropdown className="admin-status-dropdown" value={currentStatus} disabled={saving||statuses.length===0} placeholder="Select status" options={statuses.filter(s=>s.is_active).map(status=>({value:status.id,label:status.status_name}))} onChange={value=>{if(value&&value!==currentStatus)updateStatus(order.id,value)}}/></td>
     </tr>
    })}</tbody></table></div>
  }
 </section>
}

function Thumb({p}:{p:Product}){const src=Array.isArray(p.images)?p.images[0]:'';return src?<img className="admin-product-thumb" src={src} alt=""/>:<span className="admin-product-thumb admin-product-thumb-empty"><Package size={17}/></span>}
function ProductTable({rows}:{rows:Product[]}){return <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>PRODUCT</th><th>CODE</th><th>PRICE</th><th>AVAILABLE</th><th>STATUS</th></tr></thead><tbody>{rows.map(p=><tr key={p.id}><td><div className="admin-product-cell"><Thumb p={p}/><b>{p.name}</b></div></td><td>{p.product_code}</td><td>{money(Number(p.price))}</td><td>{p.stock_count}</td><td><span className={'admin-stock-badge '+(p.stock_count===0?'out':'low')}>{p.stock_count===0?'OUT OF STOCK':'LOW STOCK'}</span></td></tr>)}</tbody></table></div>}
function Toolbar({search,setSearch,count,label}:{search:string;setSearch:(s:string)=>void;count:number;label:string}){return <div className="admin-management-toolbar"><div className="admin-search"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by name or code"/></div><span className="admin-count-pill">{count} {label}</span></div>}

type AdminDropdownOption={value:string;label:string}
function AdminDropdown({name,value,defaultValue,placeholder="Select an option",options,onChange,disabled=false,required=false,className=""}:{name?:string;value?:string;defaultValue?:string;placeholder?:string;options:AdminDropdownOption[];onChange?:(value:string)=>void;disabled?:boolean;required?:boolean;className?:string}){
 const [selected,setSelected]=useState(value??defaultValue??"");
 const [open,setOpen]=useState(false);
 const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(value!==undefined)setSelected(value)},[value]);
 useEffect(()=>{if(!open)return;const close=(event:MouseEvent)=>{if(root.current&&!root.current.contains(event.target as Node))setOpen(false)};const key=(event:KeyboardEvent)=>{if(event.key==="Escape")setOpen(false)};document.addEventListener("mousedown",close);document.addEventListener("keydown",key);return()=>{document.removeEventListener("mousedown",close);document.removeEventListener("keydown",key)}},[open]);
 const active=options.find(option=>option.value===selected);
 const choose=(next:string)=>{setSelected(next);onChange?.(next);setOpen(false)};
 return <div className={"admin-dropdown "+className+(open?" is-open":"")+(disabled?" is-disabled":"")} ref={root}>
  {name&&<input type="hidden" name={name} value={selected} required={required}/>}
  <button type="button" className="admin-dropdown-trigger" aria-haspopup="listbox" aria-expanded={open} disabled={disabled} onClick={()=>setOpen(current=>!current)}>
   <span className={!active?"is-placeholder":""}>{active?.label||placeholder}</span><ChevronDown size={15}/>
  </button>
  {open&&<div className="admin-dropdown-menu" role="listbox">
   {options.map(option=><button type="button" role="option" aria-selected={selected===option.value} key={option.value} className={"admin-dropdown-option"+(selected===option.value?" is-selected":"")} onClick={()=>choose(option.value)}>{option.label}{selected===option.value&&<CheckCircle2 size={14}/>}</button>)}
   {options.length===0&&<div className="admin-dropdown-empty">No options available</div>}
  </div>}
 </div>
}

function makeProductCode(name:string,type:string){const clean=name.trim().toUpperCase().replace(/[^A-Z0-9]/g,'');if(!clean)return '';const prefix=(clean.slice(0,4)||'TOYP').padEnd(4,'X');const suffix=type==='featured'?'EX':'NM';return prefix+'-'+String(Math.floor(1000+Math.random()*9000))+'-'+suffix}
function ProductForm({product,onSubmit,saving}:{product?:Product;onSubmit:(e:React.FormEvent<HTMLFormElement>)=>void;saving:boolean}){
 const [productType,setProductType]=useState(product?.type||'normal');
 const [productName,setProductName]=useState(product?.name||'');
 const [generatedCode,setGeneratedCode]=useState(product?.product_code||'');
 const [selectedFiles,setSelectedFiles]=useState<string[]>([]);
 return <form className="admin-panel admin-form admin-form-panel" onSubmit={onSubmit}>
 <div className="admin-panel-heading"><div><CarFront size={18}/><b>{product?'Edit product details':'New catalogue product'}</b></div><span className="admin-count-pill">PRODUCT CATALOGUE</span></div>
 <div className="admin-form-grid">
 <input type="hidden" name="product_code" value={generatedCode}/>
 <label className="admin-field">PRODUCT NAME<input name="name" required value={productName} onChange={e=>{setProductName(e.target.value);if(!product)setGeneratedCode(makeProductCode(e.target.value,productType))}} placeholder="e.g. Mustang"/></label>
 <label className="admin-field">PRODUCT TYPE<AdminDropdown name="type" value={productType} onChange={value=>{setProductType(value);if(!product&&productName)setGeneratedCode(makeProductCode(productName,value))}} options={[{value:"normal",label:"Normal"},{value:"featured",label:"Featured"}]}/></label>
 <label className="admin-field">PRICE (₹)<input name="price" type="number" min="0" step="0.01" required defaultValue={product?.price??''}/></label>
 <label className="admin-field">BRAND<input name="brand" defaultValue={product?.brand||''}/></label>
 <label className="admin-field">CATEGORY<AdminDropdown name="category" defaultValue={product?.category==='Die-Cast'?'DIE-CAST':product?.category==='RC Cars'?'RC CAR':product?.category||''} placeholder="Select category" required options={[{value:"DIE-CAST",label:"DIE-CAST"},{value:"RC CAR",label:"RC CAR"}]}/></label>
 <label className="admin-field">SCALE<input name="scale" defaultValue={product?.scale||''} placeholder="1:64"/></label>
 <label className="admin-field">STOCK COUNT<input name="stock_count" type="number" min="0" defaultValue={product?.stock_count??0}/></label>
 <label className="admin-field">LOW STOCK THRESHOLD<input name="low_stock_threshold" type="number" min="0" defaultValue={product?.low_stock_threshold??5}/></label>
 <label className="admin-field admin-field-wide">PRODUCT IMAGES<input name="image_files" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={e=>setSelectedFiles(Array.from(e.target.files||[]).map(file=>file.name))}/><small className="admin-upload-hint">Upload JPG, PNG or WebP files · Maximum 2 MB per image. {product?.images?.length?product.images.length+' existing image(s) will be kept.':''}</small>{selectedFiles.length>0&&<small className="admin-upload-hint">Selected: {selectedFiles.join(', ')}</small>}</label>
 {product?.images?.length?<div className="admin-image-preview-grid admin-field-wide">{product.images.map((src,i)=><img key={src+i} src={src} alt={'Existing product '+(i+1)}/>)}</div>:null}
 <label className="admin-field admin-field-wide">DESCRIPTION<textarea name="description" rows={3} defaultValue={product?.description||''}/></label>
 <label className="admin-check-field"><input name="is_active" type="checkbox" defaultChecked={product?.is_active??true}/> LIST PRODUCT IN STOREFRONT</label>
 </div>
 <div className="admin-form-actions"><p>Product code is generated automatically. Uploaded images are stored in the product-images bucket.</p><button className="admin-primary-button" disabled={saving}><CheckCircle2 size={15}/>{saving?'SAVING…':product?'UPDATE PRODUCT':'ADD PRODUCT'}</button></div>
 </form>
}