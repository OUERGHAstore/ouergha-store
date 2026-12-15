"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Product = { id: string; name: string; description: string | null; price: number; image_url: string | null; is_active: boolean };

export default function Home() {
  const [lang, setLang] = useState<"fr" | "ar">("fr");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState(0);
  const ar = lang === "ar";

  useEffect(() => {
    async function load() {
      if (!supabase) { setLoading(false); return; }
      const { data } = await supabase.from("products").select("id,name,description,price,image_url,is_active").eq("is_active", true).order("created_at", { ascending: false });
      if (data) setProducts(data as Product[]);
      setLoading(false);
    }
    load();
  }, []);

  return <main dir={ar ? "rtl" : "ltr"}>
    <div className="topbar">{ar ? "ملابس الشارع — مجموعة OUERGHA" : "STREET CULTURE · OUERGHA COLLECTION"}</div>
    <div className="wrap">
      <nav className="nav"><a className="brand" href="/">OUERGHA</a><div className="navlinks"><a href="#shop">{ar ? "المتجر" : "SHOP"}</a><a href="/admin">{ar ? "الإدارة" : "ADMIN"}</a></div><div><button className="pill" onClick={() => setLang(ar ? "fr" : "ar")}>{ar ? "FR" : "عربي"}</button> <span className="muted"> · {cart}</span></div></nav>
    </div>
    <section className="hero"><div className="wrap hero-inner"><div className="kicker">OUERGHA — EST. 2026</div><h1>{ar ? "أسلوبك. هويتك." : "OWN YOUR<br/>IDENTITY."}</h1><p>{ar ? "اكتشف مجموعة OUERGHA الجديدة. ستريت وير بتصميم جريء وهوية خاصة." : "Discover the OUERGHA collection. Bold streetwear, made to express your identity."}</p><a className="cta" href="#shop">{ar ? "اكتشف المجموعة" : "DISCOVER THE DROP"}</a></div></section>
    <section className="wrap section" id="shop"><div className="section-head"><div><div className="kicker">{ar ? "المجموعة" : "THE COLLECTION"}</div><h2>{ar ? "آخر الإصدارات" : "LATEST DROPS"}</h2></div><span className="muted">{ar ? "توصيل داخل المغرب" : "DELIVERY ACROSS MOROCCO"}</span></div>
      {loading ? <p className="muted">{ar ? "جار التحميل..." : "Loading collection..."}</p> : products.length ? <div className="grid">{products.map(p => <article className="product" key={p.id}><div className="product-art" style={p.image_url ? {backgroundImage:`url("${p.image_url}")`,backgroundSize:"cover",backgroundPosition:"center",color:"transparent"} : {}}>OUERGHA</div><div className="product-info"><h3>{p.name}</h3><p>{p.description || (ar ? "قطعة من مجموعة OUERGHA" : "A piece from the OUERGHA collection")}</p><p style={{marginTop:10,color:"white"}}>{p.price} DH</p><button onClick={() => setCart(v => v + 1)}>{ar ? "أضف للسلة" : "ADD TO BAG"}</button></div></article>)}</div> : <div className="notice">{supabase ? (ar ? "المجموعة الجديدة قيد التحضير. عُد قريباً." : "The next drop is being prepared. Check back soon.") : (ar ? "المتجر في طور الإعداد. قاعدة البيانات لم تُربط بعد." : "Store setup in progress. Database is not connected yet.")}</div>}
    </section>
    <footer className="footer"><div className="wrap">© 2026 OUERGHA · {ar ? "جميع الحقوق محفوظة" : "ALL RIGHTS RESERVED"}</div></footer>
  </main>;
}