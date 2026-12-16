// OUERGHA storefront — public browser client. Never place secret keys or passwords here.
const SUPABASE_URL = "https://iukrrhjaluwevjdmpsan.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_3TyONO8Zzq7cS_7y_p8DNg_qV-3L6cV";
const db = window.supabase && SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("YOUR_")
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
const SIZES=["XS","S","M","L","XL","XXL"];
const state={products:[],sizes:{},cart:[],lang:"fr",user:null};
const $=id=>document.getElementById(id);
const words={
 fr:{collection:"Collection",about:"À propos",heroTitle:"L’attitude<br><em>sans compromis.</em>",heroSub:"Des pièces pensées pour se démarquer. Découvrez l’univers OUERGHA.",discover:"Découvrir la collection",collectionTitle:"La collection",collectionSub:"Essentiels streetwear. Identité forte.",manifesto:"Pas juste un vêtement.<br>Une identité.",manifestoSub:"Créé au Maroc. Porté avec caractère.",yourCart:"Votre panier",total:"Total",deliveryDetails:"Informations de livraison",placeOrder:"Commander — paiement à la livraison",add:"AJOUTER AU PANIER",size:"Taille",empty:"Votre panier est vide.",stock:"Disponible",choose:"Choisir la taille"},
 ar:{collection:"المجموعة",about:"من نحن",heroTitle:"أناقة<br><em>بلا حدود.</em>",heroSub:"قطع مصممة باش تميزك. اكتشف عالم OUERGHA.",discover:"اكتشف المجموعة",collectionTitle:"المجموعة",collectionSub:"ملابس ستريت وير بهوية قوية.",manifesto:"ماشي غير لباس.<br>إنها هوية.",manifestoSub:"صنع في المغرب. ارتديه بثقة.",yourCart:"سلتك",total:"المجموع",deliveryDetails:"معلومات التوصيل",placeOrder:"اطلب الآن — الأداء عند الاستلام",add:"أضف إلى السلة",size:"المقاس",empty:"السلة فارغة.",stock:"متوفر",choose:"اختار المقاس"}
};
function money(v){return new Intl.NumberFormat("fr-MA",{style:"currency",currency:"MAD",maximumFractionDigits:0}).format(v||0)}
function escapeHtml(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function applyLanguage(){const ar=state.lang==="ar";document.documentElement.lang=state.lang;document.documentElement.dir=ar?"rtl":"ltr";document.querySelectorAll("[data-i18n]").forEach(el=>{const k=el.dataset.i18n;if(words[state.lang][k])el.innerHTML=words[state.lang][k]});$("languageBtn").textContent=ar?"Français":"العربية";renderProducts();renderCart()}
function renderProducts(){
 const root=$("products");
 if(!state.products.length){root.innerHTML='<p class="empty-state">Les nouveautés arrivent bientôt. / منتجات جديدة قريباً.</p>';return}
 root.innerHTML=state.products.map(p=>{const sizes=state.sizes[p.id]||[];return `<article class="product-card"><div class="product-image">${p.image_url?'<img src="'+escapeHtml(p.image_url)+'" alt="'+escapeHtml(p.name)+'">':'<span class="product-placeholder">OUERGHA</span>'}</div><div class="product-info"><div><h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.description||"Premium streetwear")}</p></div><span class="price">${money(p.price)}</span></div><label class="size-picker"><span>${words[state.lang].size}</span><select data-size-for="${p.id}"><option value=""> ${words[state.lang].choose} </option>${sizes.map(s=>`<option value="${s.size}" ${s.stock<1?"disabled":""}>${s.size} · ${s.stock}</option>`).join("")}</select></label><button class="add-button" data-add="${p.id}">${words[state.lang].add}</button></article>`}).join("");
 root.querySelectorAll("[data-add]").forEach(b=>b.addEventListener("click",()=>{const id=b.dataset.add;const size=root.querySelector('[data-size-for="'+id+'"]').value;if(!size){alert(words[state.lang].choose);return}addToCart(id,size)}));
}
async function loadProducts(){
 if(!db){state.products=[];renderProducts();return}
 const {data,error}=await db.from("products").select("id,name,description,price,image_url,active").eq("active",true).order("created_at",{ascending:false});
 if(error){console.error(error);$("products").innerHTML='<p class="empty-state">Impossible de charger les produits.</p>';return}
 state.products=data||[];
 const ids=state.products.map(p=>p.id);
 if(ids.length){const r=await db.from("product_sizes").select("product_id,size,stock").in("product_id",ids);state.sizes={};(r.data||[]).forEach(x=>(state.sizes[x.product_id]??=[]).push(x))}
 renderProducts();
}
function addToCart(id,size){const p=state.products.find(x=>x.id===id);if(!p)return;const key=id+"_"+size;const item=state.cart.find(x=>x.key===key);if(item)item.quantity++;else state.cart.push({key,id:p.id,name:p.name,price:p.price,size,quantity:1});renderCart()}
function renderCart(){
 $("cartCount").textContent=state.cart.reduce((n,x)=>n+x.quantity,0);
 $("cartItems").innerHTML=state.cart.length?state.cart.map(x=>`<div class="cart-row"><span>${escapeHtml(x.name)} · ${x.size} × ${x.quantity}</span><span>${money(x.price*x.quantity)} <button data-remove="${x.key}">×</button></span></div>`).join(""):'<p class="empty-state">'+words[state.lang].empty+'</p>';
 $("cartTotal").textContent=money(state.cart.reduce((n,x)=>n+x.price*x.quantity,0));
 $("cartItems").querySelectorAll("[data-remove]").forEach(b=>b.addEventListener("click",()=>{state.cart=state.cart.filter(x=>x.key!==b.dataset.remove);renderCart()}));
}
function panel(el,open){el.classList.toggle("open",open);$("overlay").classList.toggle("show",open);el.setAttribute("aria-hidden",String(!open))}
$("cartBtn").addEventListener("click",()=>panel($("cartPanel"),true));$("closeCart").addEventListener("click",()=>panel($("cartPanel"),false));
$("adminOpen").addEventListener("click",()=>panel($("adminPanel"),true));$("closeAdmin").addEventListener("click",()=>panel($("adminPanel"),false));
$("overlay").addEventListener("click",()=>{panel($("cartPanel"),false);panel($("adminPanel"),false)});
$("languageBtn").addEventListener("click",()=>{state.lang=state.lang==="fr"?"ar":"fr";applyLanguage()});
$("checkoutForm").addEventListener("submit",async e=>{
 e.preventDefault();const msg=$("checkoutMessage");
 if(!db){msg.textContent="La boutique doit être reliée à Supabase avant de recevoir des commandes.";return}
 if(!state.cart.length){msg.textContent=words[state.lang].empty;return}
 const f=new FormData(e.currentTarget),customer={first_name:f.get("first_name"),last_name:f.get("last_name"),phone:f.get("phone"),city:f.get("city"),address:f.get("address")};
 msg.textContent="Envoi de la commande…";
 const {data,error}=await db.rpc("place_order",{customer,items:state.cart.map(x=>({product_id:x.id,quantity:x.quantity,size:x.size}))});
 if(error){console.error(error);msg.textContent=error.message.includes("out of stock")?"المقاس المختار سالا من المخزون.":"Commande non envoyée. Vérifiez les informations ou réessayez.";return}
 msg.textContent="Commande reçue ! Référence : "+data;state.cart=[];renderCart();e.currentTarget.reset();loadProducts();
});
async function adminLogin(e){
 e.preventDefault();const f=new FormData(e.currentTarget),msg=$("adminMessage");
 if(!db){msg.textContent="Configurez d’abord Supabase.";return}
 const {data,error}=await db.auth.signInWithPassword({email:f.get("email"),password:f.get("password")});
 if(error){msg.textContent="Connexion refusée. Vérifiez votre compte.";return}
 const role=await db.from("admin_users").select("user_id").eq("user_id",data.user.id).maybeSingle();
 if(!role.data){await db.auth.signOut();msg.textContent="Ce compte n’a pas les droits administrateur.";return}
 state.user=data.user;renderAdmin();
}
function renderAdmin(){
 $("adminContent").innerHTML=`<p class="form-message">Connecté : ${escapeHtml(state.user.email)}</p>
 <form id="productForm" class="checkout-form"><h3>Ajouter un produit</h3><input name="name" placeholder="Nom du produit" required><input name="price" type="number" min="0" step="1" placeholder="Prix DH" required><input name="image_url" type="url" placeholder="Lien de la photo (https://...)"><textarea name="description" placeholder="Description"></textarea><p class="eyebrow">STOCK PAR TAILLE</p><div class="stock-grid">${SIZES.map(s=>`<label>${s}<input name="stock_${s}" type="number" min="0" value="0"></label>`).join("")}</div><button class="primary-button">Enregistrer le produit</button><p id="productMessage" class="form-message"></p></form>
 <h3>Produits</h3><div id="adminProducts">Chargement…</div><h3>Commandes</h3><div id="adminOrders">Chargement…</div><button id="adminLogout" class="primary-button">Se déconnecter</button>`;
 $("productForm").addEventListener("submit",saveProduct);$("adminLogout").addEventListener("click",async()=>{await db.auth.signOut();state.user=null;location.reload()});loadAdminData();
}
async function saveProduct(e){
 e.preventDefault();const f=new FormData(e.currentTarget),msg=$("productMessage");
 const payload={name:f.get("name"),price:Number(f.get("price")),description:f.get("description"),image_url:f.get("image_url")||null,active:true};
 const {data,error}=await db.from("products").insert(payload).select("id").single();
 if(error){msg.textContent="Erreur : "+error.message;return}
 const stockRows=SIZES.map(size=>({product_id:data.id,size,stock:Number(f.get("stock_"+size)||0)}));
 const stockResult=await db.from("product_sizes").insert(stockRows);
 if(stockResult.error){msg.textContent="Produit créé, mais erreur stock : "+stockResult.error.message;return}
 msg.textContent="Produit ajouté avec succès.";e.currentTarget.reset();loadAdminData();loadProducts();
}
async function loadAdminData(){
 const [p,o]=await Promise.all([db.from("products").select("id,name,price,active").order("created_at",{ascending:false}),db.from("orders").select("id,order_number,first_name,last_name,phone,city,total,status,created_at").order("created_at",{ascending:false}).limit(50)]);
 $("adminProducts").innerHTML=(p.data||[]).map(x=>`<div class="admin-row"><span>${escapeHtml(x.name)} · ${money(x.price)}</span><button data-toggle="${x.id}" data-active="${x.active}">${x.active?"Masquer":"Publier"}</button><button data-delete="${x.id}">Supprimer</button></div>`).join("")||"Aucun produit.";
 $("adminProducts").querySelectorAll("[data-toggle]").forEach(b=>b.addEventListener("click",async()=>{await db.from("products").update({active:b.dataset.active!=="true"}).eq("id",b.dataset.toggle);loadAdminData();loadProducts()}));
 $("adminProducts").querySelectorAll("[data-delete]").forEach(b=>b.addEventListener("click",async()=>{if(confirm("Supprimer ce produit ?")){await db.from("products").delete().eq("id",b.dataset.delete);loadAdminData();loadProducts()}}));
 $("adminOrders").innerHTML=(o.data||[]).map(x=>`<div class="admin-order"><strong>${escapeHtml(x.order_number)}</strong><p>${escapeHtml(x.first_name)} ${escapeHtml(x.last_name)} · ${escapeHtml(x.phone)} · ${escapeHtml(x.city)}</p><p>${money(x.total)} · ${escapeHtml(x.status)}</p><select data-status="${x.id}">${["pending","confirmed","processing","shipped","delivered","cancelled"].map(s=>`<option ${s===x.status?"selected":""}>${s}</option>`).join("")}</select></div>`).join("")||"Aucune commande.";
 $("adminOrders").querySelectorAll("[data-status]").forEach(s=>s.addEventListener("change",async()=>{await db.from("orders").update({status:s.value}).eq("id",s.dataset.status)}));
}
$("adminLogin").addEventListener("submit",adminLogin);
applyLanguage();loadProducts();