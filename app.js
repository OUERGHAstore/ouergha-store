// OUERGHA storefront. Configure the public Supabase URL and anon key below.
// Never put a Supabase service-role key or an admin password in this browser file.
const SUPABASE_URL = "YOUR_SUPABASE_PROJECT_URL";
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";
const db = window.supabase && SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("YOUR_")
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

const state = { products: [], cart: [], lang: "fr", user: null };
const $ = (id) => document.getElementById(id);
const words = {
  fr:{collection:"Collection",about:"À propos",heroTitle:"L’attitude<br><em>sans compromis.</em>",heroSub:"Des pièces pensées pour se démarquer. Découvrez l’univers OUERGHA.",discover:"Découvrir la collection",collectionTitle:"La collection",collectionSub:"Essentiels streetwear. Identité forte.",manifesto:"Pas juste un vêtement.<br>Une identité.",manifestoSub:"Créé au Maroc. Porté avec caractère.",yourCart:"Votre panier",total:"Total",deliveryDetails:"Informations de livraison",placeOrder:"Commander — paiement à la livraison",add:"AJOUTER AU PANIER",size:"Taille"},
  ar:{collection:"المجموعة",about:"من نحن",heroTitle:"أناقة<br><em>بلا حدود.</em>",heroSub:"قطع مصممة باش تميزك. اكتشف عالم OUERGHA.",discover:"اكتشف المجموعة",collectionTitle:"المجموعة",collectionSub:"ملابس ستريت وير بهوية قوية.",manifesto:"ماشي غير لباس.<br>إنها هوية.",manifestoSub:"صنع في المغرب. ارتديه بثقة.",yourCart:"سلتك",total:"المجموع",deliveryDetails:"معلومات التوصيل",placeOrder:"اطلب الآن — الأداء عند الاستلام",add:"أضف إلى السلة",size:"المقاس"}
};
function money(v){return new Intl.NumberFormat("fr-MA",{style:"currency",currency:"MAD",maximumFractionDigits:0}).format(v||0)}
function applyLanguage(){
  const ar=state.lang==="ar";document.documentElement.lang=state.lang;document.documentElement.dir=ar?"rtl":"ltr";
  document.querySelectorAll("[data-i18n]").forEach(el=>{const k=el.dataset.i18n;if(words[state.lang][k])el.innerHTML=words[state.lang][k]});
  $("languageBtn").textContent=ar?"Français":"العربية";renderProducts();renderCart();
}
function renderProducts(){
  const root=$("products");if(!state.products.length){root.innerHTML='<p class="empty-state">Les nouveautés arrivent bientôt. / منتجات جديدة قريباً.</p>';return}
  root.innerHTML=state.products.map(p=>`<article class="product-card"><div class="product-image">${p.image_url?'<img src="'+escapeHtml(p.image_url)+'" alt="'+escapeHtml(p.name)+'">':'<span class="product-placeholder">OUERGHA</span>'}</div><div class="product-info"><div><h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.description||"Premium streetwear")}</p></div><span class="price">${money(p.price)}</span></div><button class="add-button" data-add="${p.id}">${words[state.lang].add}</button></article>`).join("");
  root.querySelectorAll("[data-add]").forEach(b=>b.addEventListener("click",()=>addToCart(b.dataset.add)));
}
function escapeHtml(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
async function loadProducts(){
  if(!db){state.products=[];renderProducts();return}
  const {data,error}=await db.from("products").select("id,name,description,price,image_url,active").eq("active",true).order("created_at",{ascending:false});
  if(error){console.error(error);$("products").innerHTML='<p class="empty-state">Impossible de charger les produits pour le moment.</p>';return}
  state.products=data||[];renderProducts();
}
function addToCart(id){const p=state.products.find(x=>x.id===id);if(!p)return;const item=state.cart.find(x=>x.id===id);if(item)item.quantity++;else state.cart.push({id:p.id,name:p.name,price:p.price,quantity:1});renderCart()}
function renderCart(){
  $("cartCount").textContent=state.cart.reduce((n,x)=>n+x.quantity,0);
  $("cartItems").innerHTML=state.cart.length?state.cart.map(x=>`<div class="cart-row"><span>${escapeHtml(x.name)} × ${x.quantity}</span><span>${money(x.price*x.quantity)} <button data-remove="${x.id}">×</button></span></div>`).join(""):'<p class="empty-state">Votre panier est vide.</p>';
  $("cartTotal").textContent=money(state.cart.reduce((n,x)=>n+x.price*x.quantity,0));
  $("cartItems").querySelectorAll("[data-remove]").forEach(b=>b.addEventListener("click",()=>{state.cart=state.cart.filter(x=>x.id!==b.dataset.remove);renderCart()}));
}
function panel(el,open){el.classList.toggle("open",open);$("overlay").classList.toggle("show",open);el.setAttribute("aria-hidden",String(!open))}
$("cartBtn").addEventListener("click",()=>panel($("cartPanel"),true));
$("closeCart").addEventListener("click",()=>panel($("cartPanel"),false));
$("adminOpen").addEventListener("click",()=>panel($("adminPanel"),true));
$("closeAdmin").addEventListener("click",()=>panel($("adminPanel"),false));
$("overlay").addEventListener("click",()=>{panel($("cartPanel"),false);panel($("adminPanel"),false)});
$("languageBtn").addEventListener("click",()=>{state.lang=state.lang==="fr"?"ar":"fr";applyLanguage()});
$("checkoutForm").addEventListener("submit",async e=>{
  e.preventDefault();const msg=$("checkoutMessage");
  if(!db){msg.textContent="La boutique doit être reliée à Supabase avant de recevoir des commandes.";return}
  if(!state.cart.length){msg.textContent="Votre panier est vide.";return}
  const f=new FormData(e.currentTarget),customer={first_name:f.get("first_name"),last_name:f.get("last_name"),phone:f.get("phone"),city:f.get("city"),address:f.get("address")};
  msg.textContent="Envoi de la commande…";
  const {data,error}=await db.rpc("place_order",{customer,items:state.cart.map(x=>({product_id:x.id,quantity:x.quantity}))});
  if(error){console.error(error);msg.textContent="Commande non envoyée. Vérifiez les informations ou réessayez.";return}
  msg.textContent="Commande reçue ! Référence : "+data;state.cart=[];renderCart();e.currentTarget.reset();
});
$("adminLogin").addEventListener("submit",async e=>{
  e.preventDefault();const f=new FormData(e.currentTarget),msg=$("adminMessage");
  if(!db){msg.textContent="Configurez d’abord Supabase.";return}
  const {data,error}=await db.auth.signInWithPassword({email:f.get("email"),password:f.get("password")});
  if(error){msg.textContent="Connexion refusée. Vérifiez votre compte.";return}
  const role=await db.from("admin_users").select("user_id").eq("user_id",data.user.id).maybeSingle();
  if(!role.data){await db.auth.signOut();msg.textContent="Ce compte n’a pas les droits administrateur.";return}
  state.user=data.user;msg.textContent="Connexion administrateur réussie.";
  $("adminContent").innerHTML='<p class="form-message">Connecté à l’administration. La gestion des produits sera activée après configuration de la base de données.</p><button id="adminLogout" class="primary-button">Se déconnecter</button>';
  $("adminLogout").addEventListener("click",async()=>{await db.auth.signOut();state.user=null;location.reload()});
});
applyLanguage();loadProducts();