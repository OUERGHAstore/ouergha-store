// OUERGHA private admin dashboard. Only the public Supabase anon key belongs here.
const SUPABASE_URL="https://iukrrhjaluwevjdmpsan.supabase.co";
const SUPABASE_ANON_KEY="sb_publishable_3TyONO8Zzq7cS_7y_p8DNg_qV-3L6cV";
const db=window.supabase&&SUPABASE_URL.startsWith("https://")&&!SUPABASE_URL.includes("YOUR_")?window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY):null;
const sizes=["XS","S","M","L","XL","XXL"],$=id=>document.getElementById(id);
function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function money(v){return new Intl.NumberFormat("fr-MA",{style:"currency",currency:"MAD",maximumFractionDigits:0}).format(v||0)}
$("forgotPassword").addEventListener("click",async e=>{
 e.preventDefault();const email=$("adminLogin").elements.email.value.trim(),msg=$("adminMessage");
 if(!email){msg.textContent="Saisissez d'abord votre adresse email.";return}
 if(!db){msg.textContent="Supabase n'est pas configuré.";return}
 msg.textContent="Envoi du lien de réinitialisation…";
 const {error}=await db.auth.resetPasswordForEmail(email,{redirectTo:window.location.origin+"/reset-password.html"});
 msg.textContent=error?"Envoi impossible : "+error.message:"Lien demandé. Vérifiez votre boîte mail et vos courriers indésirables.";
});
$("adminLogin").addEventListener("submit",async e=>{
 e.preventDefault();const f=new FormData(e.currentTarget),msg=$("adminMessage");
 if(!db){msg.textContent="Configurez Supabase dans admin.js et app.js.";return}
 const {data,error}=await db.auth.signInWithPassword({email:f.get("email"),password:f.get("password")});
 if(error){msg.textContent="Connexion refusée. Vérifiez vos identifiants.";return}
 const role=await db.from("admin_users").select("user_id").eq("user_id",data.user.id).maybeSingle();
 if(!role.data){await db.auth.signOut();msg.textContent="Ce compte n'a pas les droits administrateur.";return}
 msg.textContent="Connexion réussie.";renderDashboard(data.user);
});
function renderDashboard(user){
 $("adminContent").innerHTML=`<p class="form-message">Connecté : ${esc(user.email)}</p>
 <form id="productForm" class="checkout-form"><h2>Ajouter un produit</h2><input name="name" placeholder="Nom du produit" required><input name="price" type="number" min="0" step="1" placeholder="Prix en DH" required><input name="image_url" type="url" placeholder="Lien de la photo (https://...)"><textarea name="description" placeholder="Description"></textarea><p class="eyebrow">STOCK PAR TAILLE</p><div class="stock-grid">${sizes.map(s=>`<label>${s}<input name="stock_${s}" type="number" min="0" value="0"></label>`).join("")}</div><button class="primary-button">Enregistrer le produit</button><p id="productMessage" class="form-message"></p></form>
 <h2>Produits</h2><div id="productsAdmin">Chargement…</div><h2>Commandes récentes</h2><div id="ordersAdmin">Chargement…</div><button id="logout" class="primary-button">Se déconnecter</button>`;
 $("productForm").addEventListener("submit",saveProduct);$("logout").addEventListener("click",async()=>{await db.auth.signOut();location.reload()});loadData();
}
async function saveProduct(e){
 e.preventDefault();const f=new FormData(e.currentTarget),msg=$("productMessage");
 const {data,error}=await db.from("products").insert({name:f.get("name"),price:Number(f.get("price")),image_url:f.get("image_url")||null,description:f.get("description"),active:true}).select("id").single();
 if(error){msg.textContent="Erreur : "+error.message;return}
 const rows=sizes.map(size=>({product_id:data.id,size,stock:Number(f.get("stock_"+size)||0)}));
 const r=await db.from("product_sizes").insert(rows);
 msg.textContent=r.error?"Produit créé, erreur stock : "+r.error.message:"Produit ajouté.";
 if(!r.error)e.currentTarget.reset();loadData();
}
async function loadData(){
 const [p,o]=await Promise.all([db.from("products").select("id,name,price,active").order("created_at",{ascending:false}),db.from("orders").select("id,order_number,first_name,last_name,phone,city,total,status,created_at").order("created_at",{ascending:false}).limit(50)]);
 $("productsAdmin").innerHTML=(p.data||[]).map(x=>`<div class="admin-row"><span>${esc(x.name)} · ${money(x.price)}</span><button data-toggle="${x.id}" data-active="${x.active}">${x.active?"Masquer":"Publier"}</button><button data-delete="${x.id}">Supprimer</button></div>`).join("")||"Aucun produit.";
 $("productsAdmin").querySelectorAll("[data-toggle]").forEach(b=>b.addEventListener("click",async()=>{await db.from("products").update({active:b.dataset.active!=="true"}).eq("id",b.dataset.toggle);loadData()}));
 $("productsAdmin").querySelectorAll("[data-delete]").forEach(b=>b.addEventListener("click",async()=>{if(confirm("Supprimer ce produit ?")){await db.from("products").delete().eq("id",b.dataset.delete);loadData()}}));
 $("ordersAdmin").innerHTML=(o.data||[]).map(x=>`<div class="admin-order"><strong>${esc(x.order_number)}</strong><p>${esc(x.first_name)} ${esc(x.last_name)} · ${esc(x.phone)} · ${esc(x.city)}</p><p>${money(x.total)} · ${esc(x.status)}</p><select data-status="${x.id}">${["pending","confirmed","processing","shipped","delivered","cancelled"].map(s=>`<option value="${s}" ${s===x.status?"selected":""}>${s}</option>`).join("")}</select></div>`).join("")||"Aucune commande.";
 $("ordersAdmin").querySelectorAll("[data-status]").forEach(s=>s.addEventListener("change",async()=>{const r=await db.from("orders").update({status:s.value}).eq("id",s.dataset.status);if(r.error)alert(r.error.message)}));
}
