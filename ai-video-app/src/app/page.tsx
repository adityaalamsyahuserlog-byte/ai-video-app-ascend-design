import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Hero } from "@/components/landing/Hero";
import { Features } from "@/components/landing/Features";
import { Showcase } from "@/components/landing/Showcase";
import { CtaFooter } from "@/components/landing/CtaFooter";
import { SmoothScroll } from "@/components/landing/SmoothScroll";

export default async function Home() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getUser();
  const ctaHref = data.user ? "/dashboard" : "/register";

  return (
    <>
      <SmoothScroll />
      <Hero ctaHref={ctaHref} />
      <Features />
      <Showcase />
      <CtaFooter ctaHref={ctaHref} />
    </>
  );
}
